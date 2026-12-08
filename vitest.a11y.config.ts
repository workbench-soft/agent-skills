import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["a11y/**/*.test.ts"],
    setupFiles: ["a11y/setup.ts"],
    environment: "node",
    maxWorkers: process.env.CI === "true" ? 2 : 1,
    retry: 0,
    testTimeout: 180_000,
    hookTimeout: 30_000,
  },
});
