import { access, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";
import { z } from "zod";
import type { PackageManager } from "./args.js";

export const DEFAULT_REGISTRY_URL =
  "https://raw.githubusercontent.com/AvikSrivastava10/Reigns/main";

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
  const fullPath = resolve(projectRoot, configPath);
  try {
    await access(fullPath);
  } catch (error) {
    if (isMissingFile(error)) {
      return { config: configSchema.parse({}), exists: false };
    }
    throw error;
  }

  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(fullPath, "utf8"));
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
  const fullPath = resolve(projectRoot, configPath);
  await writeFile(fullPath, `${JSON.stringify(parsed, null, 2)}\n`, { flag: "wx" });
  return fullPath;
}

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

export function resolveConfigPath(projectRoot: string, configPath?: string): string {
  return resolve(projectRoot, configPath ?? "reigns.json");
}

export function validatePackageManager(value: string): value is PackageManager {
  return ["npm", "pnpm", "yarn", "bun"].includes(value);
}
