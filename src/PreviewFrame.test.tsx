import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { beginDraw, finishDraw, initialState, STORAGE_KEY } from "./domain";
import { parseScreenSize } from "./PreviewFrame";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

it("falls back to full HD without a usable Presentation size", () => {
  const hd = { width: 1920, height: 1080 };
  expect(parseScreenSize("1280x800")).toEqual({ width: 1280, height: 800 });
  expect(parseScreenSize(null)).toEqual(hd);
  expect(parseScreenSize("0x0")).toEqual(hd);
  expect(parseScreenSize("wide")).toEqual(hd);
});

it("shows the Admin's trial in the frame, saving nothing", async () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...initialState(), counts: { red: 5, blue: 5 } }),
  );
  const saved = localStorage.getItem(STORAGE_KEY);
  window.history.replaceState(null, "", "/presentation?preview");
  vi.resetModules();
  const { default: App } = await import("./App");
  render(<App />);
  expect(screen.queryByRole("button")).toBeNull();
  const drawn = beginDraw({
    ...initialState(),
    counts: { red: 5, blue: 5 },
    groupSize: 3,
  });
  const tell = (trial: unknown, stageKey: number) =>
    act(async () => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data: { type: "noel-preview-trial", trial, stageKey },
          origin: window.location.origin,
          source: window,
        }),
      );
    });
  const state = finishDraw(drawn, drawn.pending!.revealAt);
  await tell({ name: "กองของขวัญ", state }, 0);
  expect(screen.getByText("ทดลอง · กองของขวัญ")).toBeInTheDocument();
  expect(screen.getAllByTestId("winning-number")).toHaveLength(3);
  await tell(null, 1);
  expect(screen.queryByTestId("winning-number")).toBeNull();
  expect(localStorage.getItem(STORAGE_KEY)).toBe(saved);
});

it("counts the prizes drawn on the stage's plaque, not the rounds", async () => {
  const drawn = beginDraw({
    ...initialState(),
    counts: { red: 5, blue: 5 },
    groupSize: 3,
  });
  const done = finishDraw(drawn, drawn.pending!.revealAt);
  const [first, ...others] = done.awards;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...done,
      awards: [{ ...first, voidedAt: new Date().toISOString() }, ...others],
    }),
  );
  window.history.replaceState(null, "", "/presentation");
  vi.resetModules();
  const { default: App } = await import("./App");
  render(<App />);
  expect(document.querySelector(".round-label")).toHaveTextContent(
    "จับไปแล้ว 2 รางวัล",
  );
});
