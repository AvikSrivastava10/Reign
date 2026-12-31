import { createRequire } from "node:module";

// Node verifies component behavior; the Next production build verifies stylesheet imports.
createRequire(import.meta.url).extensions[".css"] = () => {};
