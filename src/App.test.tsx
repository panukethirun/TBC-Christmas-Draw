import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "./App";
import type { Trial } from "./AnimationTrial";
import { ANIMATIONS, ownDrawMs } from "./drawShow/engine";
import { OPENING_MS } from "./drawShow/useDrawShow";
import {
  beginDraw,
  cancelAward,
  initialState,
  parseState,
  STORAGE_KEY,
} from "./domain";
import { transact } from "./store";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each(["focus", "pageshow", "visibilitychange"])(
  "resumes a suspended draw on %s and reveals the saved winner exactly once",
  async (event) => {
    const reserved = beginDraw({
      ...initialState(),
      counts: { red: 1, blue: 1 },
      mode: "members",
    });
    await transact(() => reserved);
    window.history.replaceState(null, "", "/presentation");
    render(<App />);
    const resume = () => {
      const target = event === "visibilitychange" ? document : window;
      target.dispatchEvent(new Event(event));
    };
    const read = () => parseState(localStorage.getItem(STORAGE_KEY)!);
    vi.setSystemTime(reserved.pending!.revealAt - 10);
    await act(async () => {
      resume();
    });
    expect(read().awards).toHaveLength(0);
    vi.setSystemTime(reserved.pending!.revealAt + 60000);
    await act(async () => {
      resume();
      resume();
    });
    expect(screen.getByTestId("winning-number")).toHaveAttribute(
      "data-band",
      "orange",
    );
    await act(async () => vi.advanceTimersByTimeAsync(5000));
    expect(read().awards).toEqual([reserved.pending!.award]);
    expect(read().pending).toBeNull();
  },
);

it("sends a trial to the preview without saving anything", async () => {
  await transact(() => ({ ...initialState(), counts: { red: 5, blue: 5 } }));
  const saved = localStorage.getItem(STORAGE_KEY);
  render(<App />);
  const frame = screen.getByTitle<HTMLIFrameElement>("ตัวอย่างจอ Presentation");
  const sent = vi.spyOn(frame.contentWindow!, "postMessage");
  const trial = () =>
    (sent.mock.lastCall as unknown as [{ trial: Trial | null }])[0].trial;
  fireEvent(
    window,
    new MessageEvent("message", {
      data: { type: "noel-preview-ready" },
      origin: window.location.origin,
      source: frame.contentWindow,
    }),
  );
  expect(trial()).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "กำหนดแอนิเมชัน" }));
  fireEvent.click(screen.getByRole("button", { name: "กล่องของขวัญ" }));
  expect(trial()).toMatchObject({ name: "กล่องของขวัญ" });
  expect(trial()!.state.pending).not.toBeNull();
  await act(async () => vi.advanceTimersByTimeAsync(5000));
  expect(trial()!.state.pending).toBeNull();
  expect(trial()!.state.awards).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "3 เบอร์" }));
  fireEvent.click(screen.getByRole("button", { name: "กองของขวัญ" }));
  await act(async () => vi.advanceTimersByTimeAsync(5000));
  expect(trial()!.state.awards).toHaveLength(4);
  fireEvent.click(screen.getByRole("button", { name: "ปิดหน้ากำหนดแอนิเมชัน" }));
  expect(trial()).toBeNull();
  expect(localStorage.getItem(STORAGE_KEY)).toBe(saved);
});

it("keeps a duration of its own for each number of winners", async () => {
  await transact(() => ({ ...initialState(), counts: { red: 5, blue: 5 } }));
  render(<App />);
  const clock = screen.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" });
  const pick = async (size: number) => {
    fireEvent.click(screen.getByRole("button", { name: /^จำนวนรางวัลต่อรอบ/ }));
    fireEvent.click(screen.getByRole("button", { name: `${size} เบอร์` }));
    await act(async () => vi.advanceTimersByTimeAsync(0));
  };
  expect(clock).toHaveTextContent("1.5 วิ");
  await pick(2);
  expect(clock).toHaveTextContent("3.2 วิ");
  fireEvent.click(clock);
  const seconds = screen.getByLabelText(/^ระยะเวลาแอนิเมชัน/);
  fireEvent.change(seconds, { target: { value: "2.5" } });
  fireEvent.blur(seconds);
  await act(async () => vi.advanceTimersByTimeAsync(0));
  await pick(5);
  expect(clock).toHaveTextContent("5 วิ");
  await pick(1);
  expect(clock).toHaveTextContent("1.5 วิ");
  await pick(2);
  expect(clock).toHaveTextContent("2.5 วิ");
});

it("picks one of the special prizes, each at the length of its scene", async () => {
  await transact(() => ({ ...initialState(), counts: { red: 5, blue: 5 } }));
  render(<App />);
  const group = (name: string) =>
    screen.getByRole("button", { name: new RegExp(`^${name} \\(`) });
  const clock = screen.getByRole("button", { name: "ตั้งเวลาแอนิเมชัน" });
  for (const [prize, id] of [
    [1, "lumiGrand"],
    [2, "stageLights"],
    [3, "grandFireworks"],
  ] as const) {
    fireEvent.click(screen.getByRole("button", { name: /^จำนวนรางวัลต่อรอบ/ }));
    const scene = ANIMATIONS.findIndex((a) => a.id === id);
    const choice = screen.getByRole("button", {
      name: new RegExp(`^รางวัลพิเศษ ${prize}`),
    });
    expect(choice).toHaveTextContent(ANIMATIONS[scene].name);
    fireEvent.click(choice);
    await act(async () => vi.advanceTimersByTimeAsync(0));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).special).toBe(prize);
    screen.getByRole("button", { name: `จับรางวัลพิเศษ ${prize}` });
    expect(clock).toHaveTextContent(`${ownDrawMs(scene) / 1000} วิ`);
    expect(clock).toBeDisabled();
    // Guests alone, with the other groups out of reach.
    expect(group("Guests")).toHaveAttribute("aria-pressed", "true");
    expect(group("All")).toBeDisabled();
    expect(group("Members")).toBeDisabled();
  }
  fireEvent.click(screen.getByRole("button", { name: /^จำนวนรางวัลต่อรอบ/ }));
  fireEvent.click(screen.getByRole("button", { name: "1 เบอร์" }));
  await act(async () => vi.advanceTimersByTimeAsync(0));
  expect(group("All")).toHaveAttribute("aria-pressed", "true");
  expect(group("Members")).toBeEnabled();
});

it("ticks scenes off for real draws, always keeping one", async () => {
  await transact(() => ({ ...initialState(), counts: { red: 5, blue: 5 } }));
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "กำหนดแอนิเมชัน" }));
  const saved = () => parseState(localStorage.getItem(STORAGE_KEY)!);
  const tick = async (box: HTMLElement) => {
    fireEvent.click(box);
    await act(async () => vi.advanceTimersByTimeAsync(0));
  };
  await tick(screen.getByRole("checkbox", { name: /^ใช้ กล่องของขวัญ ใน/ }));
  expect(saved().scenesOff).toEqual({ single: ["gift"], group: [] });
  fireEvent.click(screen.getByRole("button", { name: "2 เบอร์" }));
  const boxes = screen.getAllByRole("checkbox", { name: /^ใช้ / });
  for (const box of boxes) await tick(box);
  expect(saved().scenesOff.group).toHaveLength(boxes.length - 1);
  expect(boxes.at(-1)).toBeDisabled();
  await tick(screen.getByRole("button", { name: "เลือกทั้งหมด" }));
  expect(saved().scenesOff).toEqual({ single: ["gift"], group: [] });
  // The scenes of the special prize are not drawn by lot, so there is nothing to tick.
  fireEvent.click(screen.getByRole("button", { name: "รางวัลพิเศษ" }));
  expect(screen.queryAllByRole("checkbox", { name: /^ใช้ / })).toHaveLength(0);
});

it("dims the Presentation or the Admin, whichever is picked", async () => {
  await transact(() => ({ ...initialState(), counts: { red: 5, blue: 5 } }));
  const { container } = render(<App />);
  expect(container.querySelector(".screen-dim")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /^ความสว่าง Admin 100%/ }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "60%" }));
  });
  expect(parseState(localStorage.getItem(STORAGE_KEY)!)).toMatchObject({
    brightness: 60,
    adminBrightness: 100,
  });
  expect(container.querySelector(".screen-dim")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Admin" }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "60%" }));
  });
  expect(container.querySelector(".app-shell > .screen-dim")).toHaveStyle({
    opacity: "0.4",
  });
});

it("waits at the gate until the first draw begins, and again once it is cancelled", async () => {
  const waiting = { ...initialState(), counts: { red: 5, blue: 5 } };
  await transact(() => waiting);
  window.history.replaceState(null, "", "/presentation");
  render(<App />);
  const words = "ช่วงเวลาจับรางวัลกำลังจะเริ่มขึ้น";
  expect(screen.getByText(words)).toBeVisible();
  expect(screen.queryByTestId("winning-number")).toBeNull();
  const reserved = beginDraw({ ...waiting, mode: "members" });
  await act(async () => {
    await transact(() => reserved);
  });
  await act(async () => vi.advanceTimersByTimeAsync(OPENING_MS));
  expect(screen.queryByText(words)).toBeNull();
  const drawn = {
    ...reserved,
    pending: null,
    awards: [reserved.pending!.award],
  };
  await act(async () => {
    await transact(() => drawn);
  });
  expect(screen.queryByText(words)).toBeNull();
  await act(async () => {
    await transact((s) => cancelAward(s, drawn.awards[0].id));
  });
  expect(screen.getByText(words)).toBeVisible();
});
