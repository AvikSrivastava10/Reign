import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function verifyBuiltStyles(projectRoot = process.cwd()) {
  const buildDirectory = join(projectRoot, ".next");
  const staticDirectories = [
    join(buildDirectory, "static"),
    join(projectRoot, ".vercel", "output", "static", "_next", "static"),
  ];
  // Vercel may relocate HTML files; verify emitted CSS independently of page paths.
  const stylesheets = staticDirectories.filter(existsSync).flatMap((directory) =>
    readdirSync(directory, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".css"))
      .map((file) => readFileSync(join(directory, file), "utf8")),
  );
  if (!stylesheets.length) throw new Error("No emitted CSS found in Next.js or Vercel output. Deployment stopped.");

  const siteStyles = stylesheets.find((css) => css.includes(".component-workspace{"));

  if (
    !stylesheets.some((css) => css.includes(".reign-capacity{")) ||
    !siteStyles ||
    !siteStyles.includes(".component-library-sidebar{") ||
    !siteStyles.includes(".component-mobile-menu>summary{") ||
    !/--page:\s*#(?:000000|000)(?=[;}])/.test(siteStyles)
  ) {
    throw new Error("Built site CSS is missing the workspace layout or pitch-black theme. Deployment stopped.");
  }

  return stylesheets.length;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const count = verifyBuiltStyles();
  console.log(`Built site CSS: workspace layout, sidebar, mobile menu, and pitch-black theme verified across ${count} stylesheets.`);
}
