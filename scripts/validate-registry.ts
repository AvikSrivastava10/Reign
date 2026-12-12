import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import ts from "typescript";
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
    const sources = new Set(registry.items.flatMap(item => item.files.map(file => resolve(root, file.path))));
    const componentDirectory = resolve(root, "src/registry/components");
    for (const file of readdirSync(componentDirectory).filter(file => file.endsWith(".tsx"))) {
      if (!sources.has(resolve(componentDirectory, file))) problems.push(`Unregistered component source: ${file}`);
    }
    const preview = ts.createSourceFile("preview.tsx", readFileSync(resolve(root, "src/components/previews/component-preview.tsx"), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const previewIds = new Set<string>();
    function visit(node: ts.Node) {
      if (ts.isSwitchStatement(node) && node.expression.getText(preview) === "item.preview.component") {
        for (const clause of node.caseBlock.clauses) {
          if (ts.isCaseClause(clause) && ts.isStringLiteral(clause.expression)) previewIds.add(clause.expression.text);
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(preview);
    const ids = new Set(registry.items.map(item => item.id));
    for (const id of ids) if (!previewIds.has(id)) problems.push(`Missing preview: ${id}`);
    for (const id of previewIds) if (!ids.has(id)) problems.push(`Unregistered preview: ${id}`);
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
