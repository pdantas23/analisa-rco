import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // Em teste, "server-only" vira módulo vazio.
      "server-only": path.resolve(import.meta.dirname, "test/server-only.ts"),
    },
  },
  test: { environment: "node", include: ["test/**/*.test.ts"], passWithNoTests: true },
});
