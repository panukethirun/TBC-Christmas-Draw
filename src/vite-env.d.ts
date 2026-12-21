/// <reference types="vite/client" />

interface Window {
  churchDesktop?: {
    toggleFullscreen: () => Promise<void>;
    isFullscreen?: () => Promise<boolean>;
    onFullscreenChange?: (
      callback: (fullscreen: boolean) => void,
    ) => () => void;
  };
}
