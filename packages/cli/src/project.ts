import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import ts from "typescript";
import type { PackageManager } from "./args.js";

export type ProjectFramework =
  | "Next.js App Router"
  | "Next.js Pages Router"
  | "Next.js"
  | "React with Vite"
  | "React"
  | "Unknown";

export interface ProjectInfo {
  root: string;
  framework: ProjectFramework;
  typescript: boolean;
  packageManager: PackageManager;
  tailwind: boolean;
  componentsDirectory: string;
  aliases: Record<string, string>;
  warnings: string[];
  packageJson: Record<string, unknown>;
}

const managers: PackageManager[] = ["npm", "pnpm", "yarn", "bun"];
const lockFiles: Record<PackageManager, string[]> = {
  npm: ["package-lock.json", "npm-shrinkwrap.json"],
  pnpm: ["pnpm-lock.yaml"],
  yarn: ["yarn.lock"],
  bun: ["bun.lock", "bun.lockb"],
};

export function detectPackageManager(
  root: string,
  packageJson: Record<string, unknown>,
): { packageManager: PackageManager; warnings: string[] } {
  const warnings: string[] = [];
  const declared = typeof packageJson.packageManager === "string"
    ? packageJson.packageManager.split("@")[0]
    : undefined;
  if (declared && managers.includes(declared as PackageManager)) {
    return { packageManager: declared as PackageManager, warnings };
  }

  const detected = managers.filter((manager) => (
    lockFiles[manager].some((file) => existsSync(resolve(root, file)))
  ));
  if (detected.length > 1) {
    warnings.push(`Multiple package-manager lockfiles found (${detected.join(", ")}); using ${detected[0]}.`);
  }
  return { packageManager: detected[0] ?? "npm", warnings };
}

export function detectFramework(
  root: string,
  dependencies: Record<string, string>,
): ProjectFramework {
  if (dependencies.next || hasAnyFile(root, ["next.config.js", "next.config.mjs", "next.config.ts"])) {
    if (isDirectory(resolve(root, "src", "app")) || isDirectory(resolve(root, "app"))) {
      return "Next.js App Router";
    }
    if (isDirectory(resolve(root, "src", "pages")) || isDirectory(resolve(root, "pages"))) {
      return "Next.js Pages Router";
    }
    return "Next.js";
  }
  if (dependencies.vite || hasAnyFile(root, ["vite.config.js", "vite.config.ts", "vite.config.mjs", "vite.config.mts"])) {
    return "React with Vite";
  }
  if (dependencies.react) return "React";
  return "Unknown";
}

export function detectAliases(root: string): { aliases: Record<string, string>; warnings: string[] } {
  const warnings: string[] = [];
  const configPath = ["tsconfig.json", "jsconfig.json"]
    .map((file) => resolve(root, file))
    .find(existsSync);
  if (!configPath) return { aliases: {}, warnings };

  const loaded = ts.readConfigFile(configPath, ts.sys.readFile);
  if (loaded.error) {
    warnings.push(`Could not parse ${relative(root, configPath)}: ${flattenDiagnostic(loaded.error)}`);
    return { aliases: {}, warnings };
  }

  const parsed = ts.parseJsonConfigFileContent(
    loaded.config,
    ts.sys,
    dirname(configPath),
    {},
    configPath,
  );
  const aliases: Record<string, string> = {};
  for (const diagnostic of parsed.errors) {
    warnings.push(`Project configuration: ${flattenDiagnostic(diagnostic)}`);
  }

  for (const [pattern, targets] of Object.entries(parsed.options.paths ?? {})) {
    const alias = pattern.endsWith("/*") ? pattern.slice(0, -2) : pattern;
    const targetPattern = targets[0];
    if (!targetPattern) continue;
    const targetPrefix = targetPattern.endsWith("/*")
      ? targetPattern.slice(0, -2)
      : targetPattern;
    const absoluteTarget = resolve(parsed.options.baseUrl ?? root, targetPrefix);
    const targetRelative = relative(root, absoluteTarget);
    if (targetRelative === ".." || targetRelative.startsWith(`..${sep}`) || isAbsolute(targetRelative)) continue;
    aliases[alias] = targetRelative.split(sep).join("/") || ".";
  }
  return { aliases, warnings };
}

export async function detectProject(root: string): Promise<ProjectInfo> {
  const projectRoot = resolve(root);
  const packagePath = resolve(projectRoot, "package.json");
  if (!existsSync(packagePath)) {
    throw new Error(`No package.json found in "${projectRoot}". Run the CLI from a React project.`);
  }

  let packageJson: Record<string, unknown>;
  try {
    const raw: unknown = JSON.parse(readFileSync(packagePath, "utf8"));
    if (!isRecord(raw)) throw new Error("package.json must contain a JSON object.");
    packageJson = raw;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read project package.json: ${message}`);
  }

  const dependencies = {
    ...asStringRecord(packageJson.dependencies),
    ...asStringRecord(packageJson.devDependencies),
    ...asStringRecord(packageJson.optionalDependencies),
  };
  const manager = detectPackageManager(projectRoot, packageJson);
  const aliasInfo = detectAliases(projectRoot);
  const warnings = [...manager.warnings, ...aliasInfo.warnings];
  const framework = detectFramework(projectRoot, dependencies);
  const componentsDirectory = detectComponentsDirectory(projectRoot, aliasInfo.aliases);
  const tailwind = detectTailwind(projectRoot, dependencies);

  return {
    root: projectRoot,
    framework,
    typescript: existsSync(resolve(projectRoot, "tsconfig.json")) || Boolean(dependencies.typescript),
    packageManager: manager.packageManager,
    tailwind,
    componentsDirectory,
    aliases: aliasInfo.aliases,
    warnings,
    packageJson,
  };
}

function detectComponentsDirectory(root: string, aliases: Record<string, string>): string {
  for (const candidate of ["src/components/ui", "components/ui"]) {
    if (isDirectory(resolve(root, candidate))) return candidate;
  }

  const aliasTarget = aliases["@"] ?? aliases["@components"];
  if (aliasTarget) {
    const base = aliasTarget === "." ? "" : aliasTarget;
    return base.endsWith("/components") || base === "components"
      ? `${base}/ui`
      : [base, "components/ui"].filter(Boolean).join("/");
  }
  return isDirectory(resolve(root, "src")) ? "src/components/ui" : "components/ui";
}

function detectTailwind(root: string, dependencies: Record<string, string>): boolean {
  if (dependencies.tailwindcss) return true;
  if (hasAnyFile(root, ["tailwind.config.js", "tailwind.config.cjs", "tailwind.config.ts", "tailwind.config.mjs", "tailwind.config.mts"])) {
    return true;
  }
  const stylesheets = ["src/app/globals.css", "src/index.css", "app/globals.css", "src/styles.css"];
  return stylesheets.some((file) => {
    const path = resolve(root, file);
    if (!existsSync(path)) return false;
    const contents = readFileSync(path, "utf8");
    return contents.includes("@import \"tailwindcss\"")
      || contents.includes("@tailwind base")
      || contents.includes("@tailwind utilities");
  });
}

function asStringRecord(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDirectory(path: string): boolean {
  return existsSync(path) && statSync(path).isDirectory();
}

function hasAnyFile(root: string, files: string[]): boolean {
  return files.some((file) => existsSync(resolve(root, file)));
}

function flattenDiagnostic(diagnostic: ts.Diagnostic): string {
  return ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
}
