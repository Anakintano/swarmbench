import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@swarmbench\/core\/node$/,
        replacement: path.join(rootDir, "packages/core/src/node.ts"),
      },
      {
        find: /^@swarmbench\/core$/,
        replacement: path.join(rootDir, "packages/core/src/index.ts"),
      },
    ],
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    globals: false,
  },
});
