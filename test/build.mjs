// Compile the documented changes against untouched npm packages. Only the
// three patched bundles are needed for the canary, never for installation.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const instructions = readFileSync("AGENTS.md", "utf8");
const patches = [...instructions.matchAll(/Before:\n\n```js\n([\s\S]*?)\n```\n\nAfter:\n\n```js\n([\s\S]*?)\n```/g)];
assert.equal(patches.length, 2, "Expected the query and recall patches in AGENTS.md");

function build(source, target, [, before, after]) {
  const code = readFileSync(source, "utf8");
  const count = (block) => code.split(block).length - 1;
  const output = `node_modules/.canary/${target}`;
  if (count(after) === 1 && count(before) === 0) {
    console.log(`${source} already patched`);
  } else {
    assert.equal(count(before), 1, `Review patch against ${source}`);
    assert.equal(count(after), 0, `Ambiguous patch in ${source}`);
  }
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, code.replace(before, () => after));
  execFileSync(process.execPath, ["--check", output], { stdio: "inherit" });
}

for (const extension of ["mjs", "js"]) {
  const sdk = `node_modules/mem0ai/dist/oss/index.${extension}`;
  build(sdk, sdk, patches[0]);
}
const plugin = "node_modules/@mem0/openclaw-mem0";
assert.equal(JSON.parse(readFileSync(`${plugin}/package.json`, "utf8")).main, "./dist/index.js");
build(`${plugin}/dist/index.js`, "dist/index.mjs", patches[1]);

// Exercise the exact timer block without loading OpenClaw or real providers.
writeFileSync("node_modules/.canary/recall.mjs",
  `export async function recall(api, recallWork, RECALL_TIMEOUT_MS) {\n${patches[1][2]}\n}\n`);
