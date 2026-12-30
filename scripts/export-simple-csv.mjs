import { readFile, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const defaultApp = new URL("../../ai-roadmap-assistant-nextjs/", import.meta.url);

async function loadImportContract(appDir) {
  const source = pathToFileURL(resolve(appDir, "src") + "/");
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (!context.parentURL?.startsWith(source.href)) {
        return nextResolve(specifier, context);
      }

      if (specifier.startsWith("@/")) {
        return nextResolve(new URL(specifier.slice(2) + ".ts", source).href, context);
      }

      if (/^\.{1,2}\/[^.]+$/.test(specifier)) {
        return nextResolve(specifier + ".ts", context);
      }

      return nextResolve(specifier, context);
    },
  });

  try {
    const { FRAMEWORK_CONFIGS } = await import(new URL("constants/frameworks.ts", source).href);
    const { parseBacklogCsv } = await import(new URL("lib/csv/parser.ts", source).href);
    return { simple: FRAMEWORK_CONFIGS.simple, parseBacklogCsv };
  } finally {
    hooks.deregister();
  }
}

function escapeCell(value) {
  const text = String(value);
  return /[",]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function buildSimpleCsv(initiatives, appDir = fileURLToPath(defaultApp)) {
  if (!Array.isArray(initiatives) || initiatives.length === 0) {
    throw new Error("Provide a non-empty JSON array of approved initiatives.");
  }

  const { simple, parseBacklogCsv } = await loadImportContract(appDir);
  const rows = initiatives.map((initiative, index) => {
    if (!initiative || typeof initiative !== "object" || Array.isArray(initiative)) {
      throw new Error(`Initiative ${index + 1} must be an object.`);
    }

    return simple.columns.map(({ key, csvKey, options, min }) => {
      const field = `Initiative ${index + 1}, ${csvKey}`;
      const value = initiative[csvKey];

      if (key === "dependsOn") {
        const dependencies = value ?? [];
        if (!Array.isArray(dependencies) ||
            dependencies.some((id) => typeof id !== "string" || !id.trim() || /[,;|\r\n]/.test(id))) {
          throw new Error(`${field} must be a list of initiative IDs.`);
        }
        return escapeCell(dependencies.map((id) => id.trim()).join(";"));
      }

      if (min !== undefined || typeof options?.[0] === "number") {
        if (typeof value !== "number" || !Number.isFinite(value)) {
          throw new Error(`${field} needs an approved numeric value.`);
        }
        return escapeCell(value);
      }

      if (typeof value !== "string" || !value.trim() || /[\r\n]/.test(value)) {
        throw new Error(`${field} needs a non-empty single line of text.`);
      }
      const trimmed = value.trim();
      if (/^[=+@-]/.test(trimmed) || (key === "id" && /[,;|]/.test(trimmed))) {
        throw new Error(`${field} starts with a spreadsheet formula character or contains a reserved ID separator.`);
      }
      if (options && !options.includes(trimmed)) {
        throw new Error(`${field} must be one of: ${options.join(", ")}.`);
      }

      return escapeCell(trimmed);
    }).join(",");
  });

  const csv = [simple.columns.map(({ csvKey }) => csvKey).join(","), ...rows].join("\n") + "\n";
  parseBacklogCsv(csv, "simple");
  return csv;
}

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      approved: { type: "boolean" },
      out: { type: "string" },
      "app-dir": { type: "string" },
    },
    allowPositionals: true,
  });

  if (!values.approved || !values.out || positionals.length !== 1) {
    throw new Error(
      "After approval, run: node scripts/export-simple-csv.mjs approved.json --approved --out initiatives.csv [--app-dir path]",
    );
  }

  const initiatives = JSON.parse(await readFile(positionals[0], "utf8"));
  const csv = await buildSimpleCsv(initiatives, values["app-dir"]);
  await writeFile(values.out, csv, { flag: "wx" });
  process.stdout.write(`Validated and exported ${initiatives.length} initiatives to ${values.out}\n`);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
