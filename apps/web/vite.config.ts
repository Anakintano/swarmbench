import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

function resolveBasePath(mode: string): string {
  const proc = (
    globalThis as {
      process?: {
        cwd?: () => string;
        env?: Record<string, string | undefined>;
      };
    }
  ).process;
  const cwd = proc?.cwd ? proc.cwd() : ".";
  const env = loadEnv(mode, cwd, "VITE_");
  const raw = proc?.env?.VITE_BASE_PATH || env.VITE_BASE_PATH || "/";
  if (raw === "./") return "./";
  const withLeading = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export default defineConfig(({ mode }) => ({
  base: resolveBasePath(mode),
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
  },
}));
