import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { buildSimpleCsv } from "../scripts/export-simple-csv.mjs";

const companion = new URL("../../ai-roadmap-assistant-nextjs/", import.meta.url);
const importer = existsSync(companion)
  ? {}
  : { skip: "Requires a trusted local AI Roadmap Assistant checkout" };

test("the published demo preserves estimates and the tracking prerequisite", async () => {
  const examples = new URL("../examples/", import.meta.url);
  const items = JSON.parse(await readFile(new URL("synthetic.json", examples), "utf8"));
  const csv = await readFile(new URL("expected.csv", examples), "utf8");
  assert.equal(items.length, 2);
  assert.deepEqual(items[1].depends_on, [items[0].id]);
  const columns = ["id", "name", "outcome", "impact", "confidence", "effort", "depends_on"];
  const rows = items.map(item => columns.map(key => item[key] ?? "").join(","));
  assert.equal(csv, [columns.join(","), ...rows, ""].join("\n"));
});

const initiative = {
  id: "PI-001",
  name: 'Test the "View roadmap" action, on mobile',
  outcome: "Improve Activation",
  impact: 4,
  confidence: 0,
  effort: 3,
};

test("exports an importable Simple CSV with quotes, zero confidence and dependencies", importer, async () => {
  const csv = await buildSimpleCsv([
    initiative,
    { ...initiative, id: "PI-002", name: "Measure usage", depends_on: ["PI-001"] },
  ]);
  assert.equal(csv, [
    "id,name,outcome,impact,confidence,effort,depends_on",
    'PI-001,"Test the ""View roadmap"" action, on mobile",Improve Activation,4,0,3,',
    "PI-002,Measure usage,Improve Activation,4,0,3,PI-001",
    "",
  ].join("\n"));
});

test("rejects incomplete estimates and values the importer cannot accept", importer, async () => {
  await assert.rejects(buildSimpleCsv([{ ...initiative, confidence: "" }]), /confidence/);
  await assert.rejects(buildSimpleCsv([{ ...initiative, effort: 4 }]), /effort/i);
  await assert.rejects(buildSimpleCsv([{ ...initiative, outcome: "Unknown" }]), /outcome/i);
  await assert.rejects(buildSimpleCsv([{ ...initiative, depends_on: ["PI-999"] }]), /PI-999/);
});

test("CLI requires approval and protects existing exports when the importer is available", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "simple-csv-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const input = join(directory, "approved.json");
  const output = join(directory, "initiatives.csv");
  await writeFile(input, JSON.stringify([initiative]));

  const run = (...args) => spawnSync(process.execPath, [
    "scripts/export-simple-csv.mjs", input, "--out", output, ...args,
  ], { encoding: "utf8" });

  assert.match(run().stderr, /After approval/);
  await assert.rejects(readFile(output), { code: "ENOENT" });
  if (importer.skip) return;

  const result = run("--approved");
  assert.equal(result.status, 0, result.stderr);
  assert.match(await readFile(output, "utf8"), /PI-001/);
  await writeFile(output, "existing export");
  assert.match(run("--approved").stderr, /EEXIST/);
  assert.equal(await readFile(output, "utf8"), "existing export");
});
