// Supply-chain regression assertions invoked by node-version.test.sh.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { parse, parseAllDocuments } from "yaml";

const read = (path) => readFileSync(path, "utf8");
const workflow = (name) => parse(read(`.github/workflows/${name}.yml`));
const manifest = JSON.parse(read("package.json"));
const pr = workflow("pr");
const publish = workflow("publish");
const release = publish.jobs.publish;
const ci = workflow("reusable-pr");
const job = ci.jobs.ci;
const steps = job.steps;
const action = (name) =>
  steps.find((step) => step.uses?.startsWith(`actions/${name}@`));

// RRDPLAT-668
const floor = "24.24.0";
assert.equal(manifest.engines.node, ">=" + floor);
assert.equal(pr.jobs.ci.with["node-version"], floor);
assert.equal(
  action("setup-node").with["node-version"],
  "${{ inputs.node-version }}",
);
assert.equal(release.with["node-version"], floor);

// RRDPLAT-669
const locks = parseAllDocuments(read("pnpm-lock.yaml")).map((doc) =>
  doc.toJS(),
);
const manager = locks.find(
  (lock) => lock.importers["."].packageManagerDependencies,
);
assert.equal(manifest.packageManager, "pnpm@12.28.0");
assert.equal(
  manager.importers["."].packageManagerDependencies.pnpm.version,
  "12.28.0",
);
assert.equal(existsSync("package-lock.json"), false);
assert.equal(parse(read("pnpm-workspace.yaml")).ignoreScripts, true);
assert.deepEqual(read(".npmrc").trim().split(/\r?\n/).sort(), [
  "@buildproveship:registry=https://npm.pkg.github.com",
  "@pamirascent:registry=https://registry.npmjs.org",
  "ignore-scripts=true",
  "min-release-age=7",
]);
assert.ok(manifest.scripts.check.includes("pnpm run check:guardrails"));
for (const file of ["AGENTS.md", "CLAUDE.md", "README.md"]) {
  const doc = read(file);
  assert.ok(
    doc.includes("pnpm install --frozen-lockfile --ignore-scripts"),
    file,
  );
  assert.ok(doc.includes("pnpm run check"), file);
  assert.doesNotMatch(doc, /\bnpm (ci|install|run)\b|pinned by tag/);
}

// RRDPLAT-670
assert.deepEqual(pr.on.pull_request.types, [
  "opened",
  "edited",
  "synchronize",
  "reopened",
  "ready_for_review",
]);
assert.equal(pr.jobs.ci.uses, "./.github/workflows/reusable-pr.yml");
assert.deepEqual(Object.keys(pr.on.pull_request).sort(), ["branches", "types"]);
assert.equal(ci.on.workflow_call.inputs["node-version"].required, true);
assert.equal(job["runs-on"], "ubuntu-24.04-arm");
for (const step of steps) {
  if (step.uses) assert.match(step.uses, /^actions\/[\w-]+@[a-f0-9]{40}$/);
  assert.equal(step.if, undefined);
  assert.equal(step["continue-on-error"], undefined);
}
assert.equal(action("checkout").with["fetch-depth"], 0);
assert.equal(action("checkout").with["persist-credentials"], false);
assert.ok(action("cache").with.key.includes("hashFiles('pnpm-lock.yaml')"));
const commands = steps.map((step) => step.run);
assert.deepEqual(pr.on.pull_request.branches, ["main"]);
assert.equal(pr.jobs.ci.if, "github.event.pull_request.draft != true");
assert.equal(job.if, undefined);
const scan = steps.find((step) => step.run?.includes("gitleaks git"));
assert.equal(scan.env.BASE_SHA, "${{ github.event.pull_request.base.sha }}");
assert.equal(scan["working-directory"], "${{ runner.temp }}");
assert.ok(scan.run.includes("'[extend]' 'useDefault = true' > trusted.toml"));
assert.ok(scan.run.includes(": > .gitleaksignore"));
assert.equal(
  scan.run.trim().split("\n").at(-1),
  'gitleaks git --config trusted.toml --gitleaks-ignore-path .gitleaksignore --ignore-gitleaks-allow --log-opts="$BASE_SHA..HEAD" --redact --no-banner --exit-code 1 "$GITHUB_WORKSPACE"',
);
assert.ok(commands.includes("pnpm install --frozen-lockfile --ignore-scripts"));
assert.ok(commands.includes("pnpm run check"));

// RRDPLAT-671
assert.equal(
  release.uses,
  "pamirascent/code-governance/.github/workflows/reusable-attested-publish.yml@d223c78775b35297139f136428e9f5008f87c9d2",
);
assert.deepEqual(publish.concurrency, {
  group: "config-release-${{ inputs.tag }}",
  "cancel-in-progress": false,
});
assert.equal(release.with.tag, "${{ inputs.tag }}");
assert.equal(release.with["package-name"], "@buildproveship/config");
assert.equal(release.with["source-repo"], "pamirascent/code-governance");
