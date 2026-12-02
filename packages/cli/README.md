# Reigns CLI

`reigns-ui` installs individual Reigns React components into a project as editable source. The registry metadata identifies each component's source files, dependencies, styling requirements, and documentation route.

> The package is not published to npm yet. The commands below can be exercised from the repository with `npm run cli -- <command>` after installing the repository dependencies.

## Commands

```bash
reigns-ui list
reigns-ui info animated-button
reigns-ui add animated-button
reigns-ui init
```

`add` detects a React project, prints the registry source, target files, and exact dependency versions, and asks for confirmation before installing. Exact versions are saved in the project manifest. The built-in registry URL is pinned to a Git commit. Installing from a custom or project-configured registry requires explicitly passing `--trust-registry`; inspect and trust that source before doing so. Automatic installs disable dependency lifecycle scripts; Yarn Berry also skips workspace build scripts. The CLI copies only files declared in the registry. If a dependency requires a lifecycle script, review and run it yourself after installation. Tailwind requirements are reported, but Tailwind is not installed or configured automatically.

For non-interactive use, `--yes` confirms the install. Existing files still require an explicit policy:

```bash
reigns-ui add animated-button --yes --skip-conflicts
reigns-ui add animated-button --yes --overwrite
```

Do not pass both conflict options. Without a TTY, a conflicting install stops unless one policy is selected.

Real installation checks have covered npm, pnpm, Yarn Classic, and Yarn Berry. Bun's command generation has unit coverage, but its runtime installation path has not been exercised; treat Bun as unverified.

Other options:

| Option | Description |
| --- | --- |
| `--registry <url>` | Override the static HTTPS registry root; `file://` roots are supported for local development. |
| `--trust-registry` | Required by `add` when using a non-default registry, including one configured in `reigns.json`. |
| `--config <path>` | Select a config file (default: `reigns.json`). |
| `--components-dir <path>` | Override the project-relative component destination. |
| `--package-manager <name>` | Select `npm`, `pnpm`, `yarn`, or `bun`. |
| `--typescript` | Keep TypeScript source in a JavaScript project. |
| `--javascript` | Transpile TypeScript components to JSX in a JavaScript project. |
| `--yes`, `-y` | Skip the install confirmation; does not resolve file conflicts. |
| `--overwrite` | Replace existing regular files. |
| `--skip-conflicts` | Leave existing files unchanged. |
| `--help`, `-h` | Show command help. |

## Project configuration

Run `reigns-ui init` from a React project to create `reigns.json`. It detects the framework, components directory, TypeScript usage, and package manager. Existing configuration is never overwritten.

```json
{
  "version": 1,
  "registry": "https://raw.githubusercontent.com/AvikSrivastava10/Reigns/d2b4df5a13985210399e5204e5f3570c60b58f79",
  "componentsDirectory": "src/components/ui",
  "typescript": true,
  "packageManager": "npm",
  "docsBaseUrl": "https://example.com"
}
```

`componentsDirectory` must be a normalized path relative to the project root. CLI flags override their matching configuration values.

## Development

From the repository root:

```bash
npm run cli:build
npm run cli -- list
npm run test:cli
```

Registry sources are fetched as static files; the CLI does not execute downloaded component source. Registry metadata and paths are validated before use, component dependency versions must be pinned, and automatic package installs disable lifecycle scripts. File writes are staged so a failed install does not leave a partial component set. Local `file://` registries support tests and development; adding from them requires `--trust-registry`.

## Publishing

The package has a `reigns-ui` executable and builds the shared registry schema into `dist`. Before publishing, verify the package contents with `npm pack --dry-run` from `packages/cli`, configure npm publishing access, and confirm the registry's raw GitHub URL is publicly available.
