import { parseJsonControlValue, type PlaygroundControl, type PlaygroundValue, type RegistryItem } from "./registry-schema";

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
  return `{${JSON.stringify(value)}}`;
}

function formatControlAttribute(control: PlaygroundControl, value: PlaygroundValue): string {
  if (control.type === "json") {
    const parsed = parseJsonControlValue(String(value), control.format)
      ?? parseJsonControlValue(control.defaultValue, control.format)
      ?? [];
    return `{${JSON.stringify(parsed)}}`;
  }
  if (control.type === "text" && control.multiline) {
    const phrases = String(value).split(/\r?\n/).map((phrase) => phrase.trim()).filter(Boolean);
    return `{${JSON.stringify(phrases)}}`;
  }
  return formatAttribute(value);
}

export function createUsageCode(item: RegistryItem, values: PlaygroundValues): string {
  const childControl = item.playground.controls.find((control) => control.name === "children");
  const controlledNames = new Set(item.playground.controls.map((control) => control.name));
  const exampleAttributes = Object.entries(item.usage.exampleProps ?? {})
    .filter(([name]) => !controlledNames.has(name))
    .map(([name, value]) => `${name}={${JSON.stringify(value)}}`);
  const controlAttributes = item.playground.controls
    .filter((control) => control !== childControl)
    .map((control) => `${control.name}=${formatControlAttribute(control, getValue(control, values))}`);
  const attributes = [...exampleAttributes, ...controlAttributes].join(" ");
  const importLine = `import { ${item.usage.importName} } from "${item.usage.importPath}";`;

  if (!childControl) {
    return `${importLine}\n\n<${item.usage.importName}${attributes ? ` ${attributes}` : ""} />`;
  }

  const child = JSON.stringify(getValue(childControl, values));
  return `${importLine}\n\n<${item.usage.importName}${attributes ? ` ${attributes}` : ""}>\n  {${child}}\n</${item.usage.importName}>`;
}

export function createInstallationCode(item: RegistryItem): string {
  const dependencies = item.dependencies.map((name) => `${name}@${item.dependencyVersions[name]}`);
  return [
    "# The CLI is not published to npm yet. See the repository README for local CLI setup.",
    "# Manual installation: copy each file from the Code view to its shown path.",
    ...(item.registryDependencies.length ? [`# Also copy these components and their dependencies: ${item.registryDependencies.join(", ")}`] : []),
    "# Configure Tailwind CSS in your React project.",
    ...(dependencies.length ? [`npm install ${dependencies.join(" ")}`] : []),
  ].join("\n");
}
