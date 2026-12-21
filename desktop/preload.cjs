const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("churchDesktop", {
  toggleFullscreen: () => ipcRenderer.invoke("noel:toggle-fullscreen"),
  isFullscreen: () => ipcRenderer.invoke("noel:is-fullscreen"),
  onFullscreenChange: (callback) => {
    const listener = (_event, fullscreen) => callback(Boolean(fullscreen));
    ipcRenderer.on("noel:fullscreen-changed", listener);
    return () =>
      ipcRenderer.removeListener("noel:fullscreen-changed", listener);
  },
});
