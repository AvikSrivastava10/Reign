import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { registrySchema } from "../src/lib/registry-schema";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const registryPath = resolve(root, "registry", "registry.json");

let rawRegistry: unknown;
try {
  rawRegistry = JSON.parse(readFileSync(registryPath, "utf8"));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Registry: invalid JSON\n- ${message}`);
  process.exitCode = 1;
}

if (process.exitCode !== 1) {
  const result = registrySchema.safeParse(rawRegistry);

  if (!result.success) {
    for (const issue of result.error.issues) {
      const itemIndex = issue.path[0] === "items" && typeof issue.path[1] === "number"
        ? issue.path[1]
        : undefined;
      const item = itemIndex === undefined
        ? undefined
        : (rawRegistry as { items?: { id?: string; name?: string }[] }).items?.[itemIndex];
      const subject = item ? `Component: ${item.id ?? item.name ?? itemIndex}` : "Registry";
      console.error(`${subject}\nError:\n- ${issue.message}`);
    }
    process.exitCode = 1;
  } else {
    const registry = result.data;
    const problems: string[] = [];
    const targets = new Set<string>();
    const docsTemplate = resolve(root, "src", "app", "components", "[slug]", "page.tsx");

    registry.items.forEach((item) => {
      item.files.forEach((file) => {
        const source = resolve(root, file.path);
        if (!source.startsWith(`${root}${sep}`) || !existsSync(source) || !statSync(source).isFile()) {
          problems.push(`Component: ${item.id}\nError:\n- Source file "${file.path}" does not exist inside the project.`);
        }
        if (targets.has(file.target)) {
          problems.push(`Component: ${item.id}\nError:\n- Destination "${file.target}" is already assigned to another registry file.`);
        }
        targets.add(file.target);
      });

      if (!existsSync(docsTemplate)) {
        problems.push(`Component: ${item.id}\nError:\n- Shared documentation route is missing.`);
      }
    });

    if (problems.length > 0) {
      console.error(problems.join("\n"));
      process.exitCode = 1;
    } else {
      console.log(`Registry valid: ${registry.items.length} components, ${targets.size} unique install targets.`);
    }
  }
}
