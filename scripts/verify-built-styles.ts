import { readFileSync } from "node:fs";
import { join } from "node:path";

const buildDirectory = join(process.cwd(), ".next");
const page = readFileSync(join(buildDirectory, "server", "app", "components", "progress-loader.html"), "utf8");
const stylesheets = [...page.matchAll(/<link\b[^>]*href="(\/_next\/static\/[^"?]+\.css)"[^>]*>/g)]
  .map((match) => readFileSync(join(buildDirectory, match[1].replace("/_next/", "")), "utf8"));

const siteStyles = stylesheets.find((css) => css.includes(".component-workspace{"));

if (
  !page.includes("reign-capacity") ||
  !stylesheets.some((css) => css.includes(".reign-capacity{")) ||
  !siteStyles ||
  !siteStyles.includes(".component-library-sidebar{") ||
  !siteStyles.includes(".component-mobile-menu>summary{") ||
  !/--page:\s*#(?:000000|000)(?=[;}])/.test(siteStyles)
) {
  throw new Error("Built site CSS is missing the workspace layout or pitch-black theme. Deployment stopped.");
}

console.log("Built site CSS: workspace layout, sidebar, mobile menu, and pitch-black theme verified.");
