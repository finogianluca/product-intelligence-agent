import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const columns = ["id", "name", "outcome", "impact", "confidence", "effort", "depends_on"];
const outcomes = [
  "Improve Activation",
  "Improve Efficiency",
  "Improve Retention",
  "Increase Engagement",
  "Increase Revenue",
  "Reduce Costs",
  "Reduce Risk",
  "Strategic Initiative",
];
const efforts = [1, 2, 3, 5, 8, 13, 21];

function validateDependencies(byId) {
  const visiting = new Set();
  const checked = new Set();

  function visit(id) {
    if (checked.has(id)) return;
    if (!byId.has(id)) throw new Error("Missing dependency: " + id);
    if (visiting.has(id)) throw new Error("Circular dependency involving " + id);
    visiting.add(id);
    for (const dependency of byId.get(id)) visit(dependency);
    visiting.delete(id);
    checked.add(id);
  }

  for (const id of byId.keys()) visit(id);
}

function escapeCell(value) {
  const text = String(value);
  return /[",]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function buildSimpleCsv(initiatives) {
  if (!Array.isArray(initiatives) || initiatives.length === 0) {
    throw new Error("Provide a non-empty JSON array of approved initiatives.");
  }

  const byId = new Map();
  const rows = initiatives.map((initiative, index) => {
    if (!initiative || typeof initiative !== "object" || Array.isArray(initiative)) {
      throw new Error(`Initiative ${index + 1} must be an object.`);
    }

    let dependencies = [];
    const row = columns.map((csvKey) => {
      const field = `Initiative ${index + 1}, ${csvKey}`;
      const value = initiative[csvKey];

      if (csvKey === "depends_on") {
        dependencies = value ?? [];
        if (!Array.isArray(dependencies) ||
            dependencies.some((id) => typeof id !== "string" || !id.trim() || /[,;|\r\n]/.test(id))) {
          throw new Error(`${field} must be a list of initiative IDs.`);
        }
        dependencies = dependencies.map((id) => id.trim());
        return escapeCell(dependencies.join(";"));
      }

      if (csvKey === "impact" || csvKey === "confidence" || csvKey === "effort") {
        if (!Number.isFinite(value)) throw new Error(field + " needs a numeric value.");
        if (csvKey === "impact" && (value < 1 || value > 10)) {
          throw new Error(field + " must be between 1 and 10.");
        }
        if (csvKey === "confidence" && (value < 0 || value > 100)) {
          throw new Error(field + " must be between 0 and 100.");
        }
        if (csvKey === "effort" && !efforts.includes(value)) {
          throw new Error(field + " must be one of: " + efforts.join(", "));
        }
        return String(value);
      }

      if (typeof value !== "string" || !value.trim() || /[\r\n]/.test(value)) {
        throw new Error(`${field} needs a non-empty single line of text.`);
      }
      const trimmed = value.trim();
      if (/^[=+@-]/.test(trimmed) || (csvKey === "id" && /[,;|]/.test(trimmed))) {
        throw new Error(`${field} starts with a spreadsheet formula character or contains a reserved ID separator.`);
      }
      if (csvKey === "outcome" && !outcomes.includes(trimmed)) {
        throw new Error(`${field} must be one of: ${outcomes.join(", ")}.`);
      }

      if (csvKey === "id" && byId.has(trimmed)) {
        throw new Error(field + " duplicates ID " + trimmed);
      }
      return escapeCell(trimmed);
    }).join(",");
    byId.set(initiative.id.trim(), dependencies);
    return row;
  });

  validateDependencies(byId);
  return [columns.join(","), ...rows, ""].join("\n");
}

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      approved: { type: "boolean" },
      out: { type: "string" },
    },
    allowPositionals: true,
  });

  if (!values.approved || !values.out || positionals.length !== 1) {
    throw new Error(
      "After approval, run: node scripts/export-simple-csv.mjs approved.json --approved --out initiatives.csv",
    );
  }

  const initiatives = JSON.parse(await readFile(positionals[0], "utf8"));
  const csv = await buildSimpleCsv(initiatives);
  await writeFile(values.out, csv, { flag: "wx" });
  process.stdout.write(`Validated and exported ${initiatives.length} initiatives to ${values.out}\n`);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
