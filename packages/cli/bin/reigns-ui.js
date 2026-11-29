#!/usr/bin/env node

import("../dist/packages/cli/src/cli.js").then(({ main }) => main()).catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Reigns CLI: ${message}`);
  process.exitCode = 1;
});
