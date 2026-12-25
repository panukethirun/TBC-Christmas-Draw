import { chromium, expect, test } from "@playwright/test";

const SIZE = { width: 1920, height: 1080 };

/** A browser with two screens unless told otherwise, and the popup blocker on as in real use. */
async function openAdmin(
  baseURL: string,
  dir: string,
  allow: boolean,
  screens = `{0,0 1440x900}{1440,0 ${SIZE.width}x${SIZE.height}}`,
) {
  const context = await chromium.launchPersistentContext(dir, {
    channel: "chromium",
    baseURL,
    viewport: null,
    deviceScaleFactor: undefined,
    ignoreDefaultArgs: ["--disable-popup-blocking"],
    args: [`--screen-info=${screens}`],
  });
  const page = await context.newPage();
  if (allow)
    await (
      await context.newCDPSession(page)
    ).send("Browser.grantPermissions", {
      origin: new URL(baseURL).origin,
      permissions: ["windowManagement"],
    });
  await page.goto("/");
  return { context, page };
}
const link = { name: "เปิด Presentation จาก Live Draw" };

test("the Presentation opens on the second screen, and the next press fills it", async ({
  baseURL,
}, info) => {
  const { context, page } = await openAdmin(
    baseURL!,
    info.outputPath("profile"),
    true,
  );
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", link).click();
  const screen = await popup;
  const full = () => screen.evaluate(() => !!document.fullscreenElement);
  await expect(page.getByText("กดตรงไหนก็ได้ในหน้านี้อีกครั้ง")).toBeVisible();
  await expect(screen.locator(".presentation-footer")).toBeAttached();
  expect(
    await screen.evaluate(() => [window.screenX, window.outerWidth]),
  ).toEqual([1440, SIZE.width]);
  await page.getByRole("tab", { name: /หน้าพัก/ }).click();
  await expect.poll(full).toBe(true);
  // Left on purpose, it stays left until the link is pressed again.
  await screen.evaluate(() => document.exitFullscreen());
  await page.getByRole("tab", { name: /หน้าพัก/ }).click();
  expect(await full()).toBe(false);
  await page.getByRole("link", link).click();
  await expect.poll(full).toBe(true);
  // On the Admin's own screen, it is moved over before it fills.
  await screen.evaluate(() => document.exitFullscreen());
  await screen.evaluate(() => {
    window.resizeTo(900, 600);
    window.moveTo(100, 100);
  });
  await expect
    .poll(() => screen.evaluate(() => window.screenX))
    .toBeLessThan(1440);
  await page.getByRole("link", link).click();
  await expect.poll(full).toBe(true);
  expect(await screen.evaluate(() => window.screenX)).toBe(1440);
  // An Admin that was refreshed finds the same window, still full.
  await page.reload();
  await page.getByRole("link", link).click();
  await page.waitForTimeout(500);
  expect(await full()).toBe(true);
  expect(
    context.pages().filter((one) => one.url().endsWith("/presentation")),
  ).toHaveLength(1);
  await context.close();
});

test("without permission the Presentation still opens, and says what to do", async ({
  baseURL,
}, info) => {
  const { context, page } = await openAdmin(
    baseURL!,
    info.outputPath("profile"),
    false,
  );
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", link).click();
  await expect((await popup).locator(".presentation-footer")).toBeAttached();
  await expect(page.getByText("ยังไม่อนุญาตให้จัดการหน้าต่าง")).toBeVisible();
  await context.close();
});

test("with one screen the Presentation is a window of its own, not a tab", async ({
  baseURL,
}, info) => {
  const { context, page } = await openAdmin(
    baseURL!,
    info.outputPath("profile"),
    false,
    "{0,0 1440x900}",
  );
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", link).click();
  const screen = await popup;
  await expect(page.getByText("ยังไม่พบจอที่ 2")).toBeVisible();
  // A tab has the browser's toolbar; a window of its own does not.
  expect(await screen.evaluate(() => window.toolbar.visible)).toBe(false);
  await expect(screen.locator(".presentation-footer")).toBeAttached();
  await page.getByRole("link", link).click();
  await expect
    .poll(() => screen.evaluate(() => !!document.fullscreenElement))
    .toBe(true);
  await context.close();
});
