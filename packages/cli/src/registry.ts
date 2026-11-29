import { readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_REGISTRY_URL } from "./config.js";
import {
  registrySchema,
  type RegistryData,
  type RegistryItem,
} from "../../../src/lib/registry-schema.js";

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 15_000;
const PINNED_LEGACY_DEPENDENCY_VERSIONS: Record<string, string> = {
  motion: "14.14.0",
};

export class StaticRegistryClient {
  private readonly baseUrl: URL;

  constructor(
    registryRoot: string,
    private readonly fetcher: typeof fetch = globalThis.fetch,
  ) {
    this.baseUrl = normalizeRegistryRoot(registryRoot);
  }

  async load(): Promise<RegistryData> {
    let raw: unknown;
    try {
      raw = JSON.parse(await this.readText("registry/registry.json"));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Could not load registry metadata: ${message}`);
    }

    const result = registrySchema.safeParse(adaptPinnedLegacyRegistry(raw, this.baseUrl));
    if (!result.success) {
      const detail = result.error.issues
        .map((issue) => `${issue.path.join(".") || "registry"}: ${issue.message}`)
        .join("\n");
      throw new Error(`Registry metadata is invalid:\n${detail}`);
    }
    return result.data;
  }

  async readSource(path: string): Promise<string> {
    assertSafeRegistryPath(path);
    return this.readText(path);
  }

  private async readText(path: string): Promise<string> {
    const segments = path.split("/");
    if (this.baseUrl.protocol === "file:") {
      const root = await realpath(fileURLToPath(this.baseUrl));
      const candidate = resolve(root, ...segments);
      assertInside(root, candidate);
      const actualPath = await realpath(candidate);
      assertInside(root, actualPath);
      const fileInfo = await stat(actualPath);
      if (!fileInfo.isFile()) throw new Error(`Registry path "${path}" is not a file.`);
      if (fileInfo.size > MAX_FILE_BYTES) throw new Error(`Registry file "${path}" is larger than 2 MiB.`);
      return readFile(actualPath, "utf8");
    }

    const encodedPath = segments.map((segment) => encodeURIComponent(segment)).join("/");
    const url = new URL(encodedPath, this.baseUrl);
    if (url.origin !== this.baseUrl.origin || !url.pathname.startsWith(this.baseUrl.pathname)) {
      throw new Error(`Registry path "${path}" escapes the configured registry root.`);
    }

    let response: Response;
    try {
      response = await this.fetcher(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        redirect: "error",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Network request failed for "${url.href}": ${message}`);
    }
    if (!response.ok) {
      throw new Error(`Registry request failed with HTTP ${response.status} for "${url.href}".`);
    }
    const contentLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_FILE_BYTES) {
      throw new Error(`Registry file "${path}" is larger than 2 MiB.`);
    }
    return readBoundedResponse(response, path);
  }
}

function adaptPinnedLegacyRegistry(raw: unknown, registryRoot: URL): unknown {
  if (
    registryRoot.href !== new URL(`${DEFAULT_REGISTRY_URL}/`).href
    || !isRecord(raw)
    || !Array.isArray(raw.items)
  ) {
    return raw;
  }

  return {
    ...raw,
    items: raw.items.map((item) => {
      if (!isRecord(item) || "dependencyVersions" in item || !Array.isArray(item.dependencies)) return item;
      const dependencyVersions: Record<string, string> = {};
      for (const dependency of item.dependencies) {
        if (typeof dependency !== "string") continue;
        const version = PINNED_LEGACY_DEPENDENCY_VERSIONS[dependency];
        if (version) dependencyVersions[dependency] = version;
      }
      return { ...item, dependencyVersions };
    }),
  };
}

export function resolveComponentTree(registry: RegistryData, componentId: string): RegistryItem[] {
  const items = new Map(registry.items.map((item) => [item.id, item]));
  const visiting: string[] = [];
  const resolved = new Set<string>();
  const ordered: RegistryItem[] = [];

  function visit(id: string): void {
    const item = items.get(id);
    if (!item) throw new Error(`Component "${id}" is not present in this registry.`);
    if (resolved.has(id)) return;
    if (visiting.includes(id)) {
      throw new Error(`Registry dependency cycle detected: ${[...visiting, id].join(" -> ")}.`);
    }
    visiting.push(id);
    for (const dependency of item.registryDependencies) visit(dependency);
    visiting.pop();
    resolved.add(id);
    ordered.push(item);
  }

  visit(componentId);
  return ordered;
}

function normalizeRegistryRoot(value: string): URL {
  let url: URL;
  try {
    url = new URL(value.endsWith("/") ? value : `${value}/`);
  } catch {
    throw new Error(`Registry must be an absolute HTTPS or file URL: "${value}".`);
  }
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && url.protocol !== "file:" && !(url.protocol === "http:" && loopback)) {
    throw new Error("Registry URLs must use HTTPS. HTTP is allowed only for loopback testing.");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("Registry root URLs must not contain credentials, query strings, or fragments.");
  }
  return url;
}

function assertSafeRegistryPath(value: string): void {
  const segments = value.split("/");
  if (
    !value
    || value.startsWith("/")
    || value.includes("\\")
    || isAbsolute(value)
    || /[\u0000-\u001f]/.test(value)
    || segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    throw new Error(`Unsafe registry source path "${value}".`);
  }
}

async function readBoundedResponse(response: Response, path: string): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_FILE_BYTES) {
        await reader.cancel();
        throw new Error(`Registry file "${path}" is larger than 2 MiB.`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString("utf8");
}

function assertInside(root: string, candidate: string): void {
  const relativePath = relative(root, candidate);
  if (relativePath === ".." || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    throw new Error("Registry source path resolves outside the configured registry root.");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
