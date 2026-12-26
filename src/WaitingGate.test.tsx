import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { OPENING_MS } from "./drawShow/useDrawShow";
import { WaitingGate } from "./WaitingGate";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const first = "Let the giving begin";
const next = "The giving goes on";

it("waits at the gate first, and by the great tree once a round is drawn", () => {
  const { rerender, container } = render(<WaitingGate waiting again={false} />);
  expect(screen.getByText(first)).toBeTruthy();
  expect(container.querySelector(".is-again")).toBeNull();
  rerender(<WaitingGate waiting again />);
  expect(screen.getByText(next)).toBeTruthy();
  expect(screen.queryByText(first)).toBeNull();
  // Every round cancelled or cleared: the first draw is ahead again.
  rerender(<WaitingGate waiting again={false} />);
  expect(screen.getByText(first)).toBeTruthy();
});

it("leaves by the scene it waited in, also when its result is in early", () => {
  const { rerender, container } = render(<WaitingGate waiting again={false} />);
  rerender(<WaitingGate waiting={false} again={false} />);
  rerender(<WaitingGate waiting={false} again />);
  expect(container.querySelector(".is-leaving:not(.is-again)")).toBeTruthy();
  expect(screen.getByText(first)).toBeTruthy();
  act(() => void vi.advanceTimersByTime(OPENING_MS));
  expect(container.firstChild).toBeNull();
});
