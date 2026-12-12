import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // « server-only » refuse d'être importé hors de Next.js : neutralisé pour les tests
      "server-only": path.resolve(import.meta.dirname, "tests/unit/stubs/server-only.ts"),
    },
  },
  test: { include: ["tests/unit/**/*.test.{ts,tsx}"] },
});
