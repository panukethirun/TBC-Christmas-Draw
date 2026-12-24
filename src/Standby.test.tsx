import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { sceneClass } from "./DrawScene";
import { Standby } from "./Standby";

it("changes the time of day without redrawing the scene", () => {
  const { container, rerender } = render(<Standby theme="day" />);
  const stable = container.querySelector(".sb-stable");
  expect(stable).toBeInTheDocument();
  expect(container.firstChild).not.toHaveClass("standby-starry");
  rerender(<Standby theme="night" />);
  expect(container.querySelector(".sb-stable")).toBe(stable);
  expect(container.firstChild).toHaveClass("standby-starry");
  expect(container.firstChild).not.toHaveClass("standby-snowy");
  rerender(<Standby theme="snow" />);
  expect(container.querySelector(".sb-stable")).toBe(stable);
  expect(container.firstChild).toHaveClass("standby-starry", "standby-snowy");
});

it("gives the draw screen the same theme", () => {
  expect(sceneClass({ theme: "day" })).toBe("");
  expect(sceneClass({ theme: "night" })).toBe("scene-night");
  expect(sceneClass({ theme: "snow" })).toBe("scene-night scene-snow");
});

it("hangs thirteen ornaments", () => {
  const { container } = render(<Standby theme="day" />);
  expect(container.querySelectorAll(".sb-ornament")).toHaveLength(13);
});
