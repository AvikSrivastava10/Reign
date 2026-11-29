# Reigns

Reigns is an open-source collection of animated React components. Components are shipped as readable source files so teams can install, inspect, and adapt only what they need.

## Getting started

```bash
npm install
npm run dev
```

The site runs at [http://localhost:3000](http://localhost:3000). Run `npm run lint`, `npm run typecheck`, `npm run validate:registry`, and `npm run build` before submitting changes. Registry validation also runs before development and production builds.

## Project structure

```text
src/
  app/                      Next.js App Router pages and design tokens
  components/
    playground/             Metadata-driven controls and preview/code tabs
    previews/               Website-only adapters around installable source
    site/                   Navigation, browsing, and documentation UI
  lib/registry-schema.ts    Zod schema, inferred types, and metadata rules
  lib/registry.ts           Validated registry access (server-only)
  lib/playground-code.ts    Defaults and live usage/install code generation
  registry/components/      Standalone installable React source
registry/registry.json      shadcn-compatible component manifest
scripts/validate-registry.ts CLI validation for metadata and install paths
```

The website's preview adapters are separate from the installable source. `registry/registry.json` drives browsing, docs, preview configuration, and playground controls. Component metadata is parsed against the shared Zod schema before it is used.

## Installing a component

The registry CLI is not released yet. For now, install the component's listed dependencies, then copy its source from `src/registry/components/` to the destination shown on its documentation page. Each component page includes the complete source, props, dependencies, and a usage example.

All three initial components use [Motion](https://motion.dev/) and Tailwind CSS. Their detail pages expose interactive controls, responsive canvas sizes, light/dark/grid surfaces, generated usage code, installation guidance, and source. Components honor reduced-motion preferences where applicable.

## Contributing

Issues and pull requests are welcome. Keep new installable components independent from website-specific code, add validated metadata and playground controls to `registry/registry.json`, extend the preview adapter in `src/components/previews/component-preview.tsx`, and run `npm run validate:registry`.

## License

MIT. See [LICENSE](./LICENSE).
