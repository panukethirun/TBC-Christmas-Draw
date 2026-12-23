import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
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

it("tries out an animation on the preview without saving anything", async () => {
  await transact(() => ({ ...initialState(), counts: { red: 5, blue: 5 } }));
  const saved = localStorage.getItem(STORAGE_KEY);
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "ทดลอง Animation" }));
  fireEvent.click(screen.getByRole("button", { name: "กล่องของขวัญ" }));
  await act(async () => vi.advanceTimersByTimeAsync(5000));
  expect(screen.getByText("ทดลอง · กล่องของขวัญ")).toBeInTheDocument();
  expect(screen.getByTestId("winning-number")).toHaveAttribute("data-band");
  fireEvent.click(screen.getByRole("button", { name: "3 เบอร์" }));
  fireEvent.click(screen.getByRole("button", { name: "กองของขวัญ" }));
  await act(async () => vi.advanceTimersByTimeAsync(5000));
  expect(screen.getAllByTestId("winning-number")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "ปิดการทดลอง" }));
  expect(screen.queryByTestId("winning-number")).toBeNull();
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

it("dims the Admin along with the Presentation", async () => {
  await transact(() => ({ ...initialState(), counts: { red: 5, blue: 5 } }));
  const { container } = render(<App />);
  expect(container.querySelector(".screen-dim")).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "ความสว่าง Presentation 100%" }),
  );
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "60%" }));
  });
  expect(container.querySelector(".app-shell > .screen-dim")).toHaveStyle({
    opacity: "0.4",
  });
});
