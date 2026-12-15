import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  beginDraw,
  finishDraw,
  initialState,
  parseState,
  setCounts,
  STORAGE_KEY,
} from "./domain";

beforeEach(async () => {
  localStorage.clear();
  vi.resetModules();
});

describe("storage transactions", () => {
  it("serializes concurrent draws and persists only one reservation", async () => {
    const { transact } = await import("./store");
    await transact((s) => setCounts(s, { red: 2, blue: 2 }));
    const results = await Promise.allSettled([
      transact((s) => beginDraw(s, 1000)),
      transact((s) => beginDraw(s, 1000)),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((r) => r.status === "rejected")).toHaveLength(1);
    const saved = parseState(localStorage.getItem(STORAGE_KEY)!);
    expect(saved.pending).not.toBeNull();
    expect(saved.awards).toHaveLength(0);
  });
  it("finalizes once when two screens reveal a draw simultaneously", async () => {
    const { transact } = await import("./store");
    await transact((s) => beginDraw(setCounts(s, { red: 1, blue: 0 }), 0));
    await Promise.all([
      transact((s) => finishDraw(s, 99999)),
      transact((s) => finishDraw(s, 99999)),
    ]);
    expect(parseState(localStorage.getItem(STORAGE_KEY)!).awards).toHaveLength(
      1,
    );
  });
  it("preserves corrupt data until an explicit reset", async () => {
    localStorage.setItem(STORAGE_KEY, "{broken");
    const { transact } = await import("./store");
    await expect(
      transact((s) => setCounts(s, { red: 1, blue: 1 })),
    ).rejects.toThrow("อ่านข้อมูลเดิมไม่ได้");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("{broken");
    await transact(() => initialState(), true);
    expect(parseState(localStorage.getItem(STORAGE_KEY)!)).toEqual(
      initialState(),
    );
  });
  it("leaves the prior state intact when persistence fails", async () => {
    const { transact } = await import("./store");
    await transact((s) => setCounts(s, { red: 1, blue: 0 }));
    const before = localStorage.getItem(STORAGE_KEY);
    const spy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementationOnce(() => {
        throw new DOMException("Full", "QuotaExceededError");
      });
    await expect(transact((s) => beginDraw(s))).rejects.toThrow("บันทึกข้อมูลไม่ได้");
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
    spy.mockRestore();
  });
  it("reads the latest persisted state instead of a stale in-memory snapshot", async () => {
    const { transact } = await import("./store");
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(setCounts(initialState(), { red: 0, blue: 1 })),
    );
    await transact((s) => beginDraw(s, 0));
    expect(
      parseState(localStorage.getItem(STORAGE_KEY)!).pending!.award.color,
    ).toBe("blue");
  });
});
