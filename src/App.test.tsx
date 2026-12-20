import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "./App";
import { beginDraw, initialState, parseState, STORAGE_KEY } from "./domain";
import { transact } from "./store";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  localStorage.clear();
});

afterEach(() => {
  cleanup();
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
