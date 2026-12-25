/* Opens the Presentation in a window of its own on the second screen, and fills that screen.
   Chrome and Edge only: the desktop app does the same in desktop/main.cjs.

   A browser lets one press do one thing: open a window, or go full screen. So the press on the
   link opens the window over the whole second screen, and the next press anywhere in the Admin
   takes it to full screen. With one screen it is a window beside the Admin, and pressing the
   link again fills the screen, or moves it to a second screen connected since. */

const NAME = "noel-presentation";
const READY = "noel:presentation-ready";
const FILL = "noel:presentation-fill";
const FILLED = "noel:presentation-filled";
const LOAD_MS = 15000;

interface ScreenArea {
  availLeft: number;
  availTop: number;
  availWidth: number;
  availHeight: number;
}
interface ScreenDetails {
  screens: ScreenArea[];
  currentScreen: ScreenArea;
}
type ScreensWindow = Window & {
  getScreenDetails?: () => Promise<ScreenDetails>;
};

/** full: fills the screen. waiting: on the second screen, and the next press fills it.
    window: there is one screen, so it is an ordinary window. */
export type Opened = "full" | "waiting" | "window" | "denied" | "blocked";

/** Whether this browser can place a window on another screen, and there is one. */
const hasSecondScreen = () =>
  "getScreenDetails" in window &&
  Boolean((window.screen as Screen & { isExtended?: boolean }).isExtended);

let opened: Window | null = null;
let stopWaiting = () => {};

const isFull = (screen: Window) => Boolean(screen.document.fullscreenElement);

/** Hands the press that is being handled to the Presentation. */
function fill(screen: Window) {
  try {
    screen.postMessage(FILL, {
      targetOrigin: location.origin,
      delegate: "fullscreen",
    } as WindowPostMessageOptions);
  } catch {
    // Something else used this press up; the next one will do.
  }
}

/** The next press in the Admin fills the second screen. */
function fillOnNextPress(screen: Window) {
  stopWaiting();
  const press = () => {
    if (screen.closed || isFull(screen)) stopWaiting();
    else fill(screen);
  };
  const filled = (e: MessageEvent) => {
    if (e.source === screen && e.data === FILLED) stopWaiting();
  };
  window.addEventListener("click", press);
  window.addEventListener("keydown", press);
  window.addEventListener("message", filled);
  stopWaiting = () => {
    window.removeEventListener("click", press);
    window.removeEventListener("keydown", press);
    window.removeEventListener("message", filled);
  };
}

/** Resolves once the page in that window can hear a press. */
const loaded = (screen: Window) =>
  new Promise<void>((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      window.removeEventListener("message", listen);
      resolve();
    };
    const listen = (e: MessageEvent) => {
      if (e.source === screen && e.data === READY) done();
    };
    const timer = window.setTimeout(done, LOAD_MS);
    window.addEventListener("message", listen);
  });

/** The screen the Admin is not on. Asks for permission the first time. */
async function secondScreen(): Promise<ScreenArea> {
  const details = await (window as ScreensWindow).getScreenDetails!();
  return (
    details.screens.find((one) => one !== details.currentScreen) ??
    details.currentScreen
  );
}

const isOn = (screen: Window, at: ScreenArea) => {
  const x = screen.screenX + screen.outerWidth / 2;
  const y = screen.screenY + screen.outerHeight / 2;
  return (
    x >= at.availLeft &&
    x < at.availLeft + at.availWidth &&
    y >= at.availTop &&
    y < at.availTop + at.availHeight
  );
};

/** Nothing to open, so this press is free to fill the screen. */
async function fillOpened(screen: Window) {
  screen.focus();
  if (isFull(screen)) return;
  if (hasSecondScreen()) {
    const at = await secondScreen().catch(() => null);
    if (at && !isOn(screen, at)) {
      screen.moveTo(at.availLeft, at.availTop);
      screen.resizeTo(at.availWidth, at.availHeight);
      await new Promise((resolve) => window.setTimeout(resolve, 300));
    }
  }
  fill(screen);
}

/** Call it straight from a press. */
export async function openPresentation(url: string): Promise<Opened> {
  if (opened && !opened.closed) {
    await fillOpened(opened);
    return "full";
  }
  if (!hasSecondScreen()) {
    const width = Math.min(1280, window.screen.availWidth);
    const height = Math.min(720, window.screen.availHeight);
    opened = window.open(url, NAME, `popup,width=${width},height=${height}`);
    return opened ? "window" : "blocked";
  }
  let at: ScreenArea;
  try {
    at = await secondScreen();
  } catch {
    opened = window.open(url, NAME, "popup");
    return opened ? "denied" : "blocked";
  }
  // No address: a window left open before the Admin was refreshed is found as it is.
  const screen = window.open(
    "",
    NAME,
    `popup,left=${at.availLeft},top=${at.availTop},width=${at.availWidth},height=${at.availHeight}`,
  );
  if (!screen) return "blocked";
  opened = screen;
  if (screen.location.href === "about:blank") {
    const up = loaded(screen);
    screen.location.replace(new URL(url, location.href).href);
    await up;
  }
  if (isFull(screen)) return "full";
  fillOnNextPress(screen);
  return "waiting";
}

/** On the Presentation: fills the screen when the Admin that opened it says so. */
export function fillWhenAsked() {
  const admin = window.opener as Window | null;
  if (!admin || !window.location.pathname.startsWith("/presentation")) return;
  window.addEventListener("message", (e) => {
    if (e.source !== admin || e.origin !== location.origin || e.data !== FILL)
      return;
    void document.documentElement
      .requestFullscreen()
      .then(() => admin.postMessage(FILLED, location.origin))
      .catch(() => {});
  });
  admin.postMessage(READY, location.origin);
}
