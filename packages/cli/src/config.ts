import { readFile, writeFile } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";
import { z } from "zod";
import type { PackageManager } from "./args.js";
import { inspectDestination, validateRelativePath } from "./paths.js";

export const DEFAULT_REGISTRY_URL =
  "https://raw.githubusercontent.com/AvikSrivastava10/Reigns/0f370117974eff9056fe08a23663f36aaa568f81";

const relativeDirectorySchema = z.string().min(1).refine((value) => (
  !isAbsolute(value)
  && !value.includes("\\")
  && !/^[a-zA-Z]:/.test(value)
  && !value.split("/").some((segment) => segment === "" || segment === "." || segment === "..")
), "Use a normalized project-relative path with forward slashes.");

export const configSchema = z.object({
  version: z.literal(1).default(1),
  registry: z.string().min(1).default(DEFAULT_REGISTRY_URL),
  componentsDirectory: relativeDirectorySchema.optional(),
  typescript: z.boolean().optional(),
  packageManager: z.enum(["npm", "pnpm", "yarn", "bun"]).optional(),
  docsBaseUrl: z.string().url().optional(),
}).strict();

export type ReignsConfig = z.infer<typeof configSchema>;

export async function readConfig(
  projectRoot: string,
  configPath = "reigns.json",
): Promise<{ config: ReignsConfig; exists: boolean }> {
  const safePath = validateRelativePath(configPath, "configuration path");
  const destination = await inspectDestination(projectRoot, safePath);
  if (!destination.exists) return { config: configSchema.parse({}), exists: false };

  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(destination.path, "utf8"));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read configuration "${configPath}": ${message}`);
  }

  const result = configSchema.safeParse(raw);
  if (!result.success) {
    const detail = result.error.issues
      .map((issue) => `${issue.path.join(".") || "config"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid reigns.json configuration:\n${detail}`);
  }
  return { config: result.data, exists: true };
}

export async function writeConfig(
  projectRoot: string,
  configPath: string,
  config: ReignsConfig,
): Promise<string> {
  const parsed = configSchema.parse(config);
  const safePath = validateRelativePath(configPath, "configuration path");
  const destination = await inspectDestination(projectRoot, safePath);
  if (destination.exists) throw new Error(`Configuration already exists at "${configPath}".`);
  await writeFile(destination.path, `${JSON.stringify(parsed, null, 2)}\n`, { flag: "wx" });
  return destination.path;
}

export function resolveConfigPath(projectRoot: string, configPath?: string): string {
  return resolve(projectRoot, configPath ?? "reigns.json");
}

export function validatePackageManager(value: string): value is PackageManager {
  return ["npm", "pnpm", "yarn", "bun"].includes(value);
}
