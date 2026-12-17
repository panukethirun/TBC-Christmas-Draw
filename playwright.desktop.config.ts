import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e-desktop",
  outputDir: "test-results-desktop",
  workers: 1,
  fullyParallel: false,
  timeout: 45000,
  // A draw show runs up to ~5 s (draw 2 s, zoom 1.4 s, card colour up to 1.3 s), so
  // checks for the result card's colour need more than the default 5 s.
  expect: { timeout: 8000 },
  use: { trace: "retain-on-failure" },
});
