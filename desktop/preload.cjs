const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("churchDesktop", {
  toggleFullscreen: () => ipcRenderer.invoke("noel:toggle-fullscreen"),
});
