import { _electron as electron, expect, test } from "@playwright/test";
import type { ElectronApplication, Page } from "@playwright/test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/** The Admin's preview: the Presentation page itself, in a frame. */
const preview = (page: Page) => page.frameLocator(".admin-preview iframe");

let app: ElectronApplication;
let page: Page;
let dataDir: string;
const launch = async () => {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([key, value]) => key !== "ELECTRON_RUN_AS_NODE" && value !== undefined,
    ),
  ) as Record<string, string>;
  app = await electron.launch({
    args: [".", `--noel-test-data=${dataDir}`],
    env,
  });
  page = await app.firstWindow();
  await expect(
    page.getByRole("heading", { name: "Draw console." }),
  ).toBeVisible();
};
test.beforeEach(async () => {
  dataDir = await mkdtemp(path.join(tmpdir(), "noel-desktop-test-"));
  await launch();
});
test.afterEach(async () => {
  await app?.close();
  await rm(dataDir, { recursive: true, force: true });
});

test("native Admin and Presentation share persisted results and resume after an app restart", async () => {
  expect(
    await (
      await app.browserWindow(page)
    ).evaluate((window) => window.getTitle()),
  ).toBe("แฮปปี้คริสต์มาส — Admin");
  await page.getByLabel("จำนวนสมาชิกคริสตจักร").fill("1");
  await page.getByLabel("จำนวนแขกผู้ร่วมงาน").fill("1");
  await page.getByRole("button", { name: "บันทึกจำนวน" }).click();
  // A new event starts on standby: bring the draw on.
  await page.getByRole("tab", { name: "จับรางวัล" }).click();
  await expect(page.getByRole("tab", { name: "จับรางวัล" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" }).click();
  const timing = page.getByLabel("ระยะเวลาแอนิเมชัน");
  await timing.fill("4.2");
  await timing.press("Enter");
  await expect(page.getByText("บันทึกระยะเวลา 4.2 วินาทีแล้ว")).toBeVisible();
  await page.getByRole("button", { name: /^Members\s*\(/ }).click();
  const windowPromise = app.waitForEvent("window");
  await page
    .getByRole("link", { name: "เปิด Presentation จาก Live Draw" })
    .click();
  const screen = await windowPromise;
  await expect(
    screen.getByRole("heading", { name: "Happy Christmas" }),
  ).toBeVisible();
  expect(
    await (
      await app.browserWindow(screen)
    ).evaluate((window) => window.getTitle()),
  ).toBe("แฮปปี้คริสต์มาส — Presentation");
  await page.getByRole("button", { name: "จับรางวัล", exact: true }).click();
  await expect(screen.getByText("Drawing…")).toBeVisible();
  // Close the whole application while a draw is reserved, then reopen with the same data.
  await app.close();
  await launch();
  await expect(
    preview(page).locator(
      ".draw-display:not(.is-spinning) [data-testid='winning-number']",
    ),
  ).toBeVisible({
    timeout: 12000,
  });
  await expect(preview(page).getByTestId("winning-number")).toHaveText("001");
  await expect(preview(page).getByTestId("winning-number")).toHaveAttribute(
    "data-band",
    "orange",
  );
  await expect(page.locator(".live-draw-layout li")).toHaveCount(1);
  await page.getByRole("button", { name: /^Guests\s*\(/ }).click();
  await page.getByRole("button", { name: "จับรางวัล", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "กำลังส่งต่อความสุข..." }),
  ).toBeVisible();
  await expect(
    preview(page).locator(
      ".draw-display:not(.is-spinning) [data-testid='winning-number']",
    ),
  ).toBeVisible({
    timeout: 12000,
  });
  await expect(preview(page).getByTestId("winning-number")).toHaveAttribute(
    "data-band",
    "yellow",
  );
  await expect(page.locator(".live-draw-layout li")).toHaveCount(2);
  await page.screenshot({
    path: "test-results-desktop/admin.png",
    fullPage: true,
    animations: "disabled",
  });
});

test("desktop plays the bundled track in Admin and opens one dedicated Presentation window", async () => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Draw console." }),
  ).toBeVisible();
  expect(requests.some((url) => url.startsWith("app://noel/"))).toBe(true);
  expect(
    await page.evaluate(() => ({
      secure: window.isSecureContext,
      locks: Boolean(navigator.locks),
      node: typeof (window as unknown as { require: unknown }).require,
    })),
  ).toEqual({ secure: true, locks: true, node: "undefined" });
  await page.getByLabel("จำนวนสมาชิกคริสตจักร").fill("1");
  await page.getByRole("button", { name: "บันทึกจำนวนและสี" }).click();
  await page.getByRole("tab", { name: "จับรางวัล" }).click();
  await expect(page.getByRole("tab", { name: "จับรางวัล" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  const windowPromise = app.waitForEvent("window");
  await page
    .getByRole("link", { name: "เปิด Presentation จาก Live Draw" })
    .click();
  const screen = await windowPromise;
  await expect(
    screen.getByRole("heading", { name: "Happy Christmas" }),
  ).toBeVisible();
  await expect(screen.locator("audio, iframe")).toHaveCount(0);
  const player = page.getByLabel("Jingle Bell Rock");
  await expect(player).toHaveJSProperty("loop", true);
  await expect(player).toHaveJSProperty("paused", false);
  await expect
    .poll(() => player.evaluate((audio: HTMLAudioElement) => audio.duration))
    .toBeGreaterThan(120);
  const music = page.getByRole("button", { name: "เพลงพื้นหลัง" });
  await music.click();
  await expect(player).toHaveJSProperty("paused", true);
  await music.click();
  await expect(player).toHaveJSProperty("paused", false);
  await page
    .getByRole("link", { name: "เปิด Presentation จาก Live Draw" })
    .click();
  expect(app.windows()).toHaveLength(2);
  const nativeScreen = await app.browserWindow(screen);
  // With a second screen connected it is full already.
  const second = await app.evaluate(
    ({ screen }) => screen.getAllDisplays().length > 1,
  );
  if (second) {
    await expect
      .poll(() => nativeScreen.evaluate((window) => window.isFullScreen()))
      .toBe(true);
    await screen.getByRole("button", { name: "ย่อจากเต็มจอ" }).click();
  }
  await screen.getByRole("button", { name: "ขยายเต็มจอ" }).click();
  await expect
    .poll(() => nativeScreen.evaluate((window) => window.isFullScreen()))
    .toBe(true);
  await screen.getByRole("button", { name: "ย่อจากเต็มจอ" }).click();
  await expect
    .poll(() => nativeScreen.evaluate((window) => window.isFullScreen()))
    .toBe(false);
  await screen.screenshot({
    path: "test-results-desktop/presentation.png",
    fullPage: true,
  });
});
