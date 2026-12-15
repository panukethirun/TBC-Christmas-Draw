import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e-desktop",
  outputDir: "test-results-desktop",
  workers: 1,
  fullyParallel: false,
  timeout: 45000,
  use: { trace: "retain-on-failure" },
});
