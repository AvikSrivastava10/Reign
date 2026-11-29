import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { pathToFileURL } from "node:url";
import { parseArgs, helpText, type ParsedCommand } from "./args.js";
import { DEFAULT_REGISTRY_URL, readConfig, writeConfig } from "./config.js";
import { detectProject } from "./project.js";
import {
  getMissingDependencies,
  installDependencies,
  installFiles,
  planFiles,
  type ConflictPolicy,
} from "./install.js";
import { validateRelativePath } from "./paths.js";
import { resolveComponentTree, StaticRegistryClient } from "./registry.js";
import { prepareFiles } from "./source-transform.js";
import type { ResolvedSettings } from "./types.js";

interface CliRuntime {
  cwd?: string;
  isTTY?: boolean;
  write?: (message: string) => void;
  prompt?: (message: string) => Promise<string>;
  fetcher?: typeof fetch;
  dependencyInstaller?: typeof installDependencies;
}

export async function runCli(argv: string[], runtime: CliRuntime = {}): Promise<void> {
  const command = parseArgs(argv);
  const projectRoot = runtime.cwd ?? process.cwd();
  const write = runtime.write ?? console.log;

  if (command.command === "help") {
    write(helpText);
    return;
  }
  if (command.command === "init") {
    await initializeProject(command, projectRoot, runtime, write);
    return;
  }

  const { config } = await readConfig(projectRoot, command.options.configPath);
  const registryRoot = command.options.registry ?? config.registry;
  if (
    command.command === "add"
    && !isDefaultRegistryRoot(registryRoot)
    && !command.options.trustRegistry
  ) {
    throw new Error(
      `The configured registry is not the pinned Reigns registry. Review it and pass --trust-registry to install from "${registryRoot}".`,
    );
  }
  const registryClient = new StaticRegistryClient(registryRoot, runtime.fetcher);
  const registry = await registryClient.load();

  if (command.command === "list") {
    write(formatComponentList(registry.items));
    return;
  }
  if (command.command === "info") {
    const item = registry.items.find((candidate) => candidate.id === command.componentId);
    if (!item) throw new Error(`Unknown component "${command.componentId}". Run "reigns-ui list" to see available IDs.`);
    const dependencyVersions = resolveDependencyVersions([item]);
    write(formatComponentInfo(item, dependencyVersions, config.docsBaseUrl));
    return;
  }

  const project = await detectProject(projectRoot);
  if (project.framework === "Unknown") {
    throw new Error("No supported React project was detected. Run this command from a React or Next.js project.");
  }

  const settings = resolveSettings(command, config, project);
  const components = resolveComponentTree(registry, command.componentId ?? "");
  const files = [];
  for (const component of components) {
    files.push(...await prepareFiles(
      component.files,
      settings.componentsDirectory,
      settings.typescript,
      (path) => registryClient.readSource(path),
    ));
  }

  const plan = await planFiles(project.root, files);
  const dependencyVersions = resolveDependencyVersions(components);
  const dependencies = Object.keys(dependencyVersions);
  const missingDependencies = getMissingDependencies(dependencies, project.packageJson, project.root);
  const missingDependencySpecs = missingDependencies.map((dependency) => (
    `${dependency}@${dependencyVersions[dependency]}`
  ));
  const stylingRequirements = [...new Set(components.flatMap((component) => component.styling))];
  const conflicts = plan.filter((file) => file.exists);

  write(formatInstallationPreview({
    componentName: components[components.length - 1].name,
    componentId: components[components.length - 1].id,
    registryRoot,
    framework: project.framework,
    typescript: settings.typescript,
    packageManager: settings.packageManager,
    tailwind: project.tailwind,
    stylingRequirements,
    plan,
    dependencies,
    dependencyVersions,
    missingDependencies,
    warnings: project.warnings,
  }));

  const conflictPolicy = await chooseConflictPolicy(command, conflicts.length, runtime);
  if (conflictPolicy === "cancel") {
    write("Installation cancelled.");
    return;
  }
  if (!await confirmInstallation(command, runtime)) {
    write("Installation cancelled.");
    return;
  }

  const filesToWrite = conflictPolicy === "skip"
    ? plan.filter((file) => !file.exists)
    : plan;
  if (filesToWrite.length === 0) {
    write("No files were changed; every destination was skipped.");
    return;
  }

  if (missingDependencies.length > 0) {
    write(`Installing dependencies without lifecycle scripts: ${missingDependencySpecs.join(", ")}`);
    (runtime.dependencyInstaller ?? installDependencies)(
      settings.packageManager,
      missingDependencySpecs,
      project.root,
    );
  } else if (dependencies.length > 0) {
    write(`Dependencies already installed: ${dependencies.map((dependency) => (
      `${dependency}@${dependencyVersions[dependency]}`
    )).join(", ")}`);
  }

  const result = await installFiles(project.root, plan, conflictPolicy);
  write(formatInstallationSummary(result.written, result.skipped, settings.componentsDirectory));
}

async function initializeProject(
  command: ParsedCommand,
  projectRoot: string,
  runtime: CliRuntime,
  write: (message: string) => void,
): Promise<void> {
  const project = await detectProject(projectRoot);
  if (project.framework === "Unknown") {
    throw new Error("No supported React project was detected. Run this command from a React or Next.js project.");
  }
  const configPath = command.options.configPath ?? "reigns.json";
  const existing = await readConfig(project.root, configPath);
  if (existing.exists) throw new Error(`Configuration already exists at "${configPath}"; it was left unchanged.`);

  const config = {
    version: 1 as const,
    registry: command.options.registry ?? DEFAULT_REGISTRY_URL,
    componentsDirectory: command.options.componentsDirectory ?? project.componentsDirectory,
    typescript: command.options.typescript ?? project.typescript,
    packageManager: command.options.packageManager ?? project.packageManager,
  };
  validateRelativePath(config.componentsDirectory, "components directory");

  if (!command.options.yes && !await confirmInstallation(command, runtime, "Create reigns.json in this project?")) {
    write("Initialization cancelled.");
    return;
  }
  const writtenPath = await writeConfig(project.root, configPath, config);
  write(`Created ${writtenPath}.\nComponents: ${config.componentsDirectory}\nPackage manager: ${config.packageManager}\nTypeScript: ${config.typescript ? "yes" : "no"}`);
}

function resolveSettings(
  command: ParsedCommand,
  config: Awaited<ReturnType<typeof readConfig>>["config"],
  project: Awaited<ReturnType<typeof detectProject>>,
): ResolvedSettings {
  const componentsDirectory = command.options.componentsDirectory
    ?? config.componentsDirectory
    ?? project.componentsDirectory;
  validateRelativePath(componentsDirectory, "components directory");
  return {
    registry: command.options.registry ?? config.registry,
    componentsDirectory,
    typescript: command.options.typescript ?? config.typescript ?? project.typescript,
    packageManager: command.options.packageManager ?? config.packageManager ?? project.packageManager,
    docsBaseUrl: config.docsBaseUrl,
  };
}

async function chooseConflictPolicy(
  command: ParsedCommand,
  conflictCount: number,
  runtime: CliRuntime,
): Promise<ConflictPolicy | "cancel" | undefined> {
  if (conflictCount === 0) return undefined;
  if (command.options.overwrite) return "overwrite";
  if (command.options.skipConflicts) return "skip";
  if (!isInteractive(runtime)) {
    throw new Error(`Found ${conflictCount} existing file(s). Use --overwrite, --skip-conflicts, or run interactively.`);
  }

  const answer = (await prompt(
    "Existing files found. Choose [o]verwrite, [s]kip conflicts, or [c]ancel: ",
    runtime,
  )).trim().toLowerCase();
  if (answer === "o" || answer === "overwrite") return "overwrite";
  if (answer === "s" || answer === "skip") return "skip";
  return "cancel";
}

async function confirmInstallation(
  command: ParsedCommand,
  runtime: CliRuntime,
  message = "Proceed with installation? [y/N] ",
): Promise<boolean> {
  if (command.options.yes) return true;
  if (!isInteractive(runtime)) {
    throw new Error("Interactive confirmation is unavailable. Re-run with --yes to confirm automation.");
  }
  const answer = (await prompt(message, runtime)).trim().toLowerCase();
  return answer === "y" || answer === "yes";
}

function isInteractive(runtime: CliRuntime): boolean {
  return runtime.isTTY ?? Boolean(stdin.isTTY && stdout.isTTY);
}

async function prompt(message: string, runtime: CliRuntime): Promise<string> {
  if (runtime.prompt) return runtime.prompt(message);
  const interfaceInstance = createInterface({ input: stdin, output: stdout });
  try {
    return await interfaceInstance.question(message);
  } finally {
    interfaceInstance.close();
  }
}

function formatComponentList(items: Array<{ id: string; name: string; description: string; category: string }>): string {
  return [
    "Available Reigns components",
    ...items.map((item) => `${item.id.padEnd(22)} ${item.name} — ${item.category}\n${"".padEnd(24)}${item.description}`),
  ].join("\n");
}

function formatComponentInfo(
  item: {
    id: string;
    name: string;
    description: string;
    dependencies: string[];
    dependencyVersions: Record<string, string>;
    files: Array<{ path: string; target: string }>;
    documentation: { route: string };
  },
  dependencyVersions: Record<string, string>,
  docsBaseUrl?: string,
): string {
  const docsUrl = docsBaseUrl ? new URL(item.documentation.route, ensureTrailingSlash(docsBaseUrl)).href : undefined;
  const dependencyCommand = item.dependencies.length
    ? `npm install ${item.dependencies.map((dependency) => `${dependency}@${dependencyVersions[dependency]}`).join(" ")}`
    : "none";
  return [
    `Component: ${item.name} (${item.id})`,
    item.description,
    `Dependencies: ${item.dependencies.length
      ? item.dependencies.map((dependency) => `${dependency}@${dependencyVersions[dependency]}`).join(", ")
      : "none"}`,
    "Files:",
    ...item.files.map((file) => `  ${file.path} -> ${file.target}`),
    `Install: npx reigns-ui add ${item.id}`,
    `Dependency command: ${dependencyCommand}`,
    docsUrl ? `Documentation: ${docsUrl}` : `Documentation route: ${item.documentation.route} (configure docsBaseUrl for an absolute URL)`,
  ].join("\n");
}

interface PreviewOptions {
  componentName: string;
  componentId: string;
  registryRoot: string;
  framework: string;
  typescript: boolean;
  packageManager: string;
  tailwind: boolean;
  stylingRequirements: string[];
  plan: Array<{ targetPath: string; exists: boolean }>;
  dependencies: string[];
  dependencyVersions: Record<string, string>;
  missingDependencies: string[];
  warnings: string[];
}

function formatInstallationPreview(options: PreviewOptions): string {
  const dependencies = options.dependencies.length === 0
    ? "  none"
    : options.dependencies.map((dependency) => (
      `  ${options.missingDependencies.includes(dependency) ? "[install]" : "[present]"} ${dependency}@${options.dependencyVersions[dependency]}`
    )).join("\n");
  const files = options.plan.map((file) => (
    `  ${file.exists ? "[conflict]" : "[create]"} ${file.targetPath}`
  )).join("\n");
  const styleNote = options.stylingRequirements.includes("tailwind") && !options.tailwind
    ? "\nWarning: this component uses Tailwind CSS utility classes, but Tailwind was not detected."
    : "";
  const warningNote = options.warnings.length
    ? `\nProject notes:\n${options.warnings.map((warning) => `  - ${warning}`).join("\n")}`
    : "";

  return [
    "Reigns CLI — installation preview",
    `Component: ${options.componentName} (${options.componentId})`,
    `Registry: ${options.registryRoot}`,
    `Project: ${options.framework}`,
    `Language: ${options.typescript ? "TypeScript" : "JavaScript"}`,
    `Package manager: ${options.packageManager}`,
    `Tailwind CSS: ${options.tailwind ? "detected" : "not detected"}`,
    "Files:",
    files || "  none",
    "Dependencies:",
    dependencies,
    styleNote,
    warningNote,
  ].filter(Boolean).join("\n");
}

function resolveDependencyVersions(components: Awaited<ReturnType<typeof resolveComponentTree>>): Record<string, string> {
  const versions = new Map<string, string>();
  for (const component of components) {
    for (const dependency of component.dependencies) {
      const version = component.dependencyVersions[dependency];
      const existingVersion = versions.get(dependency);
      if (existingVersion && existingVersion !== version) {
        throw new Error(
          `Registry components require conflicting versions of "${dependency}" (${existingVersion} and ${version}).`,
        );
      }
      versions.set(dependency, version);
    }
  }
  return Object.fromEntries(versions);
}

function isDefaultRegistryRoot(value: string): boolean {
  try {
    const candidate = new URL(value.endsWith("/") ? value : `${value}/`);
    const expected = new URL(`${DEFAULT_REGISTRY_URL}/`);
    return candidate.href === expected.href;
  } catch {
    return false;
  }
}

function formatInstallationSummary(written: string[], skipped: string[], componentsDirectory: string): string {
  return [
    "Installation complete.",
    written.length ? `Created or updated:\n${written.map((file) => `  ${file}`).join("\n")}` : "",
    skipped.length ? `Skipped:\n${skipped.map((file) => `  ${file}`).join("\n")}` : "",
    `Component directory: ${componentsDirectory}`,
  ].filter(Boolean).join("\n");
}

function ensureTrailingSlash(value: string): string {
  return value.endsWith("/") ? value : `${value}/`;
}

export async function main(argv = process.argv.slice(2)): Promise<void> {
  try {
    await runCli(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Reigns CLI: ${message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
