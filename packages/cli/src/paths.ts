import { lstat, realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

export function validateRelativePath(value: string, label = "path"): string {
  const segments = value.split("/");
  if (
    !value
    || value.startsWith("/")
    || value.includes("\\")
    || isAbsolute(value)
    || /^[a-zA-Z]:/.test(value)
    || /[\u0000-\u001f]/.test(value)
    || segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    throw new Error(`Unsafe ${label} "${value}"; use a normalized project-relative path.`);
  }
  return value;
}

export function mapTargetPath(target: string, componentsDirectory: string): string {
  validateRelativePath(target, "registry target");
  validateRelativePath(componentsDirectory, "components directory");
  const defaultPrefix = "components/ui/";
  if (!target.startsWith(defaultPrefix)) return target;
  return `${componentsDirectory}/${target.slice(defaultPrefix.length)}`;
}

export function updateTargetExtension(target: string, useTypeScript: boolean): string {
  if (useTypeScript) return target;
  if (target.endsWith(".tsx")) return `${target.slice(0, -4)}.jsx`;
  if (target.endsWith(".ts")) return `${target.slice(0, -3)}.js`;
  return target;
}

export async function inspectDestination(
  projectRoot: string,
  relativePath: string,
): Promise<{ path: string; exists: boolean }> {
  validateRelativePath(relativePath, "destination");
  const root = await realpath(projectRoot);
  const destination = resolve(root, ...relativePath.split("/"));
  assertInside(root, destination);
  const segments = relative(root, destination).split(sep);
  let current = root;

  for (let index = 0; index < segments.length; index += 1) {
    current = resolve(current, segments[index]);
    let info;
    try {
      info = await lstat(current);
    } catch (error) {
      if (isMissingFile(error)) return { path: destination, exists: false };
      throw error;
    }

    if (info.isSymbolicLink()) {
      throw new Error(`Refusing destination "${relativePath}" because "${segments.slice(0, index + 1).join("/")}" is a symbolic link.`);
    }
    if (index < segments.length - 1 && !info.isDirectory()) {
      throw new Error(`Cannot create destination "${relativePath}": "${segments.slice(0, index + 1).join("/")}" is not a directory.`);
    }
    if (index === segments.length - 1) {
      if (!info.isFile()) {
        throw new Error(`Destination "${relativePath}" exists but is not a regular file.`);
      }
      return { path: destination, exists: true };
    }
  }

  return { path: destination, exists: false };
}

export function assertInside(root: string, candidate: string): void {
  const relativePath = relative(root, candidate);
  if (relativePath === ".." || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    throw new Error(`Destination resolves outside the project directory: "${candidate}".`);
  }
}

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}
