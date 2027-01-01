import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { verifyBuiltStyles } from "../scripts/verify-built-styles";
const site = ":root{--page:#000}.component-workspace{display:grid}.component-library-sidebar{position:sticky}.component-mobile-menu>summary{display:none}";
function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "reign-build-styles-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
function put(root: string, path: string, css: string) {
  const directory = join(root, path); mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, "site.css"), css);
}
test("validates Next output without a progress-loader HTML file", t => {
  const root = fixture(t); put(root, ".next/static/chunks", site);
  put(root, ".next/static/css", ".reign-capacity{display:block}");
  assert.equal(verifyBuiltStyles(root), 2);
});
test("validates relocated Vercel output without a Next server directory", t => {
  const root = fixture(t); put(root, ".vercel/output/static/_next/static/chunks", site + ".reign-capacity{display:block}");
  assert.equal(verifyBuiltStyles(root), 1);
});
test("missing output fails clearly instead of ENOENT", t => {
  assert.throws(() => verifyBuiltStyles(fixture(t)), /No emitted CSS/);
});
test("missing component styles and wrong themes still fail deployment", t => {
  const root = fixture(t); put(root, ".next/static/chunks", site);
  assert.throws(() => verifyBuiltStyles(root), /missing the workspace layout/);
  put(root, ".next/static/chunks", site.replace("--page:#000", "--page:#fff") + ".reign-capacity{display:block}");
  assert.throws(() => verifyBuiltStyles(root), /missing the workspace layout/);
});
