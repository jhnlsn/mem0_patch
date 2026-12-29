# Contributing

Use Node.js 26 LTS, npm and Docker on Linux. Leave loopback port 16333 free.

```sh
npm ci --ignore-scripts
npm run lint
npm test
npm audit --include=dev
```

`npm test` runs `npm run build` first. The build checks both documented patches against the locked bundles, writes test copies under `node_modules/.canary` and checks their syntax. Tests use synthetic settings, mocked timers and a disposable Qdrant container. They need no provider keys or live data. Run `actionlint` after changing workflows.

Keep the package pins, Qdrant image and [support matrix](SUPPORT.md) in sync. The Zod override fixes [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) for the test dependencies. Revisit it when Mem0 supports a patched release directly.

Open a PR against `main` with a conventional title such as `fix(qdrant): preserve query payloads`. Explain which combinations you tested. Only eligible same-repository PRs by `jhnlsn` are automatically queued for squash merge. Review Dependabot and external contributions manually.
