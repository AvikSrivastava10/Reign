import path from "node:path";
import ts from "typescript";
import { mapTargetPath, updateTargetExtension } from "./paths.js";
import type { RegistryFile } from "./types.js";

export interface PreparedFile {
  sourcePath: string;
  targetPath: string;
  contents: string;
}

export async function prepareFiles(
  files: RegistryFile[],
  componentsDirectory: string,
  useTypeScript: boolean,
  readSource: (path: string) => Promise<string>,
): Promise<PreparedFile[]> {
  const plans = files.map((file) => {
    return {
      sourcePath: file.path,
      targetPath: path.posix.normalize(updateTargetExtension(
        mapTargetPath(file.target, componentsDirectory),
        useTypeScript,
      )),
    };
  });
  const sourceToTarget = new Map(plans.map((plan) => [plan.sourcePath, plan.targetPath]));
  const sources = await Promise.all(plans.map(async (plan) => ({
    ...plan,
    contents: await readSource(plan.sourcePath),
  })));

  return sources.map((file) => {
    if (!isTypeScriptFile(file.sourcePath)) {
      return {
        sourcePath: file.sourcePath,
        targetPath: file.targetPath,
        contents: isJavaScriptFile(file.sourcePath)
          ? rewriteSourceImports(file.contents, file.sourcePath, file.targetPath, sourceToTarget)
          : file.contents,
      };
    }
    if (useTypeScript) {
      return {
        sourcePath: file.sourcePath,
        targetPath: file.targetPath,
        contents: rewriteSourceImports(file.contents, file.sourcePath, file.targetPath, sourceToTarget),
      };
    }

    const result = ts.transpileModule(file.contents, {
      fileName: file.sourcePath,
      reportDiagnostics: true,
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2020,
      },
      transformers: {
        before: [createRelativeImportTransformer(file.sourcePath, file.targetPath, sourceToTarget)],
      },
    });
    const errors = (result.diagnostics ?? []).filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error);
    if (errors.length > 0) {
      const message = errors.map((diagnostic) => (
        ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")
      )).join("\n");
      throw new Error(`Could not convert "${file.sourcePath}" to JavaScript:\n${message}`);
    }

    return {
      sourcePath: file.sourcePath,
      targetPath: file.targetPath,
      contents: result.outputText,
    };
  });
}

function createRelativeImportTransformer(
  sourcePath: string,
  targetPath: string,
  sourceToTarget: Map<string, string>,
): ts.TransformerFactory<ts.SourceFile> {
  return (context) => {
    const visit = (node: ts.Node): ts.Node => {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const moduleSpecifier = rewriteRelativeImport(sourcePath, targetPath, node.moduleSpecifier.text, sourceToTarget);
        return moduleSpecifier === node.moduleSpecifier.text
          ? node
          : ts.factory.updateImportDeclaration(
              node,
              node.modifiers,
              node.importClause,
              ts.factory.createStringLiteral(moduleSpecifier),
              node.attributes,
            );
      }
      if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
        const moduleSpecifier = rewriteRelativeImport(sourcePath, targetPath, node.moduleSpecifier.text, sourceToTarget);
        return moduleSpecifier === node.moduleSpecifier.text
          ? node
          : ts.factory.updateExportDeclaration(
              node,
              node.modifiers,
              node.isTypeOnly,
              node.exportClause,
              ts.factory.createStringLiteral(moduleSpecifier),
              node.attributes,
            );
      }
      if (
        ts.isCallExpression(node)
        && node.expression.kind === ts.SyntaxKind.ImportKeyword
        && node.arguments[0]
        && ts.isStringLiteral(node.arguments[0])
      ) {
        const moduleSpecifier = rewriteRelativeImport(sourcePath, targetPath, node.arguments[0].text, sourceToTarget);
        if (moduleSpecifier !== node.arguments[0].text) {
          return ts.factory.updateCallExpression(
            node,
            node.expression,
            node.typeArguments,
            [ts.factory.createStringLiteral(moduleSpecifier), ...node.arguments.slice(1)],
          );
        }
      }
      return ts.visitEachChild(node, visit, context);
    };
    return (sourceFile) => ts.visitNode(sourceFile, visit) as ts.SourceFile;
  };
}

function rewriteRelativeImport(
  sourcePath: string,
  targetPath: string,
  specifier: string,
  sourceToTarget: Map<string, string>,
): string {
  if (!specifier.startsWith(".")) return specifier;
  const resolvedSource = path.posix.normalize(path.posix.join(path.posix.dirname(sourcePath), specifier));
  const sourceCandidate = findSourceFile(resolvedSource, sourceToTarget);
  if (!sourceCandidate) {
    throw new Error(`Relative import "${specifier}" in "${sourcePath}" is not declared in the component's registry files.`);
  }

  const outputTarget = sourceToTarget.get(sourceCandidate);
  if (!outputTarget) {
    throw new Error(`Could not resolve installed path for relative import "${specifier}" in "${sourcePath}".`);
  }
  let outputSpecifier = path.posix.relative(path.posix.dirname(targetPath), outputTarget);
  if (!outputSpecifier.startsWith(".")) outputSpecifier = `./${outputSpecifier}`;
  if (path.posix.extname(specifier) === "") {
    outputSpecifier = outputSpecifier.replace(/\.(?:mjs|cjs|jsx?|tsx?)$/, "");
  }
  return outputSpecifier;
}

function rewriteSourceImports(
  source: string,
  sourcePath: string,
  targetPath: string,
  sourceToTarget: Map<string, string>,
): string {
  const sourceFile = ts.createSourceFile(
    sourcePath,
    source,
    ts.ScriptTarget.Latest,
    true,
    getScriptKind(sourcePath),
  );
  const replacements: Array<{ start: number; end: number; value: string }> = [];

  function collect(node: ts.Node): void {
    let moduleSpecifier: ts.StringLiteral | undefined;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) moduleSpecifier = node.moduleSpecifier;
    } else if (
      ts.isCallExpression(node)
      && node.expression.kind === ts.SyntaxKind.ImportKeyword
      && node.arguments[0]
      && ts.isStringLiteral(node.arguments[0])
    ) {
      moduleSpecifier = node.arguments[0];
    }
    if (moduleSpecifier?.text.startsWith(".")) {
      const rewritten = rewriteRelativeImport(sourcePath, targetPath, moduleSpecifier.text, sourceToTarget);
      if (rewritten !== moduleSpecifier.text) {
        const start = moduleSpecifier.getStart(sourceFile);
        const quote = source[start];
        const escaped = rewritten.replace(/\\/g, "\\\\").replace(new RegExp(quote, "g"), `\\${quote}`);
        replacements.push({ start, end: moduleSpecifier.getEnd(), value: `${quote}${escaped}${quote}` });
      }
    }
    ts.forEachChild(node, collect);
  }

  collect(sourceFile);
  return replacements
    .sort((left, right) => right.start - left.start)
    .reduce((contents, replacement) => (
      `${contents.slice(0, replacement.start)}${replacement.value}${contents.slice(replacement.end)}`
    ), source);
}

function findSourceFile(
  basePath: string,
  sourceToTarget: Map<string, string>,
): string | undefined {
  const candidates = [
    basePath,
    ...[".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs"].map((extension) => `${basePath}${extension}`),
    ...["index.tsx", "index.ts", "index.jsx", "index.js", "index.mjs", "index.cjs"]
      .map((file) => `${basePath}/${file}`),
  ];
  return candidates.find((candidate) => sourceToTarget.has(candidate));
}

function isTypeScriptFile(pathName: string): boolean {
  return pathName.endsWith(".tsx") || pathName.endsWith(".ts");
}

function isJavaScriptFile(pathName: string): boolean {
  return [".jsx", ".js", ".mjs", ".cjs"].some((extension) => pathName.endsWith(extension));
}

function getScriptKind(pathName: string): ts.ScriptKind {
  const extension = path.posix.extname(pathName).toLowerCase();
  if (extension === ".tsx") return ts.ScriptKind.TSX;
  if (extension === ".jsx") return ts.ScriptKind.JSX;
  if ([".js", ".mjs", ".cjs"].includes(extension)) return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
}

