import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["a11y/**/*.test.ts"],
    setupFiles: ["a11y/setup.ts", "a11y/browser.ts"],
    environment: "node",
    maxWorkers: process.env.CI === "true" ? 2 : 1,
    retry: 0,
    testTimeout: 180_000,
    hookTimeout: 120_000,
    // Every scenario runs in both themes.
    projects: [
      { extends: true, test: { name: "light", provide: { theme: "light" } } },
      { extends: true, test: { name: "dark", provide: { theme: "dark" } } },
    ],
  },
});
