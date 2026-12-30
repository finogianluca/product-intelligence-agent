import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildSimpleCsv } from "../scripts/export-simple-csv.mjs";

test("the published demo preserves estimates and the tracking prerequisite", async () => {
  const examples = new URL("../examples/", import.meta.url);
  const items = JSON.parse(await readFile(new URL("synthetic.json", examples), "utf8"));
  const csv = await readFile(new URL("expected.csv", examples), "utf8");
  assert.equal(items.length, 2);
  assert.deepEqual(items[1].depends_on, [items[0].id]);
  assert.equal(await buildSimpleCsv(items), csv);
});

const initiative = {
  id: "PI-001",
  name: 'Test the "View roadmap" action, on mobile',
  outcome: "Improve Activation",
  impact: 4,
  confidence: 0,
  effort: 3,
};

test("exports an importable Simple CSV with quotes, zero confidence and dependencies", async () => {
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

test("rejects incomplete estimates and values the importer cannot accept", async () => {
  await assert.rejects(buildSimpleCsv([{ ...initiative, confidence: "" }]), /confidence/);
  await assert.rejects(buildSimpleCsv([{ ...initiative, effort: 4 }]), /effort/i);
  await assert.rejects(buildSimpleCsv([{ ...initiative, outcome: "Unknown" }]), /outcome/i);
  await assert.rejects(buildSimpleCsv([{ ...initiative, depends_on: ["PI-999"] }]), /PI-999/);
});

test("rejects out-of-range scores, formula cells and invalid dependency graphs", async () => {
  for (const [field, value] of [["impact", 0], ["impact", 11], ["confidence", -1], ["confidence", 101]]) {
    await assert.rejects(buildSimpleCsv([{ ...initiative, [field]: value }]), new RegExp(field));
  }
  await assert.rejects(buildSimpleCsv([{ ...initiative, name: " =1+1" }]), /formula/);
  await assert.rejects(buildSimpleCsv([initiative, initiative]), /duplicate/i);
  await assert.rejects(buildSimpleCsv([
    { ...initiative, depends_on: ["PI-002"] },
    { ...initiative, id: "PI-002", depends_on: ["PI-001"] },
  ]), /circular/i);
});

test("CLI requires approval and protects existing exports", async (t) => {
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

  const result = run("--approved");
  assert.equal(result.status, 0, result.stderr);
  assert.match(await readFile(output, "utf8"), /PI-001/);
  await writeFile(output, "existing export");
  assert.match(run("--approved").stderr, /EEXIST/);
  assert.equal(await readFile(output, "utf8"), "existing export");
});
