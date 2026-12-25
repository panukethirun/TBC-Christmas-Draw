import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    ...(mode === "desktop"
      ? []
      : [
          VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["favicon.svg"],
            manifest: {
              name: "แฮปปี้คริสต์มาส — Church Christmas Draw",
              short_name: "Noël",
              description: "แอปจับรางวัลในงานแฮปปี้คริสต์มาส",
              theme_color: "#153e35",
              background_color: "#f7f8f4",
              display: "standalone",
              start_url: "/",
              icons: [
                {
                  src: "/favicon.svg",
                  sizes: "any",
                  type: "image/svg+xml",
                  purpose: "any",
                },
              ],
            },
            workbox: {
              globPatterns: ["**/*.{js,css,html,svg,png,jpg,webp,bin,woff,woff2,mp3,m4a,pptx}"],
              maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
              navigateFallback: "/index.html",
              cleanupOutdatedCaches: true,
            },
          }),
        ]),
  ],
  build: { outDir: mode === "desktop" ? "dist-desktop" : "dist" },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
}));
