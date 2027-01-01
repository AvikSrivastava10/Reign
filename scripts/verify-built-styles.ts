import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const buildDirectory = join(process.cwd(), ".next");
const pagePath = join(buildDirectory, "server", "app", "components", "progress-loader.html");
const page = existsSync(pagePath) ? readFileSync(pagePath, "utf8") : undefined;
const staticDirectories = [
  join(buildDirectory, "static"),
  join(process.cwd(), ".vercel", "output", "static", "_next", "static"),
];
const stylesheets = page
  ? [...page.matchAll(/<link\b[^>]*href="(\/_next\/static\/[^"?]+\.css)"[^>]*>/g)]
    .map((match) => readFileSync(join(buildDirectory, match[1].replace("/_next/", "")), "utf8"))
  : staticDirectories.filter(existsSync).flatMap((directory) =>
    readdirSync(directory, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".css"))
      .map((file) => readFileSync(join(directory, file), "utf8")),
  );

const siteStyles = stylesheets.find((css) => css.includes(".component-workspace{"));

if (
  (page !== undefined && !page.includes("reign-capacity")) ||
  !stylesheets.some((css) => css.includes(".reign-capacity{")) ||
  !siteStyles ||
  !siteStyles.includes(".component-library-sidebar{") ||
  !siteStyles.includes(".component-mobile-menu>summary{") ||
  !/--page:\s*#(?:000000|000)(?=[;}])/.test(siteStyles)
) {
  throw new Error("Built site CSS is missing the workspace layout or pitch-black theme. Deployment stopped.");
}

console.log("Built site CSS: workspace layout, sidebar, mobile menu, and pitch-black theme verified.");
