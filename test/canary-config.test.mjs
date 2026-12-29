import assert from "node:assert/strict";
import test from "node:test";
import { MemoryConfigSchema } from "mem0ai/oss";
import { canaryConfig } from "../scripts/canary-config.mjs";

function settings(provider = "qdrant") {
  const oss = {
    embedder: { provider: "ollama", config: { embeddingDims: 3 } },
    llm: { provider: "openai", config: { apiKey: "${LLM_KEY}" } },
    vectorStore: {
      provider,
      config: {
        url: "https://example.org", host: "example.org", port: 6333,
        apiKey: "placeholder", client: {}, collectionName: "fruit", dimension: 3,
      },
    },
    historyStore: { provider: "sqlite", config: { historyDbPath: "original.db" } },
  };
  const config = { userId: "canary", oss };
  return JSON.stringify({ plugins: { entries: { "openclaw-mem0": { config } } } });
}

test("Mem0 accepts the isolated Qdrant config without live connection or history settings", () => {
  const { memory, userId } = canaryConfig(settings(), { LLM_KEY: "example" });
  const parsed = MemoryConfigSchema.parse(memory);
  assert.equal(userId, "canary");
  assert.equal(parsed.llm.config.apiKey, "example");
  assert.equal(parsed.embedder.config.embeddingDims, 3);
  assert.equal(parsed.historyStore, undefined);
  assert.deepEqual(parsed.vectorStore.config, {
    url: "http://127.0.0.1:16333", collectionName: "fruit", dimension: 3,
  });
});

test("rejects unsafe or incomplete input before contacting providers", () => {
  assert.throws(() => canaryConfig(settings("redis"), {}), /requires Qdrant/);
  assert.throws(() => canaryConfig(settings(), {}), /Missing variable LLM_KEY/);
  assert.throws(() => canaryConfig("invalid sensitive text", {}), { message: "Invalid JSON in openclaw.json" });
});
