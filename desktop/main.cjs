const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  net,
  protocol,
  screen,
  session,
} = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
const { resolveAsset, isAppURL } = require("./assets.cjs");

const APP_URL = "app://noel";
const APP_TITLE = "แฮปปี้คริสต์มาส";
const bundleRoot = path.join(__dirname, "..", "dist-desktop");
let adminWindow = null;
let presentationWindow = null;
const fullscreenOperations = new Map();

function toggleFullscreen(window, desired) {
  if (fullscreenOperations.has(window.id))
    return fullscreenOperations.get(window.id);
  const next = desired ?? !window.isFullScreen();
  if (next === window.isFullScreen()) return Promise.resolve();
  const operation = new Promise((resolve, reject) => {
    const event = next ? "enter-full-screen" : "leave-full-screen";
    const done = () => {
      clearTimeout(timer);
      window.removeListener(event, done);
      resolve();
    };
    const timer = setTimeout(() => {
      window.removeListener(event, done);
      reject(new Error("เปลี่ยนโหมดเต็มจอไม่สำเร็จ กรุณาลองอีกครั้ง"));
    }, 7000);
    window.once(event, done);
    window.setFullScreen(next);
  }).finally(() => fullscreenOperations.delete(window.id));
  fullscreenOperations.set(window.id, operation);
  return operation;
}

protocol.registerSchemesAsPrivileged([
  {
    scheme: "app",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);
app.setName("Happy Christmas");
app.setAppUserModelId("org.church.happychristmas");

// Used only by the automated desktop tests to keep their data out of the real app.
const testDataArg = process.argv.find((arg) =>
  arg.startsWith("--noel-test-data="),
);
if (!app.isPackaged && testDataArg) {
  app.setPath("userData", testDataArg.slice("--noel-test-data=".length));
} else {
  const dataDirectory = path.join(app.getPath("appData"), "Happy Christmas");
  fs.mkdirSync(dataDirectory, { recursive: true });
  app.setPath("userData", dataDirectory);
}

function showWindow(window) {
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
}

/** The Presentation fills the second screen by itself; one already full stays as it is. */
function fillProjector(window, projector) {
  if (window.isFullScreen()) return;
  if (screen.getDisplayMatching(window.getBounds()).id !== projector.id) {
    if (window.isMaximized()) window.unmaximize();
    window.setPosition(projector.workArea.x + 30, projector.workArea.y + 30);
  }
  void toggleFullscreen(window, true).catch(() => {});
}

function createWindow(presentation = false) {
  const displays = screen.getAllDisplays();
  const primary = screen.getPrimaryDisplay();
  const projector = displays.find((display) => display.id !== primary.id);
  const existing = presentation ? presentationWindow : adminWindow;
  if (existing && !existing.isDestroyed()) {
    showWindow(existing);
    if (presentation && projector) fillProjector(existing, projector);
    return existing;
  }
  const window = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: presentation ? 640 : 780,
    minHeight: 580,
    title: presentation
      ? `${APP_TITLE} — Presentation`
      : `${APP_TITLE} — Admin`,
    backgroundColor: presentation ? "#113a30" : "#101e19",
    icon: path.join(__dirname, "..", "build", "icon.png"),
    show: false,
    autoHideMenuBar: true,
    ...(presentation && projector
      ? { x: projector.workArea.x + 30, y: projector.workArea.y + 30 }
      : {}),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
      autoplayPolicy: presentation
        ? "document-user-activation-required"
        : "no-user-gesture-required",
    },
  });
  if (presentation) presentationWindow = window;
  else adminWindow = window;

  window.once("ready-to-show", () => {
    window.show();
    if (presentation && projector) fillProjector(window, projector);
  });
  window.on("closed", () => {
    if (presentation) presentationWindow = null;
    else adminWindow = null;
  });
  window.on("page-title-updated", (event) => event.preventDefault());
  // Tell the page whenever fullscreen changes (its button, F11 or Esc) so the icon follows.
  const sendFullscreen = () => {
    if (!window.isDestroyed())
      window.webContents.send("noel:fullscreen-changed", window.isFullScreen());
  };
  window.on("enter-full-screen", sendFullscreen);
  window.on("leave-full-screen", sendFullscreen);
  window.webContents.on("will-navigate", (event, url) => {
    if (!isAppURL(url)) event.preventDefault();
  });
  window.webContents.on("will-attach-webview", (event) =>
    event.preventDefault(),
  );
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isAppURL(url))
      createWindow(new URL(url).pathname.startsWith("/presentation"));
    return { action: "deny" };
  });
  window.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "F11") {
      event.preventDefault();
      void toggleFullscreen(window).catch(() => {});
    }
    if (input.key === "Escape" && window.isFullScreen()) {
      event.preventDefault();
      void toggleFullscreen(window, false).catch(() => {});
    }
  });
  void window
    .loadURL(`${APP_URL}${presentation ? "/presentation" : "/"}`)
    .catch((error) => {
      dialog.showErrorBox(
        APP_TITLE,
        `ไม่สามารถเปิดแอปได้ กรุณาตรวจสอบไฟล์ติดตั้ง\n${error.message}`,
      );
    });
  return window;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (adminWindow) showWindow(adminWindow);
    else if (app.isReady()) createWindow();
  });
  app
    .whenReady()
    .then(() => {
      ipcMain.handle("noel:toggle-fullscreen", (event) => {
        const window = BrowserWindow.fromWebContents(event.sender);
        if (!window || !isAppURL(event.sender.getURL()))
          throw new Error("ไม่อนุญาตให้ควบคุมหน้าต่างนี้");
        return toggleFullscreen(window);
      });
      ipcMain.handle("noel:is-fullscreen", (event) => {
        const window = BrowserWindow.fromWebContents(event.sender);
        return Boolean(window && window.isFullScreen());
      });
      protocol.handle("app", async (request) => {
        const file = resolveAsset(request.url, bundleRoot);
        if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile())
          return new Response("Not found", { status: 404 });
        const response = await net.fetch(pathToFileURL(file).href);
        const headers = new Headers(response.headers);
        const presentation = /^\/presentation\/?$/.test(
          new URL(request.url).pathname,
        );
        headers.set(
          "Content-Security-Policy",
          `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-src ${presentation ? "'none'" : "'self'"}`,
        );
        return new Response(response.body, {
          status: response.status,
          headers,
        });
      });
      session.defaultSession.setPermissionRequestHandler(
        (_webContents, permission, callback) =>
          callback(permission === "fullscreen"),
      );
      session.defaultSession.setPermissionCheckHandler(
        (_webContents, permission) => permission === "fullscreen",
      );
      const menu = [
        ...(process.platform === "darwin"
          ? [
              {
                label: APP_TITLE,
                submenu: [
                  { role: "about" },
                  { type: "separator" },
                  { role: "quit" },
                ],
              },
            ]
          : []),
        {
          label: "หน้าจอ",
          submenu: [
            { label: "Admin Control", click: () => createWindow() },
            { label: "Presentation", click: () => createWindow(true) },
            { type: "separator" },
            { role: "togglefullscreen", label: "เต็มจอ" },
          ],
        },
        {
          label: "แก้ไข",
          submenu: [
            { role: "undo" },
            { role: "redo" },
            { type: "separator" },
            { role: "cut" },
            { role: "copy" },
            { role: "paste" },
            { role: "selectAll" },
          ],
        },
      ];
      Menu.setApplicationMenu(Menu.buildFromTemplate(menu));
      createWindow();
      app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
      });
    })
    .catch((error) => {
      dialog.showErrorBox(APP_TITLE, error.message);
      app.quit();
    });
  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
  app.on("before-quit", () => {
    session.defaultSession.flushStorageData();
  });
}
