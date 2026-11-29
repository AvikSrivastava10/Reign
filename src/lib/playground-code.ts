import type { PlaygroundControl, PlaygroundValue, RegistryItem } from "./registry-schema";

export type PlaygroundValues = Record<string, PlaygroundValue>;

export function getDefaultPlaygroundValues(item: RegistryItem): PlaygroundValues {
  return Object.fromEntries(
    item.playground.controls.map((control) => [control.name, control.defaultValue]),
  );
}

function getValue(control: PlaygroundControl, values: PlaygroundValues): PlaygroundValue {
  return values[control.name] ?? control.defaultValue;
}

function formatAttribute(value: PlaygroundValue): string {
  if (typeof value === "boolean" || typeof value === "number") {
    return `{${value}}`;
  }
  return JSON.stringify(value);
}

export function createUsageCode(item: RegistryItem, values: PlaygroundValues): string {
  const childControl = item.playground.controls.find((control) => control.name === "children");
  const attributes = item.playground.controls
    .filter((control) => control !== childControl)
    .map((control) => `${control.name}=${formatAttribute(getValue(control, values))}`)
    .join(" ");
  const importLine = `import { ${item.usage.importName} } from "${item.usage.importPath}";`;

  if (!childControl) {
    return `${importLine}\n\n<${item.usage.importName}${attributes ? ` ${attributes}` : ""} />`;
  }

  const child = JSON.stringify(getValue(childControl, values));
  return `${importLine}\n\n<${item.usage.importName}${attributes ? ` ${attributes}` : ""}>\n  {${child}}\n</${item.usage.importName}>`;
}

export function createInstallationCode(item: RegistryItem): string {
  const copyInstructions = item.files
    .map((file) => `# Copy ${file.path} to ${file.target}`)
    .join("\n");
  return `${item.install}\n\n${copyInstructions}`;
}
