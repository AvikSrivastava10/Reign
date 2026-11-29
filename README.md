# Reigns

Reigns is an open-source collection of animated React components. Components are shipped as readable source files so teams can install, inspect, and adapt only what they need.

## Getting started

```bash
npm install
npm run dev
```

The site runs at [http://localhost:3000](http://localhost:3000). Run `npm run lint`, `npm run typecheck`, and `npm run build` before submitting changes.

## Project structure

```text
src/
  app/                      Next.js App Router pages and design tokens
  components/
    previews/               Website-only component compositions
    site/                   Navigation, browsing, and documentation UI
  lib/registry.ts           Registry types and metadata access
  registry/components/      Standalone installable React source
registry/registry.json      shadcn-compatible component manifest
```

The website's previews are separate from the installable source. Component metadata lives in `registry/registry.json`, including npm dependencies and the intended project destination for each file.

## Installing a component

The registry CLI is not released yet. For now, install the component's listed dependencies, then copy its source from `src/registry/components/` to the destination shown on its documentation page. Each component page includes the complete source, props, dependencies, and a usage example.

All three initial components use [Motion](https://motion.dev/) and Tailwind CSS. Components honor reduced-motion preferences where applicable.

## Contributing

Issues and pull requests are welcome. Keep new installable components independent from website-specific code, add their metadata to `registry/registry.json`, and provide a separate preview under `src/components/previews/`.

## License

MIT. See [LICENSE](./LICENSE).
