import assert from "node:assert/strict";
import test from "node:test";
import { recall } from "../node_modules/.canary/recall.mjs";

test("completed and failed recalls cancel the warning", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const warn = t.mock.fn();
  const api = { logger: { warn } };
  assert.equal(await recall(api, async () => "context", 8000), "context");
  await assert.rejects(recall(api, async () => { throw new Error("failed"); }, 8000), /failed/);
  t.mock.timers.tick(8000);
  assert.equal(warn.mock.callCount(), 0);
});

test("a pending recall times out with one warning", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const warn = t.mock.fn();
  const result = recall({ logger: { warn } }, () => new Promise(() => {}), 8000);
  t.mock.timers.tick(7999);
  assert.equal(warn.mock.callCount(), 0);
  t.mock.timers.tick(1);
  assert.equal(await result, undefined);
  assert.equal(warn.mock.callCount(), 1);
});
