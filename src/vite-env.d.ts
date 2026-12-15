/// <reference types="vite/client" />

interface Window {
  churchDesktop?: { toggleFullscreen: () => Promise<void> };
}
