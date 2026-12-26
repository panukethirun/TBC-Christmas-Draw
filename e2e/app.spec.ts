import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/** The Admin's preview: the Presentation page itself, in a frame. */
const preview = (page: import("@playwright/test").Page) =>
  page.frameLocator(".admin-preview iframe");

test("the Admin auto-starts and loops the bundled track offline with a clean Presentation", async ({
  page,
  context,
}) => {
  await participants(page, 1, 0);
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  const player = page.getByLabel("Jingle Bell Rock");
  await expect(player).toHaveAttribute("src", /^blob:/);
  await expect(player).toHaveJSProperty("paused", true);
  const popup = page.waitForEvent("popup");
  await page
    .getByRole("link", { name: "เปิด Presentation จาก Live Draw" })
    .click();
  const presentation = await popup;
  // A tab of the same browser window, not a window without the browser's toolbar.
  expect(await presentation.evaluate(() => window.toolbar.visible)).toBe(true);
  await expect(
    presentation.getByRole("heading", { name: "Happy Christmas" }),
  ).toBeVisible();
  await expect(presentation.locator("audio, iframe")).toHaveCount(0);
  await expect(player).toHaveJSProperty("loop", true);
  await expect(player).toHaveJSProperty("paused", false);
  await expect
    .poll(() => player.evaluate((audio: HTMLAudioElement) => audio.currentTime))
    .toBeGreaterThan(0);
  const music = page.getByRole("button", { name: "เพลงพื้นหลัง" });
  await music.click();
  await expect(player).toHaveJSProperty("paused", true);
  await music.click();
  await expect(player).toHaveJSProperty("paused", false);
  await player.evaluate(async (audio: HTMLAudioElement) => {
    const seeked = new Promise<void>((resolve) =>
      audio.addEventListener("seeked", () => resolve(), { once: true }),
    );
    audio.currentTime = audio.duration - 0.25;
    await seeked;
  });
  await expect
    .poll(() => player.evaluate((audio: HTMLAudioElement) => audio.currentTime))
    .toBeLessThan(3);
});

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload();
});

test("a new event starts on standby and the draw asks for setup in a dialog", async ({
  page,
}) => {
  const members = page.getByRole("spinbutton", { name: "จำนวนสมาชิกคริสตจักร" });
  const guests = page.getByRole("spinbutton", { name: "จำนวนแขกผู้ร่วมงาน" });
  const timing = page.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" });
  const presentation = page.getByRole("link", {
    name: "เปิด Presentation จาก Live Draw",
  });
  const history = page.getByRole("link", { name: "ประวัติผู้ได้รับรางวัล" });
  const standbyTab = page.getByRole("tab", { name: /หน้าพัก/ });
  const drawTab = page.getByRole("tab", { name: "จับรางวัล" });
  const setup = page.getByRole("dialog", {
    name: "ตั้งค่าผู้เข้าร่วมก่อนเริ่มจับรางวัล",
  });
  // First open: standby is on.
  await expect(standbyTab).toHaveAttribute("aria-selected", "true");
  await expect(presentation).toBeEnabled();
  await expect(history).toBeDisabled();
  await expect(page.getByText("บันทึกผู้เข้าร่วมอย่างน้อย 1 คน")).toHaveCount(0);
  // Only these two: the songs are pages of the slides.
  await expect(
    page.getByRole("tablist", { name: "สิ่งที่แสดงบน Presentation" }).getByRole("tab"),
  ).toHaveText([/หน้าพัก/, "จับรางวัล"]);
  await page.goto("/#history");
  await expect(page).toHaveURL(/#draw$/);
  // The draw asks for setup first, in a dialog; Escape puts it back.
  await drawTab.click();
  await expect(setup).toBeVisible();
  await expect(members).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(setup).toHaveCount(0);
  await expect(standbyTab).toHaveAttribute("aria-selected", "true");
  await drawTab.click();
  // Nobody in either group is refused.
  await setup.getByRole("button", { name: "บันทึกจำนวนและสี" }).click();
  await expect(setup).toBeVisible();
  await expect(setup.getByRole("alert")).toHaveText(
    "ใส่จำนวนผู้เข้าร่วมอย่างน้อย 1 คน ในกลุ่มใดกลุ่มหนึ่ง",
  );
  await expect(members).toHaveAttribute("aria-invalid", "true");
  await guests.fill("1");
  await expect(setup.getByRole("alert")).toHaveCount(0);
  await setup.getByRole("button", { name: "บันทึกจำนวนและสี" }).click();
  // Saved: the dialog goes back into its card and the draw comes on.
  await expect(setup).toHaveCount(0);
  await expect(drawTab).toHaveAttribute("aria-selected", "true");
  await expect(timing).toBeEnabled();
  await history.click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Export CSV" })).toBeVisible();
  await page.getByRole("link", { name: "จับรางวัล", exact: true }).click();
  await expect(guests).toHaveValue("1");
  await page.getByRole("button", { name: "เริ่มใหม่ทั้งหมด" }).click();
  await page.getByRole("button", { name: "ยืนยันรีเซ็ตทั้งหมด" }).click();
  // A reset starts on standby again.
  await expect(standbyTab).toHaveAttribute("aria-selected", "true");
  await expect(members).toHaveValue("0");
});

test("the button on the standby preview opens the waiting scene, after a draw too", async ({
  page,
  context,
}) => {
  const toGate = page.locator(".preview-draw");
  const standbyTab = page.getByRole("tab", { name: /หน้าพัก/ });
  const drawTab = page.getByRole("tab", { name: "จับรางวัล" });
  // Nobody registered yet: it asks for setup, as the tab does.
  await toGate.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await participants(page, 5, 5);
  await draw(page);
  await expect(toGate).toHaveCount(0);
  await standbyTab.click();
  const screen = await context.newPage();
  await screen.goto("/presentation");
  await toGate.click();
  await expect(drawTab).toHaveAttribute("aria-selected", "true");
  for (const stage of [preview(page), screen]) {
    await expect(stage.locator(".draw-display.is-waiting")).toBeVisible();
    await expect(stage.getByTestId("winning-number")).toHaveCount(0);
  }
  // Nothing to go back to while the waiting scene is up; with a result there is.
  const toWait = page.locator(".preview-wait");
  await expect(toWait).toHaveCount(0);
  await draw(page);
  await expect(preview(page).locator(".is-waiting")).toHaveCount(0);
  await toWait.click();
  for (const stage of [preview(page), screen]) {
    await expect(stage.locator(".draw-display.is-waiting")).toBeVisible();
    await expect(stage.getByTestId("winning-number")).toHaveCount(0);
  }
  await expect(toWait).toHaveCount(0);
});

test("one theme changes the standby and the draw together", async ({
  page,
  context,
}) => {
  const themes = page.getByRole("group", { name: "ธีมหน้าจอ" });
  const screen = await context.newPage();
  await screen.goto("/presentation");
  await expect(screen.locator(".standby")).not.toHaveClass(/standby-starry/);
  await themes.getByRole("button", { name: "ธีมหิมะ" }).click();
  await expect(screen.locator(".standby")).toHaveClass(/standby-snowy/);
  await participants(page, 2, 1);
  await expect(screen.locator(".presentation-shell")).toHaveClass(/scene-snow/);
  await themes.getByRole("button", { name: "ธีมกลางวัน" }).click();
  await expect(screen.locator(".presentation-shell")).not.toHaveClass(
    /scene-night/,
  );
  await page.reload();
  await expect(
    themes.getByRole("button", { name: "ธีมกลางวัน" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("Admin always uses dark theme, including with a saved light preference", async ({
  page,
  context,
}) => {
  const admin = page.locator(".app-shell");
  await expect(admin).toHaveAttribute("data-theme", "dark");
  await expect(admin).toHaveCSS("color-scheme", "dark");
  const documentRoot = page.locator("html");
  await expect(documentRoot).toHaveCSS("background-color", "rgb(16, 30, 25)");
  await expect(documentRoot).toHaveCSS("overscroll-behavior-y", "none");
  await expect(page.getByRole("button", { name: "ธีมมืด" })).toHaveCount(0);
  await expect(page.locator(".event-setup")).toHaveCSS(
    "background-color",
    "rgb(24, 43, 36)",
  );
  await participants(page, 1, 0);
  await page.evaluate(() => localStorage.setItem("noel-admin-theme", "light"));
  await page.getByRole("link", { name: "ประวัติผู้ได้รับรางวัล" }).click();
  await page.reload();
  await expect(admin).toHaveCSS("color-scheme", "dark");
  await expect(page.locator(".history-summary")).toHaveCSS(
    "background-color",
    "rgb(24, 43, 36)",
  );
  const screen = await context.newPage();
  await screen.goto("/presentation");
  await expect(screen.locator("html")).toHaveCSS(
    "background-color",
    "rgb(17, 58, 48)",
  );
  await expect(screen.locator(".presentation-shell")).toHaveCSS(
    "background-color",
    "rgb(17, 58, 48)",
  );
  await expect(screen.getByRole("button", { name: "ธีมมืด" })).toHaveCount(0);
});

test("Live Draw has a music toggle and fills the Admin workspace", async ({
  page,
}) => {
  await participants(page, 1, 0);
  const draw = page.locator(".draw-card");
  const actions = draw.locator(".live-draw-actions");
  const toggle = actions.getByRole("button", { name: "เพลงพื้นหลัง" });
  const liveDot = draw.locator(".live-dot");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(liveDot).toHaveCSS("background-color", "rgb(255, 84, 93)");
  await expect(liveDot).toHaveCSS("animation-name", "live-blink");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(liveDot).toHaveCSS("animation-name", "none");
  await expect(
    page.getByRole("navigation", { name: "เมนูหลัก" }).getByRole("link"),
  ).toHaveCount(3);
  await expect(page.getByText("ON THE BIG SCREEN")).toHaveCount(0);
  await expect(page.getByText("ทุกหมายเลขในกลุ่มเดียวกันมีโอกาสเท่ากัน")).toHaveCount(
    0,
  );
  await expect(page.getByText("ผู้ได้รับรางวัลจะถูกนำออกจากทุกโหมด")).toHaveCount(0);
  await expect(
    actions.getByRole("link", { name: "เปิด Presentation จาก Live Draw" }),
  ).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".admin-music")).toHaveCount(0);
  // Remaining counts sit on the group buttons, not in a section of their own.
  await expect(page.getByText("สิทธิ์คงเหลือ")).toHaveCount(0);
  // Setup sits in the column beside the draw, not above it.
  const [setupSideBox, drawCardBox] = await Promise.all([
    page.locator(".event-setup").boundingBox(),
    page.locator(".draw-card").boundingBox(),
  ]);
  expect(setupSideBox!.x).toBeGreaterThan(drawCardBox!.x + drawCardBox!.width);
  const audio = page.getByLabel("Jingle Bell Rock");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(audio).toHaveJSProperty("paused", false);
  await toggle.click();
  await expect(audio).toHaveJSProperty("paused", true);
});

test("All settings save a custom split and reset to 70:30 with a 1.5-second animation", async ({
  page,
}) => {
  await participants(page, 1, 0);
  const guests = page.getByRole("spinbutton", { name: "โอกาสออก Guests" });
  const seconds = page.getByRole("spinbutton", { name: "ระยะเวลาแอนิเมชัน" });
  const timingToggle = page.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" });
  await expect(guests).toHaveValue("70");
  await expect(timingToggle).toHaveText("1.5 วิ");
  await expect(seconds).toBeHidden();
  await timingToggle.click();
  await expect(seconds).toHaveValue("1.5");
  await guests.fill("85");
  await guests.press("Enter");
  await expect(
    page.getByText("บันทึกสัดส่วนแล้ว · Guests 85% / Members 15%"),
  ).toBeVisible();
  await page.reload();
  await expect(guests).toHaveValue("85");
  await expect(page.getByText("Members 15%", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^Members\s*\(/ }).click();
  await expect(guests).toHaveCount(0);
  await timingToggle.click();
  await seconds.fill("2");
  await seconds.press("Enter");
  await page.getByRole("button", { name: "เริ่มใหม่ทั้งหมด" }).click();
  await page.getByRole("button", { name: "ยืนยันรีเซ็ตทั้งหมด" }).click();
  // A reset starts on standby; the draw comes back with the defaults.
  await expect(page.getByRole("tab", { name: /หน้าพัก/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await participants(page, 1, 0);
  await expect(guests).toHaveValue("70");
  await expect(timingToggle).toHaveText("1.5 วิ");
});

async function participants(
  page: import("@playwright/test").Page,
  red: number,
  blue: number,
) {
  await page.getByLabel("จำนวนสมาชิกคริสตจักร").fill(String(red));
  await page.getByLabel("จำนวนแขกผู้ร่วมงาน").fill(String(blue));
  await page.getByRole("button", { name: "บันทึกจำนวน" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "บันทึกจำนวนผู้เข้าร่วม" }),
  ).toBeVisible();
  // A new event starts on standby: bring the draw on.
  const drawTab = page.getByRole("tab", { name: "จับรางวัล" });
  if (await drawTab.isVisible()) {
    await drawTab.click();
    await expect(drawTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".event-setup.is-dialog")).toHaveCount(0);
  }
}
async function draw(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "จับรางวัล", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "กำลังส่งต่อความสุข..." }),
  ).toBeVisible();
  await expect(
    preview(page).locator(
      ".draw-display:not(.is-spinning) [data-testid='winning-number']",
    ),
  ).toBeVisible({
    timeout: 10000,
  });
}
test("all modes, equal numbers across colors, no duplicates, cancellation, CSV and reset", async ({
  page,
}) => {
  const standbyTab = page.getByRole("tab", { name: /หน้าพัก/ });
  await expect(standbyTab).toHaveAttribute("aria-selected", "true");
  await participants(page, 2, 1);
  await page.getByRole("button", { name: /^Members\s*\(/ }).click();
  await draw(page);
  await expect(preview(page).getByTestId("winning-number")).toHaveAttribute(
    "data-band",
    "orange",
  );
  await page.getByRole("button", { name: /^Guests\s*\(/ }).click();
  await draw(page);
  await expect(preview(page).getByTestId("winning-number")).toHaveAttribute(
    "data-band",
    "yellow",
  );
  await expect(preview(page).getByTestId("winning-number")).toHaveText("001");
  await page.getByRole("button", { name: /^All\s*\(/ }).click();
  await draw(page);
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("noel-church-lucky-draw-v1")!),
  );
  expect(
    new Set(
      stored.awards.map(
        (a: { color: string; number: number }) => `${a.color}:${a.number}`,
      ),
    ).size,
  ).toBe(3);
  await expect(
    page.getByRole("button", { name: "จับรางวัล", exact: true }),
  ).toBeDisabled();
  await page.reload();
  const historyLink = page.getByRole("link", { name: "ประวัติผู้ได้รับรางวัล" });
  const drawLink = page.getByRole("link", { name: "จับรางวัล", exact: true });
  await historyLink.click();
  await expect(page.locator("tbody tr")).toHaveCount(3);
  await page.locator("tbody tr").first().getByRole("button").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "ยืนยันยกเลิกผล", exact: true }).click();
  await expect(page.locator("tbody tr.voided-row")).toHaveCount(1);
  await drawLink.click();
  await expect(
    page.getByRole("button", { name: "จับรางวัล", exact: true }),
  ).toBeEnabled();
  await draw(page);
  await historyLink.click();
  await expect(page.locator("tbody tr")).toHaveCount(4);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await downloadPromise).suggestedFilename()).toMatch(
    /noel-winners-.*\.csv/,
  );
  await drawLink.click();
  const recentAwards = page.locator(".live-draw-layout").getByRole("listitem");
  await page
    .locator("#participant-settings")
    .getByRole("button", { name: "เริ่มใหม่ทั้งหมด" })
    .click();
  await expect(
    page.getByRole("dialog", { name: "เริ่มต้นงานใหม่?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "กลับไป", exact: true }).click();
  // The winners list starts folded.
  await page.getByRole("button", { name: "รางวัลที่ประกาศแล้ว" }).click();
  await expect(recentAwards).toHaveCount(3);
  await page
    .locator("#participant-settings")
    .getByRole("button", { name: "เริ่มใหม่ทั้งหมด" })
    .click();
  await page.getByRole("button", { name: "ยืนยันรีเซ็ตทั้งหมด" }).click();
  await expect(recentAwards).toHaveCount(0);
  await expect(page.getByLabel("จำนวนสมาชิกคริสตจักร")).toHaveValue("0");
  await expect(page.getByLabel("จำนวนแขกผู้ร่วมงาน")).toHaveValue("0");
  await expect(standbyTab).toHaveAttribute("aria-selected", "true");
});
test("presentation sync, reload during draw, add participants and concurrent admins", async ({
  page,
  context,
}) => {
  await participants(page, 1, 1);
  await page.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" }).click();
  const timing = page.getByLabel("ระยะเวลาแอนิเมชัน");
  await timing.fill("4.2");
  await timing.press("Enter");
  await expect(page.getByText("บันทึกระยะเวลา 4.2 วินาทีแล้ว")).toBeVisible();
  const presentation = await context.newPage();
  await presentation.goto("/presentation");
  const secondAdmin = await context.newPage();
  await secondAdmin.goto("/");
  await Promise.all([
    page.evaluate(() =>
      document.querySelector<HTMLButtonElement>(".draw-button")!.click(),
    ),
    secondAdmin.evaluate(() =>
      document.querySelector<HTMLButtonElement>(".draw-button")!.click(),
    ),
  ]);
  await expect(
    presentation.getByText("Drawing…"),
  ).toBeVisible();
  await page.reload();
  await expect(
    presentation.locator(
      ".draw-display:not(.is-spinning) [data-testid='winning-number']",
    ),
  ).toBeVisible({
    timeout: 12000,
  });
  await expect(page.locator(".live-draw-layout li")).toHaveCount(1);
  await expect(secondAdmin.locator(".live-draw-layout li")).toHaveCount(1);
  await expect(preview(page).getByTestId("winning-number")).toHaveText(
    await presentation.getByTestId("winning-number").innerText(),
  );
  await participants(page, 3, 2);
  await expect(secondAdmin.getByLabel("จำนวนสมาชิกคริสตจักร")).toHaveValue("3");
  await draw(page);
  await expect(presentation.getByTestId("winning-number")).toHaveText(
    await preview(page).getByTestId("winning-number").innerText(),
  );
  await expect(secondAdmin.locator(".live-draw-layout li")).toHaveCount(2);
});
test("cancel and redraw restores eligibility and retains audit", async ({
  page,
}) => {
  await participants(page, 1, 0);
  await draw(page);
  await page.getByRole("button", { name: "ยกเลิกผลล่าสุดและสุ่มใหม่" }).click();
  await page
    .getByRole("button", { name: "ยกเลิกและสุ่มใหม่", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "กำลังส่งต่อความสุข..." }),
  ).toBeVisible();
  await expect(
    preview(page).locator(
      ".draw-display:not(.is-spinning) [data-testid='winning-number']",
    ),
  ).toBeVisible({
    timeout: 10000,
  });
  await expect(preview(page).getByTestId("winning-number")).toHaveText("001");
  await expect(page.locator(".live-draw-layout li")).toHaveCount(1);
  await page.getByRole("link", { name: "ประวัติผู้ได้รับรางวัล" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.locator("tbody tr.voided-row")).toHaveCount(1);
});
test("a redraw is from the group of its round, though a special prize is picked by then", async ({
  page,
}) => {
  await participants(page, 5, 20);
  await page.getByRole("button", { name: /^Members\s*\(/ }).click();
  await draw(page);
  await expect(page.locator(".draw-button")).toBeEnabled();
  await page.getByRole("button", { name: /^จำนวนรางวัลต่อรอบ/ }).click();
  await page.getByRole("button", { name: /^รางวัลพิเศษ 1/ }).click();
  await page.getByRole("button", { name: "ยกเลิกผลล่าสุดและสุ่มใหม่" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "สุ่มรอบใหม่จาก Members เหมือนรอบเดิม",
  );
  await page
    .getByRole("button", { name: "ยกเลิกและสุ่มใหม่", exact: true })
    .click();
  const saved = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("noel-church-lucky-draw-v1")!),
    );
  await expect
    .poll(async () => (await saved()).awards.length, { timeout: 15000 })
    .toBe(2);
  const { awards, special, mode } = await saved();
  expect(awards[1]).toMatchObject({ mode: "members", color: "red" });
  // What is picked for the next round stays.
  expect([special, mode]).toEqual([1, "guests"]);
});

test("history filters, prize labels, invalid counts and participant page", async ({
  page,
}) => {
  await participants(page, 2, 1);
  await draw(page);
  // The prize is listed in the history, not under the number in the Live Draw preview.
  await expect(page.locator(".winner-prize")).toHaveCount(0);
  await page.getByRole("link", { name: "ประวัติผู้ได้รับรางวัล" }).click();
  await page.getByLabel("ค้นหาประวัติ").fill("not-found");
  await expect(page.getByText("ไม่พบประวัติที่ค้นหา")).toBeVisible();
  await page.getByLabel("ค้นหาประวัติ").fill("คริสต์มาส");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.goto("/#participants");
  await expect(
    page.getByText("คนละสี หมายเลขเดียวกัน ถือเป็นคนละสิทธิ์"),
  ).toBeVisible();
  await page.getByLabel("จำนวนสมาชิกคริสตจักร").fill("-1");
  await page.getByRole("button", { name: "บันทึกจำนวน" }).click();
  expect(
    await page
      .getByLabel("จำนวนสมาชิกคริสตจักร")
      .evaluate((el: HTMLInputElement) => el.validity.valid),
  ).toBe(false);
});
test("cached production application works after going offline, including reload and presentation", async ({
  page,
  context,
}) => {
  await participants(page, 2, 1);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => resolve(),
          { once: true },
        ),
      );
  });
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Draw console." }),
  ).toBeVisible();
  await draw(page);
  const screen = await context.newPage();
  await screen.goto("/presentation");
  await expect(
    screen.locator(
      ".draw-display:not(.is-spinning) [data-testid='winning-number']",
    ),
  ).toBeVisible();
  await context.setOffline(false);
});
test("mobile layout has no horizontal overflow and remains operable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await participants(page, 10, 8);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/mobile.png",
    fullPage: true,
    animations: "disabled",
  });
  await page
    .getByRole("button", { name: "จับรางวัล", exact: true })
    .scrollIntoViewIfNeeded();
  await draw(page);
  await page.goto("/presentation");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("captures the Christmas dashboard and presentation", async ({
  page,
  context,
}) => {
  await participants(page, 120, 80);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "ปิดการแจ้งเตือน" }).click();
  await page.screenshot({
    path: "test-results/dashboard.png",
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: /^Guests\s*\(/ }).click();
  await draw(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/winner.png",
    fullPage: true,
    animations: "disabled",
  });
  const screen = await context.newPage();
  await screen.goto("/presentation");
  await screen.screenshot({
    path: "test-results/presentation.png",
    fullPage: true,
  });
});
test("mode can change during animation while the original result stays intact", async ({
  page,
}) => {
  await participants(page, 1, 1);
  await page.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" }).click();
  const timing = page.getByLabel("ระยะเวลาแอนิเมชัน");
  await timing.fill("4.2");
  await timing.press("Enter");
  await expect(page.getByText("บันทึกระยะเวลา 4.2 วินาทีแล้ว")).toBeVisible();
  await page.getByRole("button", { name: /^Members\s*\(/ }).click();
  await page.getByRole("button", { name: "จับรางวัล", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "กำลังส่งต่อความสุข..." }),
  ).toBeVisible();
  await page.getByRole("button", { name: /^Guests\s*\(/ }).click();
  await expect(
    preview(page).locator(
      ".draw-display:not(.is-spinning) [data-testid='winning-number']",
    ),
  ).toBeVisible({
    timeout: 10000,
  });
  await expect(preview(page).getByTestId("winning-number")).toHaveAttribute(
    "data-band",
    "orange",
  );
  await expect(
    page.getByRole("button", { name: /^Guests\s*\(/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await draw(page);
  await expect(preview(page).getByTestId("winning-number")).toHaveAttribute(
    "data-band",
    "yellow",
  );
});
for (const size of [1, 3]) {
  test(`pressing the draw button before the colour shows the result of ${size} at once`, async ({
    page,
    context,
  }) => {
    await participants(page, 20, 20);
    if (size > 1) {
      await page.getByRole("button", { name: /^จำนวนรางวัลต่อรอบ/ }).click();
      await page.getByRole("button", { name: `${size} เบอร์` }).click();
    }
    const screen = await context.newPage();
    await screen.goto("/presentation");
    const awards = () =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("noel-church-lucky-draw-v1")!).awards
            .length,
      );
    const button = page.locator(".draw-button");
    await button.click();
    await expect(button).toBeDisabled();
    await expect(button).toHaveText("แสดงผลทันที", { timeout: 10000 });
    await expect(
      preview(page).locator(".winning-number[data-band]"),
    ).toHaveCount(0);
    // Pressed again and again: the result comes out, and no new draw starts.
    await button.click({ clickCount: 3 });
    for (const p of [preview(page), screen])
      await expect(p.locator(".winning-number[data-band]")).toHaveCount(size, {
        timeout: 700,
      });
    expect(await awards()).toBe(size);
    // Still hammering well after it came out: no new draw until the presses stop.
    const at = (await button.boundingBox())!;
    for (let i = 0; i < 8; i++) {
      await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
      await page.waitForTimeout(150);
    }
    expect(await awards()).toBe(size);
    // The next press, once the button is back, draws the next round.
    await expect(button).toBeEnabled();
    await button.click();
    await expect.poll(awards, { timeout: 10000 }).toBe(size * 2);
  });
}
test("fullscreen and large wristband numbers fit a mobile presentation", async ({
  page,
}) => {
  await page.goto("/presentation");
  await page.getByRole("button", { name: "ขยายเต็มจอ" }).click();
  await expect
    .poll(() => page.evaluate(() => Boolean(document.fullscreenElement)))
    .toBe(true);
  await page.getByRole("button", { name: "ย่อจากเต็มจอ" }).click();
  await expect
    .poll(() => page.evaluate(() => Boolean(document.fullscreenElement)))
    .toBe(false);
  await page.evaluate(() =>
    localStorage.setItem(
      "noel-church-lucky-draw-v1",
      JSON.stringify({
        version: 1,
        counts: { red: 100000, blue: 0 },
        mode: "members",
        prize: "Christmas Gift",
        pending: null,
        awards: [
          {
            id: "large-number",
            color: "red",
            number: 100000,
            prize: "Christmas Gift",
            mode: "members",
            drawnAt: new Date().toISOString(),
          },
        ],
      }),
    ),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/presentation");
  await expect(page.getByTestId("winning-number")).toHaveText("100000");
  const number = await page.getByTestId("winning-number").boundingBox();
  const display = await page.locator(".draw-display").boundingBox();
  expect(number!.width).toBeLessThan(display!.width);
});
test("corrupt storage is preserved with backup and explicit reset recovery", async ({
  page,
}) => {
  await page.evaluate(() =>
    localStorage.setItem("noel-church-lucky-draw-v1", "{broken"),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText(
    "ไม่สามารถอ่านข้อมูลในเครื่องได้",
  );
  await expect(
    page.getByRole("button", { name: "จับรางวัล", exact: true }),
  ).toBeDisabled();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "สำรองข้อมูลเดิม" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("noel-backup.json");
  expect(
    await page.evaluate(() =>
      localStorage.getItem("noel-church-lucky-draw-v1"),
    ),
  ).toBe("{broken");
  await page.getByRole("button", { name: "รีเซ็ตข้อมูล", exact: true }).click();
  await page.getByRole("button", { name: "ยืนยันรีเซ็ตทั้งหมด" }).click();
  await expect(page.locator(".storage-error")).toHaveCount(0);
});
test("storage failure does not start an unpersisted draw", async ({ page }) => {
  await participants(page, 1, 1);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  });
  await page.getByRole("button", { name: "จับรางวัล", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("บันทึกข้อมูลไม่ได้");
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("noel-church-lucky-draw-v1")!).pending,
    ),
  ).toBeNull();
  await expect(preview(page).getByTestId("winning-number")).toHaveCount(0);
});

test("snowflakes animate in Admin and Presentation and respect reduced motion", async ({
  page,
}) => {
  await participants(page, 1, 0);
  for (const route of ["/", "/presentation"]) {
    await page.goto(route);
    const flake = (route === "/" ? preview(page) : page)
      .locator(".draw-display .snow-crystal")
      .first();
    await expect(flake).toBeAttached();
    await expect(flake).toHaveCSS("width", "24px");
    expect(
      await flake.evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("snowfall");
    const initial = await flake.evaluate(
      (el) => getComputedStyle(el).transform,
    );
    await expect
      .poll(() => flake.evaluate((el) => getComputedStyle(el).transform))
      .not.toBe(initial);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".draw-display .snow-layer")).toBeHidden();
});

test("participant form is first and Presentation uses configured colors and live award history", async ({
  page,
}) => {
  await expect(page.getByRole("banner")).toHaveCount(0);
  const setup = page.locator(".event-setup");
  await expect(
    setup.getByRole("heading", { name: "จัดการผู้เข้าร่วม" }),
  ).toBeVisible();
  await expect(setup.getByRole("heading", { name: "สิทธิ์คงเหลือ" })).toHaveCount(
    0,
  );
  const [setupBox, liveBox] = await Promise.all([
    setup.boundingBox(),
    page.locator(".draw-card").boundingBox(),
  ]);
  // The draw comes first; setup is beside it, level with its top.
  expect(setupBox!.x).toBeGreaterThan(liveBox!.x + liveBox!.width);
  expect(setupBox!.y).toBeCloseTo(liveBox!.y, 0);
  await expect(page.locator(".draw-action-area")).not.toContainText(
    "ของรางวัลรอบถัดไป",
  );

  await expect(page.locator("main").getByText("แฮปปี้คริสต์มาส")).toHaveCount(0);
  await participants(page, 1, 1);
  const membersColor = page.getByLabel("สี Wristband สมาชิกคริสตจักร");
  const guestsColor = page.getByLabel("สี Wristband แขกผู้ร่วมงาน");
  await membersColor.selectOption("purple");
  await guestsColor.selectOption("orange");
  await page.getByRole("button", { name: "บันทึกจำนวนและสี" }).click();
  await expect(membersColor).toHaveValue("purple");
  const popup = page.waitForEvent("popup");
  await page
    .getByRole("link", { name: "เปิด Presentation จาก Live Draw" })
    .click();
  const screen = await popup;
  await expect(screen.getByRole("banner")).toHaveCount(0);
  await expect(screen.getByText("สิทธิ์คงเหลือ")).toHaveCount(0);
  const history = screen.getByRole("complementary", {
    name: "รางวัลที่ประกาศแล้ว",
  });
  const previewHistory = page.getByRole("complementary", {
    name: "รางวัลที่ประกาศแล้ว",
  });
  // The ribbon starts hidden; the Admin switches it on.
  const ribbonSwitch = page.getByRole("switch", {
    name: "แสดงบน Presentation",
  });
  await expect(ribbonSwitch).toHaveAttribute("aria-checked", "false");
  await expect(screen.locator(".draw-display")).toBeVisible();
  await expect(history).toHaveCount(0);
  await ribbonSwitch.click();
  await expect(ribbonSwitch).toHaveAttribute("aria-checked", "true");
  await expect(history.getByText("ยังไม่มีรางวัลที่ประกาศ")).toBeVisible();
  // The Admin list starts folded; its heading opens it.
  const winnersToggle = previewHistory.getByRole("button", {
    name: "รางวัลที่ประกาศแล้ว",
  });
  await expect(winnersToggle).toHaveAttribute("aria-expanded", "false");
  await expect(previewHistory.getByText("ยังไม่มีรางวัลที่ประกาศ")).toBeHidden();
  await winnersToggle.click();
  await expect(winnersToggle).toHaveAttribute("aria-expanded", "true");
  await expect(previewHistory.getByText("ยังไม่มีรางวัลที่ประกาศ")).toBeVisible();
  await expect(page.locator(".history-card")).toHaveCount(0);
  await expect(page.locator(".draw-card .presentation-history")).toHaveCount(0);
  const [stageBox, historyBox, previewBox, drawBox, previewHistoryBox] =
    await Promise.all([
      screen.locator(".draw-display").boundingBox(),
      history.boundingBox(),
      page.locator(".admin-preview").boundingBox(),
      page.locator(".draw-card").boundingBox(),
      previewHistory.boundingBox(),
    ]);
  // Presentation: the stage reaches the screen's edges, the winners ribbon under it.
  expect(stageBox).toMatchObject({
    x: 0,
    y: 0,
    width: screen.viewportSize()!.width,
  });
  expect(historyBox!.y).toBeGreaterThan(stageBox!.y + stageBox!.height);
  expect(historyBox!.width).toBeLessThan(stageBox!.width);
  // The scenery goes on behind the ribbon, down to the foot of the screen.
  const scenery = await screen.locator(".stage-backdrop").boundingBox();
  expect(scenery!.height).toBeCloseTo(screen.viewportSize()!.height, 0);
  expect(previewBox!.height).toBeLessThan(stageBox!.height);
  expect(previewHistoryBox!.x).toBeGreaterThan(drawBox!.x + drawBox!.width);
  // Winners sit under setup and end level with the draw card.
  expect(previewHistoryBox!.y + previewHistoryBox!.height).toBeCloseTo(
    drawBox!.y + drawBox!.height,
    0,
  );

  await expect(page.getByLabel("ชื่อของรางวัล")).toHaveCount(0);
  const submitRow = page.locator(".draw-submit-row");
  const duration = submitRow.getByRole("spinbutton", {
    name: "ระยะเวลาแอนิเมชัน",
  });
  const timingToggle = submitRow.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" });
  await expect(
    submitRow.getByRole("button", { name: "จับรางวัล", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("สุ่มจากผู้ที่ยังไม่ได้รับรางวัล", { exact: true }),
  ).toHaveCount(0);
  await timingToggle.click();
  await duration.fill("0");
  await expect(
    page.getByRole("button", { name: "จับรางวัล", exact: true }),
  ).toBeDisabled();
  await duration.press("Escape");
  await expect(duration).toBeHidden();
  await expect(timingToggle).toBeFocused();
  await expect(
    submitRow.getByRole("button", { name: "จับรางวัล", exact: true }),
  ).toBeEnabled();
  await timingToggle.click();
  await duration.fill("0.5");
  await expect(duration).toHaveAttribute("aria-invalid", "false");
  await duration.fill("2.125");
  await duration.press("Enter");
  await expect(page.getByText("บันทึกระยะเวลา 2.125 วินาทีแล้ว")).toBeVisible();
  await page.reload();
  await expect(timingToggle).toHaveText("2.125 วิ");
  // A reload folds the winners list again.
  await expect(winnersToggle).toHaveAttribute("aria-expanded", "false");
  await winnersToggle.click();
  await timingToggle.click();
  await expect(duration).toHaveValue("2.125");
  await expect(membersColor).toHaveValue("purple");
  await expect(guestsColor).toHaveValue("orange");

  await page.getByRole("button", { name: /^Members\s*\(/ }).click();
  await page.getByRole("button", { name: "จับรางวัล", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const { pending } = JSON.parse(
          localStorage.getItem("noel-church-lucky-draw-v1")!,
        );
        return pending && pending.revealAt - Date.parse(pending.award.drawnAt);
      }),
    )
    // Never sooner; a scene with a length of its own (ownDrawMs) runs on.
    .toBeGreaterThanOrEqual(2125);
  // The first winner stands on the stage, so the ribbon has nothing earlier yet.
  await expect(history.getByText("ยังไม่มีรางวัลก่อนหน้า")).toBeVisible();
  await expect(previewHistory.getByRole("listitem")).toHaveCount(1);
  const winnerNumber = screen.getByTestId("winning-number");
  await expect(winnerNumber).toHaveAttribute("data-band", "purple");
  await expect(winnerNumber).toBeVisible();
  await expect(winnerNumber).toHaveText("001");
  await expect(screen.getByText("A LITTLE CHRISTMAS MIRACLE")).toHaveCount(0);
  await expect(winnerNumber).toHaveCSS("color", "rgb(255, 244, 220)");
  const purple = "rgb(117, 79, 147)";
  await expect(winnerNumber).toHaveCSS("background-color", purple);
  const adminNumber = preview(page).getByTestId("winning-number");
  await expect(adminNumber).toHaveCSS("background-color", purple);
  await expect(adminNumber).toHaveCSS("color", "rgb(255, 244, 220)");
  await expect(adminNumber).toHaveText(await winnerNumber.innerText());
  await expect(
    page.locator(".participant-color-preview .award-number").first(),
  ).toHaveCSS("background-color", purple);
  await expect(
    screen.locator(".winner-color-bar, .winner-color-label"),
  ).toHaveCount(0);
  await expect(screen.locator(".display-center .wristband")).toHaveCount(0);
  await membersColor.selectOption("green");
  await page.getByRole("button", { name: "บันทึกจำนวนและสี" }).click();
  await expect(membersColor).toHaveValue("green");
  await expect(winnerNumber).toHaveAttribute("data-band", "purple");

  await page.getByRole("button", { name: /^Guests\s*\(/ }).click();
  await draw(page);
  // The ribbon leaves out round 2, which is on the stage.
  await expect(history.getByRole("listitem")).toHaveCount(1);
  await expect(screen.getByText("ของขวัญคริสต์มาส")).toHaveCount(0);
  await expect(history.locator(".presentation-history-round")).toHaveText([
    "รอบที่ 1",
  ]);
  await expect(
    previewHistory.locator(".presentation-history-round"),
  ).toHaveText(["รอบที่ 2", "รอบที่ 1"]);
  await expect(previewHistory.locator(".award-number").first()).toHaveAttribute(
    "data-band",
    "orange",
  );
  await expect(
    history.getByRole("listitem").first().locator(".award-number"),
  ).toHaveAttribute("data-band", "purple");
  await expect(winnerNumber).toHaveAttribute("data-band", "orange");
  await screen.screenshot({ path: "test-results/presentation-rounds.png" });
  await page.getByRole("link", { name: "ประวัติผู้ได้รับรางวัล" }).click();
  await page.locator("tbody tr").first().getByRole("button").click();
  await page.getByRole("button", { name: "ยืนยันยกเลิกผล", exact: true }).click();
  // Round 1 is back on the stage and so leaves the ribbon.
  await expect(history.getByRole("listitem")).toHaveCount(0);
  await expect(history.getByText("ยังไม่มีรางวัลก่อนหน้า")).toBeVisible();
  await expect(history.getByText("Red gift")).toHaveCount(0);
  await expect(winnerNumber).toHaveAttribute("data-band", "purple");
  await page.getByRole("link", { name: "จับรางวัล", exact: true }).click();
  await expect(previewHistory.getByRole("listitem")).toHaveCount(1);
});

test("the Admin preview is the Presentation at its window's size", async ({
  page,
  context,
}) => {
  await participants(page, 20, 20);
  const frame = preview(page);
  await expect(
    frame.getByRole("heading", { name: "Happy Christmas" }),
  ).toBeVisible();
  // No controls of its own, and it takes no focus or clicks from the Admin.
  await expect(frame.getByRole("button")).toHaveCount(0);
  await page.getByRole("switch", { name: "แสดงบน Presentation" }).click();
  await draw(page);
  const screen = await context.newPage();
  await screen.setViewportSize({ width: 1280, height: 800 });
  await screen.goto("/presentation");
  const parts = [
    ".stage-backdrop",
    ".draw-display",
    ".result-card",
    ".round-corner",
    ".winners-strip",
  ].join();
  const layout = (p: Pick<typeof frame, "locator">) =>
    p.locator(parts).evaluateAll((all) =>
      all.map((e) => {
        const r = e.getBoundingClientRect();
        return [r.x, r.y, r.width, r.height].map(Math.round);
      }),
    );
  await expect(screen.locator(".result-card")).toBeVisible();
  await expect
    .poll(async () => JSON.stringify(await layout(frame)))
    .toBe(JSON.stringify(await layout(screen)));
  expect(await layout(screen)).toHaveLength(5);
  const box = (await page.locator(".preview-screen").boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(1280 / 800, 1);
  // Closed again, the preview goes back to the shape of a full HD projector.
  await screen.goto("about:blank");
  await expect
    .poll(async () => {
      const at = (await page.locator(".preview-screen").boundingBox())!;
      return at.width / at.height;
    })
    .toBeCloseTo(16 / 9, 1);

  // A trial plays in the preview only.
  await page.getByRole("button", { name: "กำหนดแอนิเมชัน" }).click();
  await page.locator(".trial-list button").first().click();
  await expect(frame.getByText(/^ทดลอง · /)).toBeVisible();
  await page.getByRole("button", { name: "ปิดหน้ากำหนดแอนิเมชัน" }).click();
  await expect(frame.getByText(/^ทดลอง · /)).toHaveCount(0);
});

test("the PowerPoint page jumps to a slide picked from the list, on every screen", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const list = page.getByRole("group", { name: "ภาพย่อทุกหน้า" });
  await expect(list.getByRole("button")).toHaveCount(46);
  await list.getByRole("button", { name: "ไปหน้า 27", exact: true }).click();
  for (const shown of [page, screen])
    await expect(shown.getByRole("img", { name: /^สไลด์ 27 / })).toBeVisible();
  // Going on from a picked page: the button that was pressed does not take the key.
  await page.keyboard.press("Space");
  await expect(screen.getByRole("img", { name: /^สไลด์ 28 / })).toBeVisible();
  await expect(
    list.getByRole("button", { name: "ไปหน้า 28", exact: true }),
  ).toBeInViewport();
});

test("nothing pressed on the Presentation turns its slides: only the Admin does", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  await expect(screen.locator(".slides-layer")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "ไปหน้า 3", exact: true }).click();
  const third = screen.getByRole("img", { name: /^สไลด์ 3 / });
  await expect(third).toBeVisible();
  await screen.bringToFront();
  await third.click();
  for (const key of ["ArrowRight", "ArrowLeft", "PageDown", "Space", "End"])
    await screen.keyboard.press(key);
  // A turn would reach the Admin within this time.
  await screen.waitForTimeout(500);
  await expect(third).toBeVisible();
  await expect(page.getByLabel("หน้าที่แสดง")).toHaveText("3 / 46");
  await page.bringToFront();
  await page.keyboard.press("ArrowRight");
  await expect(screen.getByRole("img", { name: /^สไลด์ 4 / })).toBeVisible();
});

test("slides are rearranged, hidden, added and rewritten without turning the Presentation", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const onScreen = (name: RegExp) => screen.getByRole("img", { name });
  await expect(onScreen(/^สไลด์ 1 จาก 46$/)).toBeVisible();
  await page.getByRole("button", { name: "แก้ไขสไลด์" }).click();
  const thumb = (n: number) =>
    page.getByRole("button", { name: `เลือกหน้า ${n}`, exact: true });
  await thumb(3).click();
  await page.getByRole("button", { name: "เพิ่มหน้าใหม่" }).click();
  await expect(onScreen(/^สไลด์ 1 จาก 47$/)).toBeVisible();
  const words = page.getByRole("textbox", { name: "ข้อความ" });
  await expect(words).toBeFocused();
  // The arrow keys belong to the text here.
  await page.keyboard.type("ขอบคุณ");
  await page.keyboard.press("ArrowRight");
  await thumb(4).dragTo(thumb(2), { targetPosition: { x: 80, y: 8 } });
  await expect(page.getByRole("heading", { name: "หน้า 2" })).toBeVisible();
  await thumb(3).click();
  await page.getByRole("button", { name: "ซ่อนหน้านี้" }).click();
  await page.getByRole("button", { name: "แก้ไขเสร็จแล้ว" }).click();
  await expect(onScreen(/^สไลด์ 1 จาก 47$/)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(onScreen(/^สไลด์ 2 /)).toBeVisible();
  await expect(screen.locator(".slide-layer.is-shown")).toContainText("ขอบคุณ");
  await page.keyboard.press("ArrowRight");
  await expect(onScreen(/^สไลด์ 4 /)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("หน้าที่แสดง")).toHaveText("4 / 47");
});

test("a slide is copied and pasted with the keys while the slides are edited", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  await page.getByRole("button", { name: "แก้ไขสไลด์" }).click();
  const thumbs = page.getByRole("button", { name: /^เลือกหน้า / });
  const thumb = (n: number) =>
    page.getByRole("button", { name: `เลือกหน้า ${n}`, exact: true });
  const words = page.getByRole("textbox", { name: "ข้อความ" }).first();
  await expect(thumbs).toHaveCount(46);
  // Nothing was copied yet.
  await page.keyboard.press("ControlOrMeta+v");
  await thumb(3).click();
  const copied = await words.inputValue();
  await page.keyboard.press("ControlOrMeta+c");
  await expect(page.getByText(/^คัดลอกหน้า 3 แล้ว/)).toBeVisible();
  await thumb(8).click();
  // Twice over: a pasted page does not take the keys into its text box.
  for (const [n, count] of [
    [9, 47],
    [10, 48],
  ]) {
    await page.keyboard.press("ControlOrMeta+v");
    await expect(
      page.getByRole("heading", { name: `หน้า ${n}` }),
    ).toBeVisible();
    await expect(thumbs).toHaveCount(count);
    await expect(words).toHaveValue(copied);
  }
  // In a text box the keys are the text's.
  await words.fill("ขอบคุณ");
  await words.selectText();
  await page.keyboard.press("ControlOrMeta+c");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ControlOrMeta+v");
  await expect(words).toHaveValue("ขอบคุณขอบคุณ");
  await expect(thumbs).toHaveCount(48);
});

test("a right click on a small picture copies, hides and deletes its page", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  const count = page.getByLabel("หน้าที่แสดง");
  const thumb = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const item = (name: string) => page.getByRole("menuitem", { name });
  await thumb("ไปหน้า 3").click({ button: "right" });
  // A page of the file cannot be deleted, and the arrow keys stay in the menu.
  await expect(item("ลบหน้านี้")).toBeDisabled();
  await page.keyboard.press("ArrowDown");
  await expect(item("ซ่อนหน้านี้")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await thumb("ไปหน้า 3").click({ button: "right" });
  await item("ทำสำเนา").click();
  await expect(count).toHaveText("1 / 47");
  await thumb("ไปหน้า 4").click({ button: "right" });
  await item("ซ่อนหน้านี้").click();
  await thumb("ไปหน้า 4 (ซ่อนอยู่)").click({ button: "right" });
  await expect(item("แสดงหน้านี้")).toBeVisible();
  await item("ลบหน้านี้").click();
  await expect(count).toHaveText("1 / 47");
  await item("กดอีกครั้งเพื่อลบ").click();
  await expect(count).toHaveText("1 / 46");
});

test("the Presentation fades between the draw and the slides in the same window", async ({
  page,
}) => {
  await page.goto("/");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const layer = screen.locator(".slides-layer");
  await expect(layer).toHaveCount(0);
  await page.getByRole("link", { name: "Powerpoint" }).click();
  await expect(layer).toHaveCSS("opacity", "1");
  await page.getByRole("link", { name: "จับรางวัล", exact: true }).click();
  await expect(layer).not.toHaveClass(/is-up/);
  await expect(layer).toHaveCount(0);
});

test("leaving the slides puts every screen on standby, from a result too", async ({
  page,
}) => {
  await page.goto("/");
  await participants(page, 5, 5);
  await draw(page);
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  await expect(screen.getByTestId("winning-number")).toBeVisible();
  await page.getByRole("link", { name: "Powerpoint" }).click();
  await expect(screen.locator(".slides-layer")).toHaveCSS("opacity", "1");
  await page.getByRole("link", { name: "จับรางวัล", exact: true }).click();
  await expect(page.getByRole("tab", { name: /หน้าพัก/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(screen.locator(".slides-layer")).toHaveCount(0);
  await expect(screen.getByRole("heading", { name: /^หน้าพัก/ })).toBeAttached();
  // From there the draw opens at its waiting scene, not on the last result.
  await page.getByRole("tab", { name: "จับรางวัล" }).click();
  for (const stage of [preview(page), screen]) {
    await expect(stage.locator(".draw-display.is-waiting")).toBeVisible();
    await expect(stage.getByTestId("winning-number")).toHaveCount(0);
  }
  // Within the draw page, the standby tab and back is the last result.
  await page.getByRole("tab", { name: /หน้าพัก/ }).click();
  await expect(screen.getByRole("heading", { name: /^หน้าพัก/ })).toBeAttached();
  await page.getByRole("tab", { name: "จับรางวัล" }).click();
  for (const stage of [preview(page), screen])
    await expect(stage.getByTestId("winning-number")).toBeVisible();
});

test("a window left on the slides does not cover a result drawn from another", async ({
  page,
}) => {
  await participants(page, 5, 5);
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const layer = screen.locator(".slides-layer");
  const other = await page.context().newPage();
  await other.goto("/#powerpoint");
  // Two windows draw their first slide at once, which a busy machine takes a while over.
  await expect(layer).toHaveCSS("opacity", "1", { timeout: 20000 });
  await draw(page);
  await expect(screen.locator(".winning-number[data-band]")).toHaveCount(1);
  // The slides used to come back here, once the draw was saved.
  await screen.waitForTimeout(1500);
  await expect(layer).toHaveCount(0);
  await expect(screen.getByTestId("winning-number")).toBeVisible();
  // Turning a page there asks for them again.
  await other.getByRole("button", { name: "ถัดไป" }).click();
  await expect(layer).toHaveCSS("opacity", "1");
  await expect(other.getByLabel("หน้าที่แสดง")).toHaveText(/^2 /);
});

test("the gift slides have a button to the draw's waiting scene, on the Admin alone", async ({
  page,
}) => {
  await page.goto("/");
  await participants(page, 5, 5);
  await draw(page);
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  await page.getByRole("link", { name: "Powerpoint" }).click();
  const toDraw = page.getByRole("button", { name: "ไปหน้าจับรางวัล" });
  for (const [n, there] of [
    [15, 0],
    [16, 1],
    [38, 1],
  ]) {
    await page
      .getByRole("button", { name: `ไปหน้า ${n}`, exact: true })
      .click();
    await expect(
      screen.getByRole("img", { name: new RegExp(`^สไลด์ ${n} `) }),
    ).toBeVisible();
    await expect(toDraw).toHaveCount(there);
    await expect(
      screen.getByRole("button", { name: "ไปหน้าจับรางวัล" }),
    ).toHaveCount(0);
  }
  await toDraw.click();
  await expect(page).toHaveURL(/#draw$/);
  await expect(screen.locator(".slides-layer")).toHaveCount(0);
  for (const stage of [preview(page), screen]) {
    await expect(stage.locator(".draw-display.is-waiting")).toBeVisible();
    await expect(stage.getByTestId("winning-number")).toHaveCount(0);
  }
});

test("each song has the page after its slide, played from the Admin", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const count = page.getByLabel("หน้าที่แสดง");
  const stage = (on: Page) =>
    on.locator(".slide-stage").getByTestId("performance-stage");
  const song = page.getByLabel("เพลงการแสดง");
  for (const [slide, name] of [
    [14, "I am a C"],
    [32, "Lift Up Your Voice"],
    [34, "Sleigh Ride"],
    [36, "Celebration"],
  ] as const) {
    await page
      .getByRole("button", { name: `ไปหน้า ${slide}`, exact: true })
      .click();
    await expect(stage(page)).toHaveCount(0);
    await page.getByRole("button", { name: "ไปหน้าการแสดง" }).click();
    await expect(count).toHaveText(`${slide + 1} / 46`);
    for (const on of [page, screen])
      await expect(stage(on)).toHaveAttribute("aria-label", new RegExp(name, "i"));
    // Nothing is heard until Play, and the Presentation has no controls.
    await expect(song).toHaveJSProperty("paused", true);
    await expect(screen.getByRole("button", { name: /เริ่มเพลง/ })).toHaveCount(0);
  }
  await page.getByRole("button", { name: /เริ่มเพลง/ }).click();
  await expect(song).toHaveJSProperty("paused", false);
  await expect(stage(screen)).not.toHaveAttribute("data-audio", "idle");
  // The middle of the picture pauses the song, and starts it again where it was.
  const middle = page.locator(".performance-play button");
  await middle.click();
  await expect(song).toHaveJSProperty("paused", true);
  await expect(middle).toContainText("เล่นต่อ");
  await middle.click();
  await expect(song).toHaveJSProperty("paused", false);
  await expect(middle).toContainText("หยุดชั่วคราว");
  await expect(screen.locator(".performance-play")).toHaveCount(0);
  // A press on the rest of the picture does not end the song; turning the page does.
  await page.locator(".slides-screen").click({ position: { x: 30, y: 30 } });
  await expect(count).toHaveText("37 / 46");
  await expect(song).toHaveJSProperty("paused", false);
  await page.keyboard.press("ArrowRight");
  await expect(count).toHaveText("38 / 46");
  await expect(song).toHaveJSProperty("paused", true);
  await expect(stage(screen)).toHaveCount(0);
  await expect(screen.locator(".slide-layer.is-shown")).toHaveCount(1);
  // Off to the draw: standby, as from any other page.
  await page.keyboard.press("ArrowLeft");
  await page.getByRole("button", { name: /เริ่มเพลง/ }).click();
  await page.getByRole("link", { name: "จับรางวัล", exact: true }).click();
  await expect(song).toHaveJSProperty("paused", true);
  await expect(screen.getByRole("heading", { name: /^หน้าพัก/ })).toBeAttached();
});

test("an uploaded PowerPoint file takes the place of the bundled one on every screen", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const count = page.getByLabel("หน้าที่แสดง");
  await page.keyboard.press("ArrowRight");
  await expect(count).toHaveText("2 / 46");
  const chooser = page.getByLabel("ไฟล์ PowerPoint", { exact: true });
  await chooser.setInputFiles({
    name: "ผิด.pptx",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("not a slide show"),
  });
  await expect(page.getByRole("alert")).toContainText("เปิดไฟล์นี้ไม่ได้");
  await expect(count).toHaveText("2 / 46");
  await chooser.setInputFiles({
    name: "งานใหม่.pptx",
    mimeType: "application/octet-stream",
    buffer: readFileSync("src/assets/christmas-slides.pptx"),
  });
  await expect(page.getByTitle("งานใหม่.pptx")).toBeVisible();
  // The songs' own pages come with the bundled deck only.
  await expect(count).toHaveText("1 / 42");
  await screen.reload();
  await expect(screen.locator(".slide-layer.is-shown")).toContainText(
    "คริสตจักรธนบุรี",
  );
  await expect(screen.locator(".slide-stage .slide-backdrop")).toBeVisible();
  await page.getByRole("button", { name: "แก้ไขสไลด์" }).click();
  await page.getByRole("button", { name: "เอาไฟล์ที่อัปโหลดออก" }).click();
  await page.getByRole("button", { name: /^กดอีกครั้ง/ }).click();
  await expect(page.getByTitle("งานใหม่.pptx")).toHaveCount(0);
  await expect(count).toHaveText("1 / 46");
});

test("a slide is dragged to another place while the show goes on", async ({
  page,
}) => {
  await page.goto("/#powerpoint");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const shown = screen.locator(".slide-layer.is-shown");
  await expect(shown).toContainText("คริสตจักรธนบุรี");
  const thumb = (n: number) =>
    page.getByRole("button", { name: `ไปหน้า ${n}`, exact: true });
  await thumb(1).dragTo(thumb(3), { targetPosition: { x: 80, y: 80 } });
  // The page on the screen stays, wherever it goes.
  await expect(
    screen.getByRole("img", { name: /^สไลด์ 3 จาก 46$/ }),
  ).toBeVisible();
  await expect(shown).toContainText("คริสตจักรธนบุรี");
  await page.keyboard.press("Home");
  await expect(shown).toContainText("อธิษฐานเปิด");
});

test("refreshing the Admin refreshes the Presentation, which stays in full screen", async ({
  page,
}) => {
  await page.goto("/");
  const screen = await page.context().newPage();
  await screen.goto("/presentation");
  const stage = screen.locator(".presentation-shell");
  // Gone once the page is built anew.
  const mark = () => stage.evaluate((el) => el.setAttribute("data-old", ""));
  await mark();
  await page.reload();
  await expect(stage).toBeVisible();
  await expect(stage).not.toHaveAttribute("data-old");
  await screen.getByRole("button", { name: "ขยายเต็มจอ" }).click();
  const full = () => screen.evaluate(() => !!document.fullscreenElement);
  await expect.poll(full).toBe(true);
  await mark();
  await page.reload();
  await expect(stage).not.toHaveAttribute("data-old");
  expect(await full()).toBe(true);
  // Opening the Admin anew is not a refresh.
  await mark();
  await page.goto("/#powerpoint");
  await (await page.context().newPage()).goto("/");
  await expect(stage).toHaveAttribute("data-old");
});

test("the Admin's preview is loaded once and comes back as it was", async ({
  page,
}) => {
  const frame = page.locator(".admin-preview iframe.is-ready");
  const mark = () =>
    frame.evaluate((f: HTMLIFrameElement) => f.contentWindow!.name);
  await participants(page, 5, 5);
  await expect(frame).toHaveCount(1);
  await frame.evaluate((f: HTMLIFrameElement) => {
    f.contentWindow!.name = "first";
  });
  const parked = page.locator(".preview-parked.is-resting iframe");
  for (const name of ["ประวัติผู้ได้รับรางวัล", "Powerpoint"]) {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(parked).toHaveCount(1);
    await page.getByRole("link", { name: "จับรางวัล", exact: true }).click();
    // Leaving the slides puts every screen on standby.
    if (name === "Powerpoint")
      await page.getByRole("tab", { name: "จับรางวัล" }).click();
    await expect(frame).toHaveCount(1);
    expect(await mark()).toBe("first");
  }
  // It has followed what was saved meanwhile, and still plays the draw.
  await draw(page);
});
