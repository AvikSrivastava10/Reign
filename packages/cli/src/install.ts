import { existsSync } from "node:fs";
import { mkdir, mkdtemp, realpath, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import type { PackageManager } from "./args.js";
import { assertInside, inspectDestination, validateRelativePath } from "./paths.js";
import type { PreparedFile } from "./source-transform.js";

export type ConflictPolicy = "overwrite" | "skip";

export interface PlannedFile extends PreparedFile {
  exists: boolean;
}

export function getMissingDependencies(
  dependencies: string[],
  packageJson: Record<string, unknown>,
  projectRoot: string,
): string[] {
  const declared = new Set([
    ...recordKeys(packageJson.dependencies),
    ...recordKeys(packageJson.devDependencies),
    ...recordKeys(packageJson.optionalDependencies),
  ]);
  const usesPnp = existsInProject(projectRoot, ".pnp.cjs") || existsInProject(projectRoot, ".pnp.loader.mjs");

  return [...new Set(dependencies)].filter((dependency) => {
    if (!isPackageName(dependency)) {
      throw new Error(`Registry contains an invalid npm dependency name "${dependency}".`);
    }
    if (usesPnp && declared.has(dependency)) return false;
    const installedPath = resolve(projectRoot, "node_modules", ...dependency.split("/"));
    return !existsSync(installedPath);
  });
}

export function getPackageInstallArguments(
  packageManager: PackageManager,
  dependencies: string[],
): string[] {
  if (dependencies.some((dependency) => !isPackageName(dependency))) {
    throw new Error("Refusing to pass an invalid package name to the package manager.");
  }
  return [packageManager === "npm" ? "install" : "add", ...dependencies];
}

export function installDependencies(
  packageManager: PackageManager,
  dependencies: string[],
  projectRoot: string,
): void {
  if (dependencies.length === 0) return;
  const args = getPackageInstallArguments(packageManager, dependencies);
  const result = spawnSync(packageManager, args, {
    cwd: projectRoot,
    encoding: "utf8",
    shell: process.platform === "win32",
    stdio: "inherit",
  });
  if (result.error) {
    throw new Error(`Could not run ${packageManager} to install dependencies: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${packageManager} dependency installation failed with exit code ${result.status ?? "unknown"}.`);
  }
}

export async function planFiles(
  projectRoot: string,
  files: PreparedFile[],
): Promise<PlannedFile[]> {
  const destinations = new Set<string>();
  const plan: PlannedFile[] = [];
  for (const file of files) {
    validateRelativePath(file.targetPath, "destination");
    const targetKey = file.targetPath.toLocaleLowerCase("en-US");
    if (destinations.has(targetKey)) {
      throw new Error(`Multiple registry files resolve to destination "${file.targetPath}".`);
    }
    destinations.add(targetKey);
    const destination = await inspectDestination(projectRoot, file.targetPath);
    plan.push({ ...file, exists: destination.exists });
  }
  return plan;
}

export async function installFiles(
  projectRoot: string,
  plan: PlannedFile[],
  conflictPolicy?: ConflictPolicy,
): Promise<{ written: string[]; skipped: string[] }> {
  const conflictingFiles = plan.filter((file) => file.exists);
  if (conflictingFiles.length > 0 && !conflictPolicy) {
    throw new Error("Existing files require an explicit overwrite or skip policy.");
  }

  const filesToWrite = conflictPolicy === "skip"
    ? plan.filter((file) => !file.exists)
    : plan;
  const skipped = conflictPolicy === "skip"
    ? conflictingFiles.map((file) => file.targetPath)
    : [];
  if (filesToWrite.length === 0) return { written: [], skipped };

  const root = await realpath(projectRoot);
  const stageDirectory = await mkdtemp(resolve(root, ".reigns-stage-"));
  const backups: Array<{ destination: string; backup: string }> = [];
  const written: string[] = [];

  try {
    const stagedFiles: string[] = [];
    for (let index = 0; index < filesToWrite.length; index += 1) {
      const stagedPath = resolve(stageDirectory, "new", String(index));
      await mkdir(dirname(stagedPath), { recursive: true });
      await writeFile(stagedPath, filesToWrite[index].contents, { flag: "wx" });
      stagedFiles.push(stagedPath);
    }

    for (let index = 0; index < filesToWrite.length; index += 1) {
      const file = filesToWrite[index];
      const destination = await inspectDestination(root, file.targetPath);
      if (destination.exists && conflictPolicy !== "overwrite") {
        throw new Error(`Destination "${file.targetPath}" appeared during installation; refusing to overwrite it.`);
      }

      await mkdir(dirname(destination.path), { recursive: true });
      assertInside(root, await realpath(dirname(destination.path)));
      if (destination.exists) {
        const backup = resolve(stageDirectory, "backup", String(index));
        await mkdir(dirname(backup), { recursive: true });
        await rename(destination.path, backup);
        backups.push({ destination: destination.path, backup });
      }
      await rename(stagedFiles[index], destination.path);
      written.push(file.targetPath);
    }
  } catch (error) {
    for (const target of written.reverse()) {
      const destination = await inspectDestination(root, target).catch(() => undefined);
      if (destination?.exists) await rm(destination.path, { force: true });
    }
    for (const backup of backups.reverse()) {
      await mkdir(dirname(backup.destination), { recursive: true });
      await rename(backup.backup, backup.destination);
    }
    throw error;
  } finally {
    await rm(stageDirectory, { recursive: true, force: true });
  }

  return { written, skipped };
}

function isPackageName(value: string): boolean {
  return /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(value);
}

function recordKeys(value: unknown): string[] {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.keys(value)
    : [];
}

function existsInProject(projectRoot: string, relativePath: string): boolean {
  return existsSync(resolve(projectRoot, relativePath));
}
