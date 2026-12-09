# Reign

Reign is an open-source collection of animated React components. Components are shipped as readable source files so teams can install, inspect, and adapt only what they need.

## Getting started

```bash
npm install
npm run dev
```

The site runs at [http://localhost:3000](http://localhost:3000). Before submitting changes, run:

```bash
npm run lint
npm run typecheck
npm run validate:registry
npm run test:cli
npm run cli:build
npm run build
```

Registry validation also runs before development and production builds.

## Project structure

```text
src/
  app/                      Next.js App Router pages and design tokens
  components/
    playground/             Metadata-driven controls and preview/code tabs
    previews/               Website-only adapters around installable source
    site/                   Navigation, browsing, and documentation UI
  lib/registry-schema.ts    Shared Zod schema, inferred types, and metadata rules
  lib/registry.ts           Validated registry access (server-only)
  lib/playground-code.ts    Defaults and live usage/install code generation
  registry/components/      Standalone installable React source
registry/registry.json      shadcn-compatible component manifest
packages/cli/                TypeScript CLI package and tests
scripts/validate-registry.ts Registry metadata and install-path validation
```

`registry/registry.json` drives browsing, docs, preview configuration, playground controls, and CLI installs. The website's preview adapters are separate from installable source, and registry metadata is validated against the shared schema.

## Deploying on Vercel

Import this repository into Vercel from the repository root. Use Node.js 20.9 or newer, keep the detected Next.js framework preset and default install/output settings, and use `npm run build` as the build command. No `vercel.json` overrides or application secrets are required.

The build validates the registry and statically generates the component detail routes, including their source views. Keep the default Next.js server output; do not enable static export. To verify a production build locally, run `npm run validate:registry`, `npm run build`, then `npm run start`.

Canonical URLs and the sitemap use `VERCEL_PROJECT_PRODUCTION_URL` when Vercel's system environment variables are enabled. For another host, set `NEXT_PUBLIC_SITE_URL` to the verified HTTPS origin before building. The `.env.example` file documents this optional setting; leave it blank for local development. Without either value, the app omits canonical and sitemap URLs rather than publishing localhost or an invented domain. Vercel preview deployments point canonical metadata to the production domain.

## Installing components

The CLI is prepared for npm publishing but is not published yet. From this checkout, you can build it and list components:

```bash
npm run cli:build
npm run cli -- list
npm run cli -- info animated-button
```

After the package is published, the intended install command will be:

```bash
npx reigns-ui add animated-button
```

The CLI detects the React project, previews destination files and dependencies, asks before changing files, and handles conflicts explicitly. `--yes` confirms installation but does not silently overwrite existing files; choose `--overwrite` or `--skip-conflicts` when needed. It installs declared npm dependencies but does not configure Tailwind for you.

Run `npx reigns-ui init` in a React project to create a `reigns.json` configuration. For example:

```json
{
  "version": 1,
  "registry": "https://raw.githubusercontent.com/AvikSrivastava10/Reigns/ad02802d709daaabb1236cdb778864408a10882c",
  "componentsDirectory": "src/components/ui",
  "typescript": true,
  "packageManager": "npm"
}
```

The default registry is pinned to a Git commit. Installing from a different registry requires the explicit `--trust-registry` option. Registry dependencies are pinned to exact versions, and the CLI disables package lifecycle scripts during automatic installs. See [the CLI README](./packages/cli/README.md) for all options and current publishing limitations.

The catalog contains 169 components. The two latest expansions add 100 native controls, feedback patterns, cards, editors, scheduling fields, chat components, media players, and data displays. Components use Tailwind CSS; animated components may also require [Motion](https://motion.dev/). Each component lists its own dependencies. Component pages include interactive controls, responsive canvas sizes, light/dark/grid surfaces, generated usage code, installation guidance, props, dependencies, and source. See [the initial expansion research](./COMPONENT_RESEARCH.md) and [the second expansion list](./SECOND_COMPONENT_EXPANSION.md) for the new components.

## Contributing

Issues and pull requests are welcome. Keep new installable components independent from website-specific code, add validated metadata and playground controls to `registry/registry.json`, extend the preview adapter in `src/components/previews/component-preview.tsx`, and run the validation, CLI tests, lint, typecheck, CLI build, and production build. See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup and [SECURITY.md](./SECURITY.md) for vulnerability reporting.

## License

MIT. See [LICENSE](./LICENSE).
