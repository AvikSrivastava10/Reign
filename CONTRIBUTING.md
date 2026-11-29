# Contributing

Issues and pull requests are welcome. Keep changes focused and preserve the separation between installable registry source and website-only previews.

## Development setup

Use Node.js 22 and npm from the repository root:

```bash
npm ci
npm run dev
```

Before opening a pull request, run the checks relevant to your change:

```bash
npm run lint
npm run typecheck
npm run validate:registry
npm run test:cli
npm run cli:build
npm run build
```

## Adding a component

Keep the component independently reusable under `src/registry/components/`. Add its validated metadata and preview configuration to `registry/registry.json`, then connect it to the website in `src/components/previews/component-preview.tsx`. Keep website-only behavior out of the installable source and verify the component through the registry validation and CLI tests.

Do not include secrets, generated build output, or unrelated files in a pull request.
