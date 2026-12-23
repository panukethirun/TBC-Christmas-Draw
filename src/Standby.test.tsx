import { act, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { sceneClass } from "./DrawScene";
import { Standby } from "./Standby";

afterEach(() => vi.useRealTimers());
const scenes = (root: HTMLElement) =>
  [...root.querySelectorAll(".sb-scene")].map(
    (el) => el.className.match(/sb-scene-(\w+)/)![1],
  );

it("dissolves from one scene to the other and keeps one afterwards", () => {
  vi.useFakeTimers();
  const { container, rerender } = render(<Standby variant="stable" />);
  expect(scenes(container)).toEqual(["stable"]);
  rerender(<Standby variant="mangerSnow" />);
  expect(scenes(container)).toEqual(["stable", "manger"]);
  act(() => vi.advanceTimersByTime(2000));
  expect(scenes(container)).toEqual(["manger"]);
});

it("changes the time of day without redrawing the scene", () => {
  const { container, rerender } = render(<Standby variant="manger" />);
  const manger = container.querySelector(".sm-stable");
  expect(manger).toBeInTheDocument();
  rerender(<Standby variant="mangerStarry" />);
  expect(container.querySelector(".sm-stable")).toBe(manger);
  expect(container.firstChild).toHaveClass("standby-starry");
  expect(container.firstChild).not.toHaveClass("standby-snowy");
  rerender(<Standby variant="mangerSnow" />);
  expect(container.firstChild).toHaveClass("standby-starry", "standby-snowy");
});

it("gives the draw screen the manger's time of day", () => {
  const at = (standby: Parameters<typeof sceneClass>[0]["standby"]) =>
    sceneClass({ standby, drawTheme: true });
  expect(at("manger")).toBe("");
  expect(at("mangerStarry")).toBe("scene-night");
  expect(at("mangerSnow")).toBe("scene-night scene-snow");
});

it("hangs the ornaments either side of the star of Bethlehem", () => {
  const { container } = render(<Standby variant="manger" />);
  const at = [...container.querySelectorAll<HTMLElement>(".sb-ornament")].map(
    (el) => parseFloat(el.style.left),
  );
  expect(at).toHaveLength(12);
  // Mirrored round the middle, which is left clear.
  at.forEach((x, i) => expect(x + at[11 - i]!).toBeCloseTo(100));
  expect(at.every((x) => Math.abs(x - 50) >= 8)).toBe(true);
});

it("lays the redrawn scene out exactly as the first one", () => {
  const layout = (variant: "stable" | "redrawn") => {
    const { container, unmount } = render(<Standby variant={variant} />);
    const scene = container.querySelector(".sb-scene")!;
    const all = (from: Element, what: string, attribute: string) =>
      [...from.querySelectorAll(what)].map((el) => el.getAttribute(attribute));
    const found = {
      ornaments: all(scene, ".sb-ornament", "style"),
      pieces: all(scene, "div", "class"),
      // The shape of each picture; the redrawn stable has a finer grid.
      shapes: all(scene, "svg", "viewBox").map((box) => {
        const [, , width, height] = box!.split(" ").map(Number);
        return (width! / height!).toFixed(3);
      }),
      sparkles: all(container, ".sb-sparkle", "style"),
    };
    unmount();
    return found;
  };
  const first = layout("stable");
  expect(first.ornaments).toHaveLength(13);
  expect(layout("redrawn")).toEqual(first);
});
