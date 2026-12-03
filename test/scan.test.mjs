import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const exec = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..");
const cli = join(repoRoot, "tools", "stock-ui-scan.mjs");

async function scanJson(fixture, extra = []) {
  const target = join(repoRoot, "test", "fixtures", fixture);
  const { stdout } = await exec(process.execPath, [cli, target, "--json", ...extra], {
    cwd: repoRoot,
  });
  return JSON.parse(stdout);
}

async function scanWithExit(fixture, extra = []) {
  const target = join(repoRoot, "test", "fixtures", fixture);
  try {
    const { stdout, stderr } = await exec(process.execPath, [cli, target, ...extra], {
      cwd: repoRoot,
    });
    return { code: 0, stdout, stderr };
  } catch (error) {
    return { code: error.code, stdout: error.stdout, stderr: error.stderr };
  }
}

test("a default shadcn landing page scores in the stock band", async () => {
  const report = await scanJson("stock");
  assert.ok(report.score >= 75, `expected stock band, got ${report.score}`);
  assert.equal(report.verdict, "stock");
  assert.ok(report.familiesHit >= 9, `expected broad convergence, got ${report.familiesHit}`);
});

test("stock findings carry file, line and a fix", async () => {
  const report = await scanJson("stock");
  const accent = report.findings.find((finding) => finding.id === "accent-hue");
  assert.ok(accent, "accent-hue family should fire");
  assert.ok(accent.hits.length > 0);
  assert.match(accent.hits[0].file, /page\.tsx$/);
  assert.ok(accent.hits[0].line > 0);
  for (const finding of report.findings) {
    assert.ok(finding.fix.length > 20, `${finding.id} is missing guidance`);
  }
});

test("a deliberately distinct console scores low", async () => {
  const report = await scanJson("distinct");
  assert.ok(report.score <= 20, `expected a distinct verdict, got ${report.score}`);
  assert.equal(report.verdict, "distinct");
});

test("recoloring the default does not clear the bar", async () => {
  const stock = await scanJson("stock");
  const reskin = await scanJson("reskin");

  assert.ok(reskin.score >= 55, `reskin should still read as stock, got ${reskin.score}`);
  assert.ok(reskin.score < stock.score, "the accent change should register somehow");

  const triggered = new Set(reskin.findings.map((finding) => finding.id));
  assert.ok(triggered.has("hero-layout"), "the hero survives recoloring");
  assert.ok(triggered.has("card-surface"), "the hedged card survives recoloring");
  assert.ok(triggered.has("template-copy"), "the copy survives recoloring");
  assert.ok(!triggered.has("accent-hue"), "the accent family should no longer fire");
});

test("--fail-over gates a build", async () => {
  const failing = await scanWithExit("stock", ["--fail-over", "40"]);
  assert.equal(failing.code, 1);
  assert.match(failing.stderr, /at or above --fail-over 40/);

  const passing = await scanWithExit("distinct", ["--fail-over", "40"]);
  assert.equal(passing.code, 0);
});

test("--ignore excludes paths from the scan", async () => {
  const target = join(repoRoot, "test", "fixtures");
  const { stdout } = await exec(
    process.execPath,
    [cli, target, "--json", "--ignore", "stock,reskin"],
    { cwd: repoRoot },
  );
  const report = JSON.parse(stdout);
  assert.equal(report.verdict, "distinct");
  assert.ok(
    report.findings.every((finding) =>
      finding.hits.every((hit) => hit.file.startsWith("distinct/")),
    ),
  );
});

test("human output names the highest-leverage fixes", async () => {
  const { stdout } = await scanWithExit("stock", ["--top", "2"]);
  assert.match(stdout, /score\s+100\/100/);
  assert.match(stdout, /Highest leverage/);
  assert.match(stdout, /Accent hue/);
});

test("an unreadable target exits 2", async () => {
  const result = await scanWithExit("../does-not-exist");
  assert.equal(result.code, 2);
});
