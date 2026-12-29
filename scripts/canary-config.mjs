// Only copy provider settings needed to exercise Mem0 on the local replica.
export function canaryConfig(json, env) {
  let settings;
  try {
    settings = JSON.parse(json);
  } catch {
    // JSON.parse errors can quote credentials from the input.
    throw new Error("Invalid JSON in openclaw.json");
  }
  const cfg = settings.plugins.entries["openclaw-mem0"].config;
  const { embedder, llm, vectorStore } = cfg.oss;
  if (vectorStore.provider.toLowerCase() !== "qdrant") {
    throw new Error("The copy check requires Qdrant");
  }

  for (const part of [llm, embedder]) {
    for (const [key, value] of Object.entries(part.config)) {
      if (typeof value !== "string") continue;
      part.config[key] = value.replace(/\$\{(\w+)\}/g, (_, name) => {
        if (!Object.hasOwn(env, name) || !env[name]) throw new Error(`Missing variable ${name}`);
        return env[name];
      });
    }
  }

  // A configured host/port or client can take precedence over url. Also
  // exclude live API keys and historyStore settings (the caller sets SQLite).
  const { collectionName, dimension } = vectorStore.config;
  return {
    userId: cfg.userId,
    memory: {
      version: "v1.1",
      customInstructions: cfg.customInstructions,
      embedder,
      llm,
      vectorStore: {
        provider: "qdrant",
        config: { collectionName, dimension, url: "http://127.0.0.1:16333" },
      },
    },
  };
}
