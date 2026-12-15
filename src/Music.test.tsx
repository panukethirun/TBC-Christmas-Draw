import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useAdminMusic } from "./Music";

function Music({ admin = true }: { admin?: boolean }) {
  const music = useAdminMusic(admin);
  return (
    <>
      {music.audio}
      <button onClick={music.startPresentation}>เปิด Presentation</button>
      <button onClick={music.toggle}>สลับเพลง</button>
    </>
  );
}

beforeEach(() => {
  localStorage.removeItem("noel-music-enabled");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(new Blob(["audio"]))),
  );
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test-track");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(
    async function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event("playing"));
    },
  );
});

afterEach(() => {
  cleanup();
  localStorage.removeItem("noel-music-enabled");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("starts the local loop only when the operator opens Presentation", async () => {
  await act(async () => {
    render(<Music />);
  });
  const track = screen.getByLabelText("Jingle Bell Rock");
  expect(track).toHaveProperty("loop", true);
  expect(track).toHaveAttribute("src", "blob:test-track");
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "เปิด Presentation" }));
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
});

it("respects the saved off preference when opening Presentation", async () => {
  localStorage.setItem("noel-music-enabled", "off");
  await act(async () => {
    render(<Music />);
  });
  fireEvent.click(screen.getByRole("button", { name: "เปิด Presentation" }));
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "สลับเพลง" }));
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
  expect(localStorage.getItem("noel-music-enabled")).toBe("on");
});

it("mounts the local player only on Admin", async () => {
  const view = render(<Music admin={false} />);
  expect(screen.queryByLabelText("Jingle Bell Rock")).toBeNull();
  await act(async () => {
    view.rerender(<Music />);
  });
  expect(screen.getByLabelText("Jingle Bell Rock")).toBeInTheDocument();
});
