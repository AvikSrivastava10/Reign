import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import test from "node:test";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AnimatedCounter } from "../../../src/registry/components/animated-counter";
import { DatePicker } from "../../../src/registry/components/date-picker";
import { FileUploadDropzone } from "../../../src/registry/components/file-upload-dropzone";
import { getPageItems } from "../../../src/registry/components/pagination";
import { fileURLToPath, pathToFileURL } from "node:url";
import { configSchema, DEFAULT_REGISTRY_URL, readConfig } from "../src/config.js";
import { runCli } from "../src/cli.js";
import { parseArgs } from "../src/args.js";
import {
  getMissingDependencies,
  getPackageInstallInvocation,
  getPackageInstallArguments,
  installFiles,
  planFiles,
} from "../src/install.js";
import { inspectDestination, mapTargetPath, validateRelativePath } from "../src/paths.js";
import { detectProject } from "../src/project.js";
import { resolveComponentTree, StaticRegistryClient } from "../src/registry.js";
import { prepareFiles } from "../src/source-transform.js";
import type { PreparedFile } from "../src/source-transform.js";
import { parseJsonControlValue, registrySchema } from "../../../src/lib/registry-schema.js";
import { createUsageCode, getDefaultPlaygroundValues } from "../../../src/lib/playground-code.js";
import { findNextEnabledOption } from "../../../src/registry/components/animated-select";
import { sanitizeOtpValue } from "../../../src/registry/components/otp-input";
import { AnimatedAccordion } from "../../../src/registry/components/animated-accordion";
import { TagEditor } from "../../../src/registry/components/tag-editor";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const repositoryRegistry = pathToFileURL(`${repositoryRoot}${sep}`).href;

test("audit decisions match the installed catalog and removed source files", async () => {
  const registry = await new StaticRegistryClient(repositoryRegistry).load();
  const audit = await readFile(join(repositoryRoot, "COMPONENT_AUDIT.md"), "utf8");
  const decisions = [...audit.matchAll(/\| `([^`]+)` \| (Keep|Remove) \|/g)];
  assert.equal(decisions.length, 169);
  assert.equal(new Set(decisions.map(row => row[1])).size, 169);
  assert.deepEqual(decisions.filter(row => row[2] === "Keep").map(row => row[1]).sort(), registry.items.map(item => item.id).sort());
  for (const row of decisions.filter(row => row[2] === "Remove")) {
    assert.throws(() => resolveComponentTree(registry, row[1]), /not present/);
    await assert.rejects(access(join(repositoryRoot, "src/registry/components", `${row[1]}.tsx`)));
  }
});

test("controlled disclosure ignores unknown ids and respects single or multiple mode", () => {
  const items = [{ id: "one", title: "One", content: "First" }, { id: "two", title: "Two", content: "Second" }];
  for (const mode of ["single", "multiple"] as const) {
    const html = renderToStaticMarkup(createElement(AnimatedAccordion, { items, mode, openItems: ["missing", "two", "one"] }));
    assert.equal((html.match(/aria-expanded="true"/g) ?? []).length, mode === "single" ? 1 : 2);
    if (mode === "single") assert.match(html, /aria-expanded="true"[^>]*>Two</);
  }
  const closed = renderToStaticMarkup(createElement(AnimatedAccordion, { items, defaultOpen: true, openItems: [] }));
  assert.equal((closed.match(/aria-expanded="true"/g) ?? []).length, 0);
});

test("tag editor normalizes duplicate, blank and padded initial tags", () => {
  const html = renderToStaticMarkup(createElement(TagEditor, { defaultValue: ["Design", " Design ", "", "   "] }));
  assert.equal((html.match(/Remove Design/g) ?? []).length, 1);
});

test("retained workflow components render standalone with configurable titles", async () => {
  const registry = await new StaticRegistryClient(repositoryRegistry).load();
  const additions = registry.items.filter(item => ["tag-editor", "inline-edit", "json-editor", "auto-grow-textarea", "gradient-builder", "color-palette"].includes(item.id));
  assert.equal(additions.length, 6);
  for (const item of additions) {
    const componentModule = await import(pathToFileURL(resolve(repositoryRoot, item.files[0].path)).href);
    const html = renderToStaticMarkup(createElement(componentModule[item.usage.importName], { title: "Custom title" }));
    assert.ok(html.includes("Custom title"), item.id);
    assert.equal(item.dependencies.length, 0, item.id);
  }
});

test("component edge cases remain renderable and keyboard accessible", () => {
  assert.doesNotThrow(() => renderToStaticMarkup(createElement(AnimatedCounter, { value: 10, decimals: NaN })));
  const calendar = renderToStaticMarkup(createElement(DatePicker, {
    defaultValue: "2026-12-01", disabledDates: ["2026-12-01"],
  }));
  assert.equal((calendar.match(/tabindex="0"/g) ?? []).length, 1);
  const uploading = renderToStaticMarkup(createElement(FileUploadDropzone, { uploading: true }));
  assert.match(uploading, /<input[^>]*disabled=""/);
  assert.match(uploading, /<button[^>]*disabled=""/);
});

test("pagination keeps active pages and respects sibling counts", () => {
  for (const siblings of [0, 1, 4, 10, NaN, Infinity]) {
    for (let page = 1; page <= 30; page++) {
      const items = getPageItems(page, 30, siblings);
      assert.ok(items.includes(page), `Missing page ${page} with ${siblings} siblings`);
      assert.equal(new Set(items).size, items.length);
      assert.equal(items[0], 1);
      assert.equal(items.at(-1), 30);
    }
  }
});

test("generated usage preserves quoted text as valid JSX for every component", async () => {
  const registry = registrySchema.parse(JSON.parse(await readFile(join(repositoryRoot, "registry/registry.json"), "utf8")));
  for (const item of registry.items) {
    const values = getDefaultPlaygroundValues(item);
    for (const control of item.playground.controls) {
      if (control.type === "text" && !control.multiline) values[control.name] = 'Say "hello" & <world> \\n next';
    }
    const code = createUsageCode(item, values);
    const result = ts.transpileModule(code, { fileName: "example.tsx", compilerOptions: { jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true });
    assert.deepEqual(result.diagnostics, [], item.id);
  }
});

test("argument parsing validates commands, flags, and identifiers", () => {
  assert.deepEqual(parseArgs(["add", "animated-button", "--yes"]).options.yes, true);
  assert.deepEqual(parseArgs(["add", "glow-border-card", "--overwrite"]).componentId, "glow-border-card");
  assert.equal(parseArgs(["list"]).command, "list");
  assert.equal(parseArgs(["add", "animated-button", "--trust-registry"]).options.trustRegistry, true);
  assert.throws(() => parseArgs(["add"]), /exactly one component identifier/);
  assert.throws(() => parseArgs(["add", "animated-button", "--overwrite", "--skip-conflicts"]), /Choose either/);
  assert.throws(() => parseArgs(["list", "animated-button"]), /does not accept/);
  assert.throws(() => parseArgs(["add", "animated-button", "--package-manager", "unknown"]), /Unsupported package manager/);
  assert.throws(() => parseArgs(["list", "--trust-registry"]), /only valid for the add command/);
});

test("JSON playground data is validated and generated usage falls back to safe defaults", async () => {
  const parsedPoints = parseJsonControlValue('[{"label":"Apr","value":42}]', "points");
  assert.deepEqual(parsedPoints, [{ label: "Apr", value: 42 }]);
  assert.equal(parseJsonControlValue('[{"label":"Apr","value":"NaN"}]', "points"), null);
  assert.equal(parseJsonControlValue('[{"label":"Apr","value":42,"extra":true}]', "points"), null);
  assert.equal(parseJsonControlValue("[1, null]", "numbers"), null);
  assert.equal(parseJsonControlValue('[{"label":"Bad","value":-1}]', "segments"), null);
  assert.deepEqual(parseJsonControlValue('["Build", "Ship"]', "strings"), ["Build", "Ship"]);
  assert.equal(parseJsonControlValue('["Build", "  "]', "strings"), null);
  assert.deepEqual(
    parseJsonControlValue('[{"id":"one","label":"First"}]', "list-items"),
    [{ id: "one", label: "First" }],
  );
  assert.equal(
    parseJsonControlValue('[{"id":"same","label":"First"},{"id":"same","label":"Second"}]', "list-items"),
    null,
  );
  assert.deepEqual(
    parseJsonControlValue('[{"value":"ca","label":"Canada"},{"value":"jp","label":"Japan","disabled":true}]', "select-options"),
    [{ value: "ca", label: "Canada" }, { value: "jp", label: "Japan", disabled: true }],
  );
  assert.equal(parseJsonControlValue('[{"value":"same","label":"One"},{"value":"same","label":"Two"}]', "select-options"), null);
  assert.equal(parseJsonControlValue('[{"value":"ca","label":"Canada","disabled":"false"}]', "select-options"), null);
  assert.deepEqual(
    parseJsonControlValue('[{"id":"root","label":"Root","children":[{"id":"child","label":"Child"}]}]', "tree-items"),
    [{ id: "root", label: "Root", children: [{ id: "child", label: "Child" }] }],
  );
  assert.equal(
    parseJsonControlValue('[{"id":"same","label":"First"},{"id":"same","label":"Second"}]', "tree-items"),
    null,
  );
  assert.deepEqual(
    parseJsonControlValue('[{"id":"row-1","name":"Alex","active":true}]', "grid-rows"),
    [{ id: "row-1", name: "Alex", active: true }],
  );
  assert.equal(parseJsonControlValue('[{"id":"same"},{"id":"same"}]', "grid-rows"), null);
  assert.deepEqual(
    parseJsonControlValue('[{"id":"name","field":"name","operator":"contains","value":"Alex"}]', "filter-conditions"),
    [{ id: "name", field: "name", operator: "contains", value: "Alex" }],
  );
  assert.equal(parseJsonControlValue('[{"id":"bad","field":"name","operator":"invalid","value":""}]', "filter-conditions"), null);
  assert.deepEqual(
    parseJsonControlValue('[{"label":"Week 1","values":[0,3,5]}]', "heatmap-rows"),
    [{ label: "Week 1", values: [0, 3, 5] }],
  );
  assert.equal(parseJsonControlValue('[{"label":"Week 1","values":[0,"bad"]}]', "heatmap-rows"), null);
  assert.equal(parseJsonControlValue('[{"label":"Week 1","values":[]},{"label":"Week 1","values":[1]}]', "heatmap-rows"), null);
  assert.deepEqual(
    parseJsonControlValue('[{"id":"todo","title":"To do","cards":[{"id":"card","title":"Work"}]}]', "kanban-columns"),
    [{ id: "todo", title: "To do", cards: [{ id: "card", title: "Work" }] }],
  );
  assert.equal(
    parseJsonControlValue('[{"id":"todo","title":"To do","cards":[{"id":"same","title":"First"}]},{"id":"doing","title":"Doing","cards":[{"id":"same","title":"Second"}]}]', "kanban-columns"),
    null,
  );
  assert.equal(findNextEnabledOption([
    { value: "a", label: "A" },
    { value: "b", label: "B", disabled: true },
    { value: "c", label: "C" },
  ], 0, 1), 2);
  assert.equal(findNextEnabledOption([
    { value: "a", label: "A" },
    { value: "b", label: "B", disabled: true },
    { value: "c", label: "C" },
  ], 2, 1), 0);
  assert.equal(findNextEnabledOption([{ value: "b", label: "B", disabled: true }], -1, 1), -1);
  assert.equal(sanitizeOtpValue("12a 34", "numeric"), "1234");
  assert.equal(sanitizeOtpValue("a1-b2", "alphanumeric"), "a1b2");

  const registry = registrySchema.parse(JSON.parse(await readFile(join(repositoryRoot, "registry", "registry.json"), "utf8")));
  const chart = registry.items.find((item) => item.id === "animated-bar-chart");
  assert.ok(chart);

  const validValues = getDefaultPlaygroundValues(chart);
  validValues.data = '[{"label":"Apr","value":42}]';
  assert.match(createUsageCode(chart, validValues), /data=\{\[\{"label":"Apr","value":42\}\]\}/);

  const invalidValues = { ...validValues, data: '[{"label":"Apr","value":"NaN"}]' };
  const fallbackCode = createUsageCode(chart, invalidValues);
  assert.match(fallbackCode, /data=\{\[\{"label":"Mon","value":34\}/);
  assert.doesNotMatch(fallbackCode, /"value":"NaN"/);

  const animatedList = registry.items.find((item) => item.id === "animated-list");
  assert.ok(animatedList);
  const listValues = getDefaultPlaygroundValues(animatedList);
  listValues.items = '[{"id":"one","label":"First"},{"id":"two","label":"Second"}]';
  assert.match(createUsageCode(animatedList, listValues), /items=\{\[\{"id":"one","label":"First"\},\{"id":"two","label":"Second"\}\]\}/);
  listValues.items = '[{"id":"same","label":"First"},{"id":"same","label":"Second"}]';
  assert.match(createUsageCode(animatedList, listValues), /"tokens"/);

  const animatedSelect = registry.items.find((item) => item.id === "animated-select");
  assert.ok(animatedSelect);
  const selectValues = getDefaultPlaygroundValues(animatedSelect);
  selectValues.defaultValue = "design";
  assert.match(createUsageCode(animatedSelect, selectValues), /defaultValue=\{"design"\}/);
  assert.match(createUsageCode(animatedSelect, selectValues), /options=\{\[\{"value":"design","label":"Design"\}/);

  const multiSelect = registry.items.find((item) => item.id === "multi-select");
  assert.ok(multiSelect);
  const multiSelectValues = getDefaultPlaygroundValues(multiSelect);
  multiSelectValues.defaultValue = '["product"]';
  assert.match(createUsageCode(multiSelect, multiSelectValues), /defaultValue=\{\["product"\]\}/);

  const virtualTable = registry.items.find((item) => item.id === "virtualized-data-table");
  assert.ok(virtualTable);
  const virtualTableValues = getDefaultPlaygroundValues(virtualTable);
  virtualTableValues.rowHeight = 48;
  assert.match(createUsageCode(virtualTable, virtualTableValues), /rowHeight=\{48\}/);

  const editableGrid = registry.items.find((item) => item.id === "editable-data-grid");
  assert.ok(editableGrid);
  const editableGridValues = getDefaultPlaygroundValues(editableGrid);
  editableGridValues.rows = '[{"id":"alex","name":"Alex edited","role":"Design"}]';
  assert.match(createUsageCode(editableGrid, editableGridValues), /rows=\{\[\{"id":"alex","name":"Alex edited","role":"Design"\}\]\}/);

  const columnMenu = registry.items.find((item) => item.id === "column-visibility-menu");
  assert.ok(columnMenu);
  const columnMenuValues = getDefaultPlaygroundValues(columnMenu);
  columnMenuValues.visibleColumns = '["name","status"]';
  assert.match(createUsageCode(columnMenu, columnMenuValues), /visibleColumns=\{\["name","status"\]\}/);

  const filterBuilder = registry.items.find((item) => item.id === "advanced-filter-builder");
  assert.ok(filterBuilder);
  const filterBuilderValues = getDefaultPlaygroundValues(filterBuilder);
  filterBuilderValues.conditions = '[{"id":"team-filter","field":"team","operator":"equals","value":"design"}]';
  filterBuilderValues.conjunction = "or";
  assert.match(createUsageCode(filterBuilder, filterBuilderValues), /conditions=\{\[\{"id":"team-filter","field":"team","operator":"equals","value":"design"\}\]\}/);
  assert.match(createUsageCode(filterBuilder, filterBuilderValues), /conjunction=\{"or"\}/);

  const toolbar = registry.items.find((item) => item.id === "data-table-toolbar");
  assert.ok(toolbar);
  const toolbarValues = getDefaultPlaygroundValues(toolbar);
  toolbarValues.query = "Chen";
  toolbarValues.selectedCount = 3;
  assert.match(createUsageCode(toolbar, toolbarValues), /query=\{"Chen"\}/);
  assert.match(createUsageCode(toolbar, toolbarValues), /selectedCount=\{3\}/);

  const resizing = registry.items.find((item) => item.id === "column-resizing");
  assert.ok(resizing);
  const resizingValues = getDefaultPlaygroundValues(resizing);
  resizingValues.columnWidths = "[220,180,160]";
  assert.match(createUsageCode(resizing, resizingValues), /columnWidths=\{\[220,180,160\]\}/);

  const heatmap = registry.items.find((item) => item.id === "animated-heatmap");
  assert.ok(heatmap);
  const heatmapValues = getDefaultPlaygroundValues(heatmap);
  heatmapValues.rows = '[{"label":"Week A","values":[1,2,3]}]';
  heatmapValues.toColor = "#1d4ed8";
  assert.match(createUsageCode(heatmap, heatmapValues), /rows=\{\[\{"label":"Week A","values":\[1,2,3\]\}\]\}/);
  assert.match(createUsageCode(heatmap, heatmapValues), /toColor=\{"#1d4ed8"\}/);
});

test("configuration parsing supplies defaults and rejects unsafe directories", async (t) => {
  const project = await createTempProject(t);
  const missing = await readConfig(project);
  assert.equal(missing.exists, false);
  assert.equal(missing.config.version, 1);
  assert.equal(missing.config.packageManager, undefined);
  assert.match(missing.config.registry, /\/[0-9a-f]{40}$/);
  assert.equal(configSchema.safeParse({ componentsDirectory: "../outside" }).success, false);
  await assert.rejects(readConfig(project, "../outside.json"), /Unsafe configuration path/);
  await writeFile(join(project, "reigns.json"), JSON.stringify({ version: 1, registry: "file:///tmp/", extra: true }));
  await assert.rejects(readConfig(project), /Invalid reigns.json configuration/);
});

test("project detection recognizes Next App Router, aliases, package manager, TypeScript, and Tailwind", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({
    dependencies: { next: "16.0.0", react: "19.0.0", tailwindcss: "4.0.0" },
    packageManager: "pnpm@9.0.0",
  }));
  await mkdir(join(project, "src", "app"), { recursive: true });
  await mkdir(join(project, "src", "components", "ui"), { recursive: true });
  await writeFile(join(project, "tsconfig.json"), JSON.stringify({
    compilerOptions: { baseUrl: ".", paths: { "@/*": ["./src/*"] } },
  }));
  await writeFile(join(project, "pnpm-lock.yaml"), "");

  const detected = await detectProject(project);
  assert.equal(detected.framework, "Next.js App Router");
  assert.equal(detected.packageManager, "pnpm");
  assert.equal(detected.typescript, true);
  assert.equal(detected.tailwind, true);
  assert.equal(detected.componentsDirectory, "src/components/ui");
  assert.equal(detected.aliases["@"], "src");
});

test("project detection recognizes Vite JavaScript projects and package-manager lockfiles", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({ dependencies: { react: "19.0.0", vite: "7.0.0" } }));
  await mkdir(join(project, "src"), { recursive: true });
  await writeFile(join(project, "vite.config.ts"), "export default {};");
  await writeFile(join(project, "yarn.lock"), "");

  const detected = await detectProject(project);
  assert.equal(detected.framework, "React with Vite");
  assert.equal(detected.packageManager, "yarn");
  assert.equal(detected.typescript, false);
  assert.equal(detected.componentsDirectory, "src/components/ui");
});

test("project detection does not mistake a non-React Vite app for a React project", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({ dependencies: { vite: "7.0.0" } }));
  await writeFile(join(project, "vite.config.ts"), "export default {}; ");

  assert.equal((await detectProject(project)).framework, "Unknown");
});

test("local registry transport validates metadata, resolves IDs, and reads only declared source paths", async (t) => {
  const client = new StaticRegistryClient(repositoryRegistry);
  const registry = await client.load();
  assert.ok(registry.items.some((item) => item.id === "glow-border-card"));
  assert.deepEqual(resolveComponentTree(registry, "animated-button").map((item) => item.id), ["animated-button"]);
  await assert.rejects(async () => resolveComponentTree(registry, "missing-component"), /not present/);
  const graph = structuredClone(registry);
  graph.items[0].registryDependencies = [graph.items[1].id];
  graph.items[1].registryDependencies = [graph.items[2].id];
  assert.deepEqual(
    resolveComponentTree(graph, graph.items[0].id).map((item) => item.id),
    [graph.items[2].id, graph.items[1].id, graph.items[0].id],
  );
  graph.items[2].registryDependencies = [graph.items[0].id];
  assert.throws(() => resolveComponentTree(graph, graph.items[0].id), /dependency cycle/);

  const source = await client.readSource(registry.items[0].files[0].path);
  assert.match(source, /export function AnimatedButton/);
  await assert.rejects(async () => client.readSource("../README.md"), /Unsafe registry source path/);

  const project = await createTempProject(t);
  const listOutput: string[] = [];
  await runCli(["list", "--registry", repositoryRegistry], {
    cwd: project,
    isTTY: false,
    write: (message) => listOutput.push(message),
  });
  assert.match(listOutput.join("\n"), /glow-border-card\s+Glow Border Card/);
  const infoOutput: string[] = [];
  await runCli(["info", "animated-button", "--registry", repositoryRegistry], {
    cwd: project,
    isTTY: false,
    write: (message) => infoOutput.push(message),
  });
  assert.match(infoOutput.join("\n"), /Install: npx reigns-ui add animated-button/);
  assert.match(infoOutput.join("\n"), /Dependency command: npm install motion@14\.14\.0/);
  assert.match(infoOutput.join("\n"), /Documentation route: \/components\/animated-button/);

  const invalidRoot = await createTempProject(t);
  await mkdir(join(invalidRoot, "registry"));
  await writeFile(join(invalidRoot, "registry", "registry.json"), JSON.stringify({ items: [] }));
  const invalidClient = new StaticRegistryClient(pathToFileURL(`${invalidRoot}${sep}`).href);
  await assert.rejects(invalidClient.load(), /Registry metadata is invalid/);
});

test("Command Palette registry examples reject duplicate command IDs", async () => {
  const registry = registrySchema.parse(JSON.parse(
    await readFile(join(repositoryRoot, "registry", "registry.json"), "utf8"),
  ));
  const commandPalette = registry.items.find((item) => item.id === "command-palette");
  assert.ok(commandPalette);
  const exampleItems = commandPalette.usage.exampleProps?.items;
  assert.ok(Array.isArray(exampleItems));
  const firstItem = exampleItems[0] as Record<string, unknown>;
  const secondItem = exampleItems[1] as Record<string, unknown>;
  secondItem.id = firstItem.id;

  assert.equal(registrySchema.safeParse(registry).success, false);
});

test("remote registry requests are rooted and network failures are surfaced", async () => {
  let requestedUrl = "";
  const fetcher: typeof fetch = async (input) => {
    requestedUrl = String(input);
    return new Response("not found", { status: 404 });
  };
  const client = new StaticRegistryClient("https://registry.example/reigns", fetcher);
  await assert.rejects(client.load(), /HTTP 404/);
  assert.equal(requestedUrl, "https://registry.example/reigns/registry/registry.json");
  assert.throws(() => new StaticRegistryClient("http://registry.example/reigns"), /HTTPS/);
});

test("the pinned legacy registry snapshot receives its known exact dependency versions", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({ dependencies: { react: "19.3.0" } }));
  const currentRegistry = await new StaticRegistryClient(repositoryRegistry).load();
  const legacyRegistry = {
    ...currentRegistry,
    items: currentRegistry.items.map(({ dependencyVersions, ...item }) => {
      assert.ok(dependencyVersions);
      return item;
    }),
  };
  const registryBase = new URL(`${DEFAULT_REGISTRY_URL}/`);
  const output: string[] = [];
  const installedDependencies: string[] = [];
  const fetcher: typeof fetch = async (input) => {
    const url = new URL(String(input));
    const relativePath = decodeURIComponent(url.pathname.slice(registryBase.pathname.length));
    const contents = relativePath === "registry/registry.json"
      ? JSON.stringify(legacyRegistry)
      : await readFile(resolve(repositoryRoot, ...relativePath.split("/")), "utf8");
    return new Response(contents, { status: 200 });
  };

  await runCli(["add", "animated-button", "--yes"], {
    cwd: project,
    isTTY: false,
    fetcher,
    write: (message) => output.push(message),
    dependencyInstaller: (_manager, dependencies) => installedDependencies.push(...dependencies),
  });

  assert.deepEqual(installedDependencies, ["motion@14.14.0"]);
  assert.match(output.join("\n"), /motion@14\.14\.0/);
  assert.match(output.join("\n"), /Installation complete/);
});

test("remote source downloads stop at the streaming size limit", async () => {
  let cancelled = false;
  const fetcher: typeof fetch = async () => new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(2 * 1024 * 1024 + 1));
    },
    cancel() {
      cancelled = true;
    },
  }));
  const client = new StaticRegistryClient("https://registry.example/reigns", fetcher);
  await assert.rejects(client.readSource("src/component.tsx"), /larger than 2 MiB/);
  assert.equal(cancelled, true);
});

test("dependency detection and package manager commands are explicit", async (t) => {
  const project = await createTempProject(t);
  await mkdir(join(project, "node_modules", "motion"), { recursive: true });
  assert.deepEqual(
    getMissingDependencies(["motion", "lucide-react"], { dependencies: { motion: "^14.0.0" } }, project),
    ["lucide-react"],
  );
  const pinnedMotion = ["motion@14.14.0"];
  assert.deepEqual(getMissingDependencies(["motion"], {}, project), ["motion"], "hoisted packages must be declared directly");
  assert.deepEqual(getPackageInstallArguments("npm", pinnedMotion), ["install", "--ignore-scripts", "--save-exact", ...pinnedMotion]);
  assert.deepEqual(getPackageInstallArguments("pnpm", pinnedMotion), ["add", "--ignore-scripts", "--save-exact", ...pinnedMotion]);
  assert.deepEqual(getPackageInstallArguments("yarn", pinnedMotion), ["add", "--ignore-scripts", "--exact", ...pinnedMotion]);
  assert.deepEqual(getPackageInstallArguments("bun", pinnedMotion), ["add", "--ignore-scripts", "--exact", ...pinnedMotion]);
  assert.deepEqual(
    getPackageInstallArguments("yarn", pinnedMotion, 4),
    ["add", "--exact", "--mode=skip-build", ...pinnedMotion],
  );
  assert.deepEqual(getPackageInstallInvocation("yarn", pinnedMotion, 4), {
    args: ["add", "--exact", "--mode=skip-build", ...pinnedMotion],
    env: { YARN_ENABLE_SCRIPTS: "false" },
  });
  assert.throws(() => getPackageInstallArguments("npm", ["motion"]), /unpinned or invalid/);
  assert.throws(() => getPackageInstallArguments("npm", ["bad;command@1.2.3"]), /unpinned or invalid package spec/);
});

test("destination paths reject traversal and identify existing files safely", async (t) => {
  const project = await createTempProject(t);
  assert.throws(() => validateRelativePath("../outside.tsx"), /Unsafe path/);
  assert.throws(() => mapTargetPath("components/ui/../../outside.tsx", "src/components/ui"), /Unsafe registry target/);
  assert.equal(
    mapTargetPath("components/ui/example.tsx", "src/components/ui"),
    "src/components/ui/example.tsx",
  );
  await mkdir(join(project, "src", "components", "ui"), { recursive: true });
  await writeFile(join(project, "src", "components", "ui", "example.tsx"), "existing");
  assert.equal((await inspectDestination(project, "src/components/ui/example.tsx")).exists, true);
});

test("conflict handling skips, overwrites, and avoids partial writes", async (t) => {
  const project = await createTempProject(t);
  const existingPath = join(project, "components", "ui", "existing.tsx");
  await mkdir(dirname(existingPath), { recursive: true });
  await writeFile(existingPath, "old content");

  const files: PreparedFile[] = [
    { sourcePath: "one.tsx", targetPath: "components/ui/new.tsx", contents: "new file" },
    { sourcePath: "two.tsx", targetPath: "components/ui/existing.tsx", contents: "replacement" },
  ];
  const plan = await planFiles(project, files);
  await assert.rejects(installFiles(project, plan), /explicit overwrite or skip/);
  await assert.rejects(access(join(project, "components", "ui", "new.tsx")));

  const skipped = await installFiles(project, plan, "skip");
  assert.deepEqual(skipped.written, ["components/ui/new.tsx"]);
  assert.deepEqual(skipped.skipped, ["components/ui/existing.tsx"]);
  assert.equal(await readFile(existingPath, "utf8"), "old content");

  const overwritePlan = await planFiles(project, [
    { sourcePath: "two.tsx", targetPath: "components/ui/existing.tsx", contents: "replacement" },
  ]);
  const overwritten = await installFiles(project, overwritePlan, "overwrite");
  assert.deepEqual(overwritten.written, ["components/ui/existing.tsx"]);
  assert.equal(await readFile(existingPath, "utf8"), "replacement");
  const leftovers = (await import("node:fs/promises"))
    .readdir(project)
    .then((entries) => entries.filter((entry) => entry.startsWith(".reigns-stage-")));
  assert.deepEqual(await leftovers, []);
});

test("JavaScript projects receive transpiled JSX with relative imports preserved", async () => {
  const files = [
    { path: "registry/widget.tsx", target: "components/ui/widget.tsx", type: "registry:component" as const },
    { path: "registry/label.tsx", target: "components/ui/label.tsx", type: "registry:component" as const },
  ];
  const sources: Record<string, string> = {
    "registry/widget.tsx": 'import { Label } from "./label"; export interface WidgetProps { text: string }; export function Widget({ text }: WidgetProps) { return <Label text={text} />; }',
    "registry/label.tsx": 'export function Label({ text }: { text: string }) { return <span>{text}</span>; }',
  };
  const prepared = await prepareFiles(files, "src/components/ui", false, async (file) => sources[file]);
  assert.deepEqual(prepared.map((file) => file.targetPath), [
    "src/components/ui/widget.jsx",
    "src/components/ui/label.jsx",
  ]);
  assert.match(prepared[0].contents, /from "\.\/label"/);
  assert.doesNotMatch(prepared[0].contents, /WidgetProps/);
  assert.match(prepared[0].contents, /react\/jsx-runtime/);
});

test("TypeScript projects keep source types and remap declared relative imports", async () => {
  const files = [
    { path: "registry/widget.tsx", target: "components/ui/widget.tsx", type: "registry:component" as const },
    { path: "registry/helpers/helper.tsx", target: "components/ui/nested/helper.tsx", type: "registry:component" as const },
  ];
  const sources: Record<string, string> = {
    "registry/widget.tsx": 'import { Helper } from "./helpers/helper";\nexport interface WidgetProps { text: string }\nexport function Widget({ text }: WidgetProps) { return <Helper text={text} />; }\n',
    "registry/helpers/helper.tsx": 'export function Helper({ text }: { text: string }) { return <span>{text}</span>; }\n',
  };
  const prepared = await prepareFiles(files, "src/components/ui", true, async (file) => sources[file]);
  assert.match(prepared[0].contents, /from "\.\/nested\/helper"/);
  assert.match(prepared[0].contents, /export interface WidgetProps/);
});

test("JavaScript registry sources remap relative imports and reject undeclared files", async () => {
  const files = [
    { path: "registry/widget.js", target: "components/ui/widget.js", type: "registry:component" as const },
    { path: "registry/shared/value.js", target: "components/ui/nested/value.js", type: "registry:component" as const },
  ];
  const sources: Record<string, string> = {
    "registry/widget.js": 'import { value } from "./shared/value"; export const Widget = () => value;\n',
    "registry/shared/value.js": "export const value = 'ready';\n",
  };
  const prepared = await prepareFiles(files, "src/components/ui", false, async (file) => sources[file]);
  assert.match(prepared[0].contents, /from "\.\/nested\/value"/);
  await assert.rejects(
    prepareFiles(
      [files[0]],
      "src/components/ui",
      false,
      async () => 'import { missing } from "./missing"; export const Widget = () => missing;',
    ),
    /not declared in the component's registry files/,
  );
});

test("CLI installs components into a temporary JavaScript React project", async (t) => {
  const project = await createTempProject(t);
  const registry = await new StaticRegistryClient(repositoryRegistry).load();
  assert.equal(registry.items.length, 71);
  const componentExports = registry.items.map(
    (item) => [item.id, item.usage.importName] as const,
  );
  await writeFile(join(project, "package.json"), JSON.stringify({
    name: "fixture-app",
    dependencies: { react: "^19.0.0", vite: "^7.0.0", motion: "14.14.0" },
  }));
  await mkdir(join(project, "src"), { recursive: true });
  await mkdir(join(project, "node_modules", "motion"), { recursive: true });
  await writeFile(join(project, "vite.config.ts"), "export default {};");

  const output: string[] = [];
  const installedDependencies: string[] = [];
  const sharedDependencyComponents = new Set(
    registry.items.filter((item) => item.registryDependencies.length > 0).map((item) => item.id),
  );
  for (const [id] of componentExports) {
    await runCli(
      [
        "add",
        id,
        "--yes",
        ...(sharedDependencyComponents.has(id) ? ["--skip-conflicts"] : []),
        "--registry",
        repositoryRegistry,
        "--trust-registry",
      ],
      {
        cwd: project,
        isTTY: false,
        write: (message) => output.push(message),
        dependencyInstaller: (_manager, dependencies) => installedDependencies.push(...dependencies),
      },
    );
  }

  for (const [id, exportName] of componentExports) {
    const item = registry.items.find((candidate) => candidate.id === id);
    assert.ok(item, `Expected registry entry for ${id}`);
    for (const [index, file] of item.files.entries()) {
      const target = basename(file.target).replace(/\.tsx?$/, ".jsx");
      const installedSource = await readFile(join(project, "src", "components", "ui", target), "utf8");
      assert.doesNotMatch(
        installedSource,
        /\bexport\s+(?:interface|type)\s|\b(?:AnimatedInputProps|AnimatedSelectProps|AnimatedSelectOption|ComboboxProps|MultiSelectProps|OtpInputProps|OtpPattern|PasswordInputProps)\b|@\/components\/|@\/lib\//,
        `${id} should be transpiled and alias-free`,
      );
      if (index === 0) {
        assert.match(
          installedSource,
          new RegExp(`export (?:function|const) ${exportName}`),
          `${id} should install as JavaScript JSX`,
        );
      }
    }
  }
  assert.match(
    await readFile(join(project, "src", "components", "ui", "combobox.jsx"), "utf8"),
    /from "\.\/animated-select"/,
  );
  assert.match(
    await readFile(join(project, "src", "components", "ui", "multi-select.jsx"), "utf8"),
    /from "\.\/animated-select"/,
  );
  assert.match(
    await readFile(join(project, "src", "components", "ui", "password-input.jsx"), "utf8"),
    /from "\.\/animated-input"/,
  );
  assert.deepEqual(installedDependencies, []);
  assert.match(output.join("\n"), /React with Vite/);
  assert.match(output.join("\n"), /Tailwind CSS utility classes/);
  assert.match(output.join("\n"), /Installation complete/);
});

test("CLI installs each new catalog component into a temporary TypeScript React project", async (t) => {
  const project = await mkdtemp(join(repositoryRoot, ".reigns-typecheck-"));
  t.after(() => rm(project, { recursive: true, force: true }));
  const registry = await new StaticRegistryClient(repositoryRegistry).load();
  const ids = registry.items.map((item) => item.id);
  assert.equal(ids.length, 71);
  await writeFile(join(project, "package.json"), JSON.stringify({
    name: "fixture-app",
    dependencies: { react: "^19.0.0", vite: "^7.0.0" },
  }));
  await mkdir(join(project, "src"), { recursive: true });
  await writeFile(join(project, "vite.config.ts"), "export default {};");
  await writeFile(join(project, "tsconfig.json"), JSON.stringify({
    compilerOptions: { jsx: "react-jsx" },
  }));

  const componentsDirectory = (await detectProject(project)).componentsDirectory;
  const installedDependencies: string[] = [];
  const expectedDependencies: string[] = [];
  const sharedDependencyComponents = new Set(["combobox", "multi-select", "password-input"]);
  for (const id of ids) {
    const item = registry.items.find((candidate) => candidate.id === id);
    assert.ok(item, `Expected registry entry for ${id}`);
    const dependencyVersions = new Map<string, string>();
    for (const resolved of resolveComponentTree(registry, id)) {
      for (const [dependency, version] of Object.entries(resolved.dependencyVersions)) {
        dependencyVersions.set(dependency, version);
      }
    }
    expectedDependencies.push(...Array.from(dependencyVersions, ([dependency, version]) => `${dependency}@${version}`));
    await runCli(
      [
        "add",
        id,
        "--yes",
        ...(sharedDependencyComponents.has(id) ? ["--skip-conflicts"] : []),
        "--registry",
        repositoryRegistry,
        "--trust-registry",
      ],
      {
        cwd: project,
        isTTY: false,
        write: () => undefined,
        dependencyInstaller: (_manager, dependencies) => installedDependencies.push(...dependencies),
      },
    );

    for (const file of item.files) {
      const installedPath = join(project, componentsDirectory, basename(file.target));
      const installedSource = await readFile(installedPath, "utf8");
      assert.match(installedSource, /export (?:function|interface) /, `${id} source should be copied`);
      assert.doesNotMatch(installedSource, /@\/components\/|@\/lib\//, `${id} should not depend on site aliases`);
    }
  }
  assert.deepEqual(installedDependencies, expectedDependencies);

  const usageDirectory = join(project, "src");
  const usageFile = join(usageDirectory, "registry-usage.tsx");
  const usageExamples = registry.items.map((item) => {
    const target = join(project, componentsDirectory, basename(item.files[0].target).replace(/\.tsx?$/, ""));
    const localImport = `./${relative(usageDirectory, target).split(sep).join("/")}`;
    const usage = createUsageCode(item, getDefaultPlaygroundValues(item));
    return usage.replace(
      `from "${item.usage.importPath}";`,
      `from "${localImport}";`,
    );
  });
  await writeFile(usageFile, usageExamples.join("\n\n"), "utf8");

  const newComponentFiles = [...new Set(
    registry.items.flatMap((item) => item.files.map((file) => basename(file.target))),
  )].map((target) => join(project, componentsDirectory, target));
  execFileSync(process.execPath, [
    resolve(repositoryRoot, "node_modules", "typescript", "bin", "tsc"),
    "--noEmit",
    "--strict",
    "--skipLibCheck",
    "--target",
    "es2020",
    "--jsx",
    "react-jsx",
    "--module",
    "esnext",
    "--moduleResolution",
    "bundler",
    ...newComponentFiles,
    usageFile,
  ], { cwd: project, stdio: "inherit" });
});

test("CLI conflict options never overwrite silently and can safely skip existing files", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({ dependencies: { react: "^19.0.0" } }));
  await mkdir(join(project, "src", "components", "ui"), { recursive: true });
  await writeFile(join(project, "tsconfig.json"), JSON.stringify({ compilerOptions: { jsx: "react-jsx" } }));
  const destination = join(project, "src", "components", "ui", "animated-button.tsx");
  await writeFile(destination, "custom source");
  const output: string[] = [];
  let dependencyInstallCalls = 0;

  await assert.rejects(
    runCli(["add", "animated-button", "--yes", "--registry", repositoryRegistry, "--trust-registry"], {
      cwd: project,
      isTTY: false,
      write: () => undefined,
      dependencyInstaller: () => { dependencyInstallCalls += 1; },
    }),
    /Found 1 existing file/,
  );
  assert.equal(await readFile(destination, "utf8"), "custom source");
  assert.equal(dependencyInstallCalls, 0);

  await runCli(["add", "animated-button", "--yes", "--skip-conflicts", "--registry", repositoryRegistry, "--trust-registry"], {
    cwd: project,
    isTTY: false,
    write: (message) => output.push(message),
    dependencyInstaller: () => { dependencyInstallCalls += 1; },
  });
  assert.equal(await readFile(destination, "utf8"), "custom source");
  assert.equal(dependencyInstallCalls, 0);
  assert.match(output.join("\n"), /every destination was skipped/);
});

test("dependency installation failure leaves component files untouched", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({ dependencies: { react: "^19.0.0" } }));
  await mkdir(join(project, "src"), { recursive: true });

  await assert.rejects(
    runCli(["add", "animated-button", "--yes", "--registry", repositoryRegistry, "--trust-registry"], {
      cwd: project,
      isTTY: false,
      write: () => undefined,
      dependencyInstaller: () => { throw new Error("simulated dependency failure"); },
    }),
    /simulated dependency failure/,
  );
  await assert.rejects(access(join(project, "src", "components", "ui", "animated-button.jsx")));
});

test("custom registries require explicit trust before component installation", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({ dependencies: { react: "^19.0.0" } }));
  await mkdir(join(project, "src"), { recursive: true });

  await assert.rejects(
    runCli(["add", "animated-button", "--yes", "--registry", repositoryRegistry], {
      cwd: project,
      isTTY: false,
      write: () => undefined,
    }),
    /pass --trust-registry/,
  );
  await assert.rejects(access(join(project, "src", "components", "ui", "animated-button.jsx")));
});

test("CLI init writes validated project configuration without overwriting", async (t) => {
  const project = await createTempProject(t);
  await writeFile(join(project, "package.json"), JSON.stringify({ dependencies: { react: "^19.0.0" } }));
  await mkdir(join(project, "src"), { recursive: true });
  const output: string[] = [];

  await runCli(["init", "--yes"], { cwd: project, isTTY: false, write: (message) => output.push(message) });
  const config = JSON.parse(await readFile(join(project, "reigns.json"), "utf8"));
  assert.equal(config.componentsDirectory, "src/components/ui");
  assert.equal(config.packageManager, "npm");
  assert.equal(config.typescript, false);
  await assert.rejects(
    runCli(["init", "--yes"], { cwd: project, isTTY: false, write: () => undefined }),
    /already exists/,
  );
  assert.match(output.join("\n"), /Created .*reigns\.json/);
});

async function createTempProject(t: { after: (callback: () => Promise<void>) => void }): Promise<string> {
  const project = await mkdtemp(join(tmpdir(), "reigns-cli-test-"));
  t.after(() => rm(project, { recursive: true, force: true }));
  return project;
}
