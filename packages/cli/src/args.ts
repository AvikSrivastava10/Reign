export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";
export type CliCommand = "add" | "info" | "init" | "list" | "help";

export interface CliOptions {
  registry?: string;
  configPath?: string;
  componentsDirectory?: string;
  packageManager?: PackageManager;
  typescript?: boolean;
  trustRegistry: boolean;
  yes: boolean;
  overwrite: boolean;
  skipConflicts: boolean;
}

export interface ParsedCommand {
  command: CliCommand;
  componentId?: string;
  options: CliOptions;
}

const valueOptions = new Set([
  "--registry",
  "--config",
  "--components-dir",
  "--package-manager",
]);

const packageManagers = new Set<PackageManager>(["npm", "pnpm", "yarn", "bun"]);

export const helpText = `Reigns CLI

Usage:
  reigns-ui list [--registry <url>]
  reigns-ui info <component> [--registry <url>]
  reigns-ui add <component> [--yes] [--trust-registry] [--overwrite | --skip-conflicts]
  reigns-ui init

Options:
  --registry <url>          Static registry root or file:// directory
  --trust-registry          Allow add from a non-default registry
  --config <path>           Configuration file (default: reigns.json)
  --components-dir <path>   Override the component destination directory
  --package-manager <name>  npm, pnpm, yarn, or bun
  --typescript              Keep TypeScript source in a JavaScript project
  --javascript              Transpile TypeScript components to JSX
  -y, --yes                 Skip the installation confirmation
  --overwrite               Replace conflicting regular files
  --skip-conflicts          Leave conflicting files unchanged
  -h, --help                Show this help
`;

export function parseArgs(argv: string[]): ParsedCommand {
  if (argv.length === 0 || argv.includes("--help") || argv.includes("-h")) {
    return { command: "help", options: createDefaultOptions() };
  }

  const [commandArgument, ...argumentsList] = argv;
  if (!["add", "info", "init", "list"].includes(commandArgument)) {
    throw new Error(`Unknown command "${commandArgument}". Run "reigns-ui --help" for usage.`);
  }

  const options = createDefaultOptions();
  const positionals: string[] = [];

  for (let index = 0; index < argumentsList.length; index += 1) {
    const argument = argumentsList[index];
    const [optionName, inlineValue] = argument.startsWith("--") && argument.includes("=")
      ? [argument.slice(0, argument.indexOf("=")), argument.slice(argument.indexOf("=") + 1)]
      : [argument, undefined];

    if (valueOptions.has(optionName)) {
      const value = inlineValue ?? argumentsList[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error(`Option "${optionName}" requires a value.`);
      }
      if (inlineValue === undefined) index += 1;

      if (optionName === "--registry") options.registry = value;
      if (optionName === "--config") options.configPath = value;
      if (optionName === "--components-dir") options.componentsDirectory = value;
      if (optionName === "--package-manager") {
        if (!packageManagers.has(value as PackageManager)) {
          throw new Error(`Unsupported package manager "${value}". Choose npm, pnpm, yarn, or bun.`);
        }
        options.packageManager = value as PackageManager;
      }
      continue;
    }

    if (optionName === "-y" || optionName === "--yes") options.yes = true;
    else if (optionName === "--trust-registry") options.trustRegistry = true;
    else if (optionName === "--overwrite") options.overwrite = true;
    else if (optionName === "--skip-conflicts") options.skipConflicts = true;
    else if (optionName === "--typescript") options.typescript = true;
    else if (optionName === "--javascript") options.typescript = false;
    else if (optionName.startsWith("-")) throw new Error(`Unknown option "${optionName}".`);
    else positionals.push(argument);
  }

  if (options.overwrite && options.skipConflicts) {
    throw new Error("Choose either --overwrite or --skip-conflicts, not both.");
  }

  const command = commandArgument as Exclude<CliCommand, "help">;
  if (options.trustRegistry && command !== "add") {
    throw new Error('Option "--trust-registry" is only valid for the add command.');
  }
  if ((command === "add" || command === "info") && positionals.length !== 1) {
    throw new Error(`Command "${command}" requires exactly one component identifier.`);
  }
  if ((command === "init" || command === "list") && positionals.length !== 0) {
    throw new Error(`Command "${command}" does not accept a component identifier.`);
  }

  return {
    command,
    componentId: positionals[0],
    options,
  };
}

function createDefaultOptions(): CliOptions {
  return {
    yes: false,
    trustRegistry: false,
    overwrite: false,
    skipConflicts: false,
  };
}
