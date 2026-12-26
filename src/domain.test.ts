import { describe, expect, it, vi } from "vitest";
import {
  activeAwards,
  awardBand,
  beginDraw,
  cancelAward,
  DRAW_DURATION,
  drawDurationFor,
  groupDrawMs,
  eligible,
  exportCSV,
  finishDraw,
  identity,
  initialState,
  latestRound,
  likeRoundOf,
  parseState,
  randomIndex,
  remaining,
  ribbonAwards,
  awardRounds,
  roundCount,
  setBandColors,
  setDrawDuration,
  setGroupSize,
  setScenesOn,
  setMode,
  setSpecial,
  setCounts,
  setPerformance,
  setBrightness,
  setShowAwards,
  setTheme,
  skipShow,
  SCENE_THEMES,
  openSlides,
  openGate,
  STANDBY_ID,
  turnSlide,
} from "./domain";
import { BUNDLED_DECK } from "./slideDeck";
import type { Award, DrawState, Mode } from "./domain";

const populated = (red = 4, blue = 3): DrawState =>
  setCounts(initialState(), { red, blue });
const draw = (s: DrawState, mode: Mode, index = 0) => {
  const rng = vi.fn(() => index);
  const left = remaining(s);
  if (mode === "all" && left.red > 0 && left.blue > 0)
    rng.mockReturnValueOnce(70);
  return finishDraw(beginDraw({ ...s, mode }, 1000, rng), 1000 + DRAW_DURATION);
};

describe("groups and fair selection", () => {
  it("persists group colors and keeps the color recorded for each award", () => {
    const before = populated(2, 1);
    const legacy = parseState(
      JSON.stringify({ ...before, bandColors: undefined }),
    );
    expect(legacy.bandColors).toEqual({ red: "orange", blue: "yellow" });
    const oldAward = draw(legacy, "members").awards[0];
    expect(awardBand({ ...oldAward, bandColor: undefined })).toBe("red");
    const s = setBandColors(draw(legacy, "members"), {
      red: "purple",
      blue: "orange",
    });
    const reloaded = parseState(JSON.stringify(s));
    const pending = beginDraw(reloaded, 1000, () => 0);
    expect(pending.pending?.award).toMatchObject({
      color: "red",
      number: 2,
      bandColor: "purple",
    });
    const changed = setBandColors(pending, { red: "green", blue: "orange" });
    const finished = finishDraw(changed, 1000 + DRAW_DURATION);
    expect(finished.awards.map(awardBand)).toEqual(["orange", "purple"]);
    expect(exportCSV(finished)).toContain('"สีม่วง"');
  });
  it("rejects using the same wristband color for both groups", () => {
    expect(() =>
      setBandColors(populated(), { red: "purple", blue: "purple" }),
    ).toThrow("ให้ต่างกัน");
  });
  it("starts independent numbering at one", () => {
    expect(eligible(populated(2, 2))).toEqual([
      { color: "red", number: 1 },
      { color: "red", number: 2 },
      { color: "blue", number: 1 },
      { color: "blue", number: 2 },
    ]);
  });
  it.each(["members", "guests", "all"] as const)(
    "draws every eligible person once in %s mode",
    (mode) => {
      let s = { ...populated(), mode };
      const n = mode === "members" ? 4 : mode === "guests" ? 3 : 7;
      for (let i = 0; i < n; i++) s = draw(s, mode);
      expect(activeAwards(s)).toHaveLength(n);
      expect(new Set(s.awards.map(identity)).size).toBe(n);
      if (mode !== "all")
        expect(
          s.awards.every(
            (a) => a.color === (mode === "members" ? "red" : "blue"),
          ),
        ).toBe(true);
      expect(() => beginDraw(s)).toThrow("ไม่มีสิทธิ์คงเหลือ");
    },
  );
  it.each([
    [10, 2],
    [2, 10],
  ])("gives Guests 70%% in All with %i Members and %i Guests", (red, blue) => {
    const s = populated(red, blue);
    const selected = Array.from({ length: 100 }, (_, roll) => {
      const rng = vi.fn().mockReturnValueOnce(roll).mockReturnValueOnce(0);
      return beginDraw(s, 0, rng).pending!.award.color;
    });
    expect(selected.filter((color) => color === "blue")).toHaveLength(70);
    expect(selected.filter((color) => color === "red")).toHaveLength(30);
  });
  it.each([
    [69, "blue", 2],
    [70, "red", 4],
  ] as const)(
    "selects every number in the group chosen by roll %i",
    (roll, color, count) => {
      const s = populated(4, 2);
      for (let index = 0; index < count; index++) {
        const rng = vi
          .fn()
          .mockReturnValueOnce(roll)
          .mockReturnValueOnce(index);
        expect(beginDraw(s, 0, rng).pending!.award).toMatchObject({
          color,
          number: index + 1,
        });
        expect(rng.mock.calls).toEqual([[100], [count]]);
      }
    },
  );
  it.each([
    [0, 0, "red"],
    [80, 79, "blue"],
    [80, 80, "red"],
    [100, 99, "blue"],
  ] as const)(
    "uses the saved Guests rate of %i for roll %i",
    (rate, roll, color) => {
      const saved = parseState(
        JSON.stringify({ ...populated(), allGuestWeight: rate }),
      );
      const rng = vi.fn().mockReturnValueOnce(roll).mockReturnValueOnce(0);
      expect(beginDraw(saved, 0, rng).pending?.award.color).toBe(color);
    },
  );
  it.each([undefined, -1, 101, 0.5, "80"])(
    "defaults to Guests 70%% for a missing or invalid rate (%s)",
    (rate) => {
      const saved = parseState(
        JSON.stringify({ ...populated(), allGuestWeight: rate }),
      );
      expect(saved.allGuestWeight).toBe(70);
    },
  );
  it("in standard split, draws once from everyone left with no group roll", () => {
    const s: DrawState = {
      ...populated(4, 3),
      mode: "all",
      allSplit: "standard",
      allGuestWeight: 100,
    };
    const rng = vi.fn(() => 2);
    const next = beginDraw(s, 0, rng);
    expect(rng).toHaveBeenCalledTimes(1);
    expect(rng).toHaveBeenCalledWith(7);
    expect(next.pending?.award).toMatchObject({
      color: "red",
      number: 3,
      mode: "all",
    });
  });
  it.each([undefined, "equal", 1])(
    "defaults to the ratio split for a missing or invalid split (%s)",
    (split) => {
      const saved = parseState(
        JSON.stringify({ ...populated(), allSplit: split }),
      );
      expect(saved.allSplit).toBe("ratio");
    },
  );
  it("keeps a saved standard split", () => {
    const saved = parseState(
      JSON.stringify({ ...populated(), allSplit: "standard" }),
    );
    expect(saved.allSplit).toBe("standard");
  });
  it("uses the other group after all of one group's entrants have won", () => {
    const s = { ...draw(populated(1, 2), "members"), mode: "all" as const };
    const rng = vi.fn(() => 1);
    expect(beginDraw(s, 0, rng).pending!.award).toMatchObject({
      color: "blue",
      number: 2,
    });
    expect(rng.mock.calls).toEqual([[2]]);
  });
  it("prevents repeats across mode switches and preserves color + number", () => {
    let s = draw(populated(2, 2), "members");
    s = draw(s, "guests");
    s = draw(s, "all");
    s = draw(s, "all");
    expect(s.awards.map(identity)).toEqual([
      "red:1",
      "blue:1",
      "red:2",
      "blue:2",
    ]);
    expect(remaining(s)).toEqual({ red: 0, blue: 0 });
  });
  it("handles empty groups and a single remaining person", () => {
    expect(() => beginDraw(initialState())).toThrow();
    expect(eligible(populated(0, 3), "members")).toEqual([]);
    expect(draw(populated(0, 1), "all").awards[0]).toMatchObject({
      color: "blue",
      number: 1,
    });
  });
  it("rejects biased tail values in cryptographic random sampling", () => {
    const spy = vi
      .spyOn(crypto, "getRandomValues")
      .mockImplementationOnce((array) => {
        (array as Uint32Array)[0] = 0xffffffff;
        return array;
      })
      .mockImplementationOnce((array) => {
        (array as Uint32Array)[0] = 5;
        return array;
      });
    expect(randomIndex(3)).toBe(2);
    expect(spy).toHaveBeenCalledTimes(2);
    spy.mockRestore();
  });
  it.each([0, -1, 1.5, Number.NaN])(
    "rejects invalid random range %s",
    (length) => expect(() => randomIndex(length)).toThrow(),
  );
});

describe("persisted draw lifecycle", () => {
  it("restores the default for older saves and keeps an existing reveal time", () => {
    const pending = beginDraw(
      { ...populated(), drawDurationMs: 4200 },
      1000,
      () => 0,
    );
    const legacy = parseState(
      JSON.stringify({ ...pending, drawDurationMs: undefined }),
    );
    expect(legacy.drawDurationMs).toBe(DRAW_DURATION);
    expect(legacy.pending?.revealAt).toBe(5200);
  });
  it("uses the saved duration only for draws started with that setting", () => {
    const s = parseState(
      JSON.stringify({ ...populated(), drawDurationMs: 2700 }),
    );
    const pending = beginDraw(s, 1000, () => 0);
    expect(pending.pending?.revealAt).toBe(3700);
    const updated = parseState(
      JSON.stringify({ ...pending, drawDurationMs: 275 }),
    );
    expect(finishDraw(updated, 3699).pending).not.toBeNull();
    expect(finishDraw(updated, 3700).pending).toBeNull();
    expect(
      beginDraw(finishDraw(updated, 3700), 4000, () => 0).pending?.revealAt,
    ).toBe(4275);
  });
  it("reserves a result before animation and prevents a second pending draw", () => {
    const s = beginDraw(populated(), 1000, () => 0);
    expect(s.awards).toHaveLength(0);
    expect(remaining(s)).toEqual({ red: 4, blue: 2 });
    expect(eligible(s).some((p) => identity(p) === "blue:1")).toBe(false);
    expect(() => beginDraw(s)).toThrow("กำลังสุ่ม");
    expect(finishDraw(s, 1001)).toBe(s);
  });
  it("resumes an in-progress draw after serialization and finalizes only once", () => {
    const s = parseState(JSON.stringify(beginDraw(populated(), 1000, () => 2)));
    const finished = finishDraw(s, 1000 + DRAW_DURATION);
    expect(finished.awards).toHaveLength(1);
    expect(finished.pending).toBeNull();
    expect(finishDraw(finished, 999999)).toBe(finished);
    expect(finished.awards[0].number).toBe(3);
  });
  it("changing modes mid-animation does not change the reserved result", () => {
    const pending = beginDraw(
      { ...populated(), mode: "members" },
      1000,
      () => 0,
    );
    const result = finishDraw(
      { ...pending, mode: "guests", prize: "Next prize" },
      99999,
    );
    expect(result.awards[0]).toMatchObject({
      mode: "members",
      color: "red",
      prize: "ของขวัญคริสต์มาส",
    });
    expect(result.mode).toBe("guests");
  });
  it("cancels with an audit record and restores exactly one eligible slot", () => {
    const s = draw(populated(1, 1), "members");
    const canceled = cancelAward(s, s.awards[0].id, 9000);
    expect(canceled.awards[0].voidedAt).toBe(new Date(9000).toISOString());
    expect(activeAwards(canceled)).toHaveLength(0);
    expect(remaining(canceled)).toEqual({ red: 1, blue: 1 });
    expect(draw(canceled, "members").awards).toHaveLength(2);
    expect(() => cancelAward(canceled, s.awards[0].id)).toThrow();
  });
  it("cannot cancel during an active draw", () => {
    const s = draw(populated(), "members");
    expect(() => cancelAward(beginDraw(s), s.awards[0].id)).toThrow("กรุณารอ");
  });
  it("can atomically cancel and redraw without duplicates", () => {
    const s = draw(populated(1, 0), "members");
    const next = draw(cancelAward(s, s.awards[0].id), "members");
    expect(next.awards).toHaveLength(2);
    expect(activeAwards(next)).toHaveLength(1);
    expect(remaining(next)).toEqual({ red: 0, blue: 0 });
  });
});

describe("participant updates and storage validation", () => {
  it("adds participants during a draw without restoring previous winners", () => {
    const s = beginDraw(draw(populated(2, 1), "members"), 1000, () => 0);
    const updated = setCounts(s, { red: 4, blue: 2 });
    expect(eligible(updated, "all").map(identity)).toEqual([
      "red:3",
      "red:4",
      "blue:1",
      "blue:2",
    ]);
    expect(finishDraw(updated, 99999).awards).toHaveLength(2);
  });
  it.each([-1, 1.5, 100001, Infinity, NaN])(
    "rejects invalid participant count %s",
    (red) =>
      expect(() => setCounts(initialState(), { red, blue: 0 })).toThrow(),
  );
  it("prevents reducing counts below an awarded or pending number", () => {
    const s = draw(populated(4, 1), "members", 3);
    expect(() => setCounts(s, { red: 3, blue: 1 })).toThrow("ลดจำนวน");
    expect(() =>
      setCounts(
        beginDraw(populated(4, 0), 0, () => 3),
        { red: 3, blue: 0 },
      ),
    ).toThrow();
    expect(
      setCounts(cancelAward(s, s.awards[0].id), { red: 0, blue: 0 }).counts.red,
    ).toBe(0);
  });
  it("supports the maximum participant count", () =>
    expect(eligible(populated(100000, 100000))).toHaveLength(200000));
  it("round trips full history", () => {
    const s = draw(draw(populated(), "members"), "guests");
    expect(parseState(JSON.stringify(s))).toEqual(s);
  });
  it.each([
    "{broken",
    "{}",
    "null",
    JSON.stringify({ ...initialState(), version: 2 }),
    JSON.stringify({ ...initialState(), counts: { red: -1, blue: 0 } }),
  ])("rejects malformed data: %s", (raw) =>
    expect(() => parseState(raw)).toThrow(),
  );
  it("rejects duplicate identities or award IDs", () => {
    const s = draw(populated(), "all");
    expect(() =>
      parseState(
        JSON.stringify({
          ...s,
          awards: [...s.awards, { ...s.awards[0], id: "another" }],
        }),
      ),
    ).toThrow();
    expect(() =>
      parseState(JSON.stringify({ ...s, awards: [...s.awards, s.awards[0]] })),
    ).toThrow();
  });
});

describe("CSV export", () => {
  it("includes Thai UTF-8 BOM, color, numbers and cancellation audit", () => {
    const s = draw(populated(), "all");
    const csv = exportCSV(cancelAward(s, s.awards[0].id));
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("สมาชิกคริสตจักร");
    expect(csv).toContain("สีส้ม");
    expect(csv).toContain("ยกเลิก");
    expect(csv.split("\r\n")).toHaveLength(2);
  });
  it("escapes commas, quotes, newlines and spreadsheet formulas", () => {
    const s = draw({ ...populated(), prize: '=SUM(1,2)\n"test"' }, "all");
    expect(exportCSV(s)).toContain('"\'=SUM(1,2)\n""test"""');
  });
  it("exports a header when no winners exist", () =>
    expect(exportCSV(initialState()).split("\r\n")).toHaveLength(1));
});

describe("shared draw animation", () => {
  it("keeps the animation chosen for a pending draw and drops a bad one", () => {
    const started = beginDraw(populated(), 1000, () => 0);
    const pending = started.pending!;
    const withChoice = { ...started, pending: { ...pending, animation: 7 } };
    expect(parseState(JSON.stringify(withChoice)).pending?.animation).toBe(7);
    for (const animation of [-1, 2.5, "7", null]) {
      const saved = parseState(
        JSON.stringify({ ...started, pending: { ...pending, animation } }),
      );
      expect(saved.pending).toEqual({
        award: pending.award,
        revealAt: pending.revealAt,
      });
    }
    expect(parseState(JSON.stringify(started)).pending).toEqual(pending);
  });
});
describe("redraw after cancelling", () => {
  const drawn = (s: DrawState) => finishDraw(s, Number.MAX_SAFE_INTEGER);
  const cancelled = () => {
    let s: DrawState = {
      ...setCounts(initialState(), { red: 3, blue: 2 }),
      mode: "members",
    };
    s = drawn(beginDraw(s, 0, () => 1));
    const winner = s.awards[0];
    return { s: cancelAward(s, winner.id), winner };
  };
  it("leaves the cancelled winner out of the redraw", () => {
    const { s, winner } = cancelled();
    for (let pick = 0; pick < 2; pick++) {
      const next = beginDraw(s, 0, () => pick, winner);
      expect(next.pending!.award.number).not.toBe(winner.number);
    }
  });
  it("gives the cancelled winner their right back for later draws", () => {
    const { s, winner } = cancelled();
    const numbers = [0, 1, 2].map(
      (pick) => beginDraw(s, 0, () => pick).pending!.award.number,
    );
    expect(numbers).toContain(winner.number);
  });
  it("draws the cancelled winner again when no one else is left", () => {
    let s: DrawState = {
      ...setCounts(initialState(), { red: 1, blue: 0 }),
      mode: "members",
    };
    s = drawn(beginDraw(s, 0, () => 0));
    const winner = s.awards[0];
    const next = beginDraw(cancelAward(s, winner.id), 0, () => 0, winner);
    expect(next.pending!.award.number).toBe(winner.number);
  });
  it("is the same kind of round again, whatever has been picked since", () => {
    const members = setGroupSize({ ...populated(20, 80), mode: "members" }, 2);
    const round = drawn(beginDraw(members, 1000));
    const [award] = latestRound(round);
    // A special prize picked since is for guests; a number after it goes back to all.
    for (const s of [
      setSpecial(round, 1),
      setGroupSize(setSpecial(round, 1), 1),
      setMode(round, "guests"),
    ]) {
      const again = likeRoundOf(s, award, 2);
      expect([again.mode, again.groupSize, again.special]).toEqual([
        "members",
        2,
        0,
      ]);
      for (const a of beginDraw(again, 1000).pending!.group!)
        expect(a.color).toBe("red");
    }
    const special = drawn(beginDraw(setSpecial(round, 3), 1000));
    const last = latestRound(special)[0];
    const again = likeRoundOf(
      setMode(setGroupSize(special, 4), "members"),
      last,
      1,
    );
    expect([again.mode, again.groupSize, again.special]).toEqual([
      "guests",
      1,
      3,
    ]);
  });
  it("in All mode, draws from the other group when the cancelled winner was the last of theirs", () => {
    let s: DrawState = {
      ...setCounts(initialState(), { red: 2, blue: 1 }),
      mode: "all",
    };
    s = { ...s, allGuestWeight: 100 };
    s = drawn(beginDraw(s, 0, () => 0));
    const winner = s.awards[0];
    expect(winner.color).toBe("blue");
    const next = beginDraw(cancelAward(s, winner.id), 0, () => 0, winner);
    expect(next.pending!.award.color).toBe("red");
  });
});

describe("ribbonAwards", () => {
  const drawn = (n: number) => {
    let s = populated(10, 0);
    for (let i = 0; i < n; i++) s = draw(s, "members");
    return s;
  };
  const numbers = (s: DrawState, limit?: number) =>
    ribbonAwards(s, limit).awards.map((a) => a.number);

  it("leaves out the award on the stage and lists the earlier ones newest first", () => {
    const s = drawn(3);
    const [first, second] = activeAwards(s);
    expect(numbers(s)).toEqual([second.number, first.number]);
    expect(ribbonAwards(s).more).toBe(false);
    expect(numbers(drawn(1))).toEqual([]);
  });

  it("brings the last winner back once the next draw begins", () => {
    const s = drawn(2);
    const pending = beginDraw(s, 5000, () => 0);
    expect(numbers(pending)).toEqual(
      activeAwards(s)
        .reverse()
        .map((a) => a.number),
    );
  });

  it("caps the list and says when more follow", () => {
    expect(ribbonAwards(drawn(6)).awards).toHaveLength(5);
    expect(ribbonAwards(drawn(6)).more).toBe(false);
    expect(ribbonAwards(drawn(7)).more).toBe(true);
    expect(numbers(drawn(7), 2)).toHaveLength(2);
  });
});

describe("the standby screen", () => {
  it("takes the screens from the draw and gives them back", () => {
    const on = setPerformance(populated(), STANDBY_ID, 5000);
    expect(on.performance).toEqual({ id: STANDBY_ID, startedAt: 5000 });
    expect(setPerformance(on, null).performance).toBeNull();
  });
  it("waits for a running draw", () => {
    const drawing = beginDraw(populated(), 1000, () => 0);
    expect(() => setPerformance(drawing, STANDBY_ID)).toThrow();
  });
  it("does not draw while it is up", () =>
    expect(() => beginDraw(setPerformance(populated(), STANDBY_ID))).toThrow());
  it("is kept when saved, stands in for a song saved there, and is dropped if broken", () => {
    const on = setPerformance(populated(), STANDBY_ID, 7000);
    const saved = (performance: unknown) =>
      parseState(JSON.stringify({ ...on, performance })).performance;
    expect(saved(on.performance)).toEqual(on.performance);
    expect(saved({ id: 1, startedAt: 7000 })).toEqual(on.performance);
    for (const broken of [{ id: 6, startedAt: 1 }, { id: 1 }, "1", undefined])
      expect(saved(broken)).toBeNull();
  });
});

describe("show theme", () => {
  it("starts by day and keeps each theme when saved", () => {
    expect(populated().theme).toBe("day");
    for (const theme of SCENE_THEMES) {
      const s = setTheme(populated(), theme);
      expect(s.theme).toBe(theme);
      expect(parseState(JSON.stringify(s)).theme).toBe(theme);
      expect(setTheme(s, theme)).toBe(s);
    }
    expect(
      parseState(JSON.stringify({ ...populated(), theme: "disco" })).theme,
    ).toBe("day");
  });
  it("takes the time of day from data saved with a standby picture", () => {
    const { theme: _omit, ...old } = populated();
    void _omit;
    expect(parseState(JSON.stringify(old)).theme).toBe("day");
    for (const [standby, theme] of [
      ["stable", "day"],
      ["stableStarry", "night"],
      ["stableSnow", "snow"],
      ["mangerStarry", "night"],
      ["redrawnSnow", "snow"],
      ["disco", "day"],
    ])
      expect(
        parseState(JSON.stringify({ ...old, standby, drawTheme: false })).theme,
      ).toBe(theme);
  });
});

describe("announced winners on the Presentation", () => {
  it("are hidden until switched on, and the choice is kept", () => {
    const s = populated();
    expect(s.showAwards).toBe(false);
    const shown = setShowAwards(s, true);
    expect(parseState(JSON.stringify(shown)).showAwards).toBe(true);
    expect(setShowAwards(shown, true)).toBe(shown);
    expect(setShowAwards(shown, false).showAwards).toBe(false);
  });
  it("stay hidden for data saved before the switch, or a broken value", () => {
    const { showAwards: _omit, ...old } = populated();
    void _omit;
    expect(parseState(JSON.stringify(old)).showAwards).toBe(false);
    expect(
      parseState(JSON.stringify({ ...old, showAwards: "yes" })).showAwards,
    ).toBe(false);
  });
});

describe("screen brightness", () => {
  it("starts at full brightness and keeps a dimmed level", () => {
    expect(populated().brightness).toBe(100);
    const dim = setBrightness(populated(), "presentation", 60);
    expect(dim.brightness).toBe(60);
    expect(parseState(JSON.stringify(dim)).brightness).toBe(60);
    expect(setBrightness(dim, "presentation", 60)).toBe(dim);
  });
  it("dims the Admin and the Presentation apart from each other", () => {
    const admin = setBrightness(populated(), "admin", 40);
    expect(admin).toMatchObject({ adminBrightness: 40, brightness: 100 });
    const both = setBrightness(admin, "presentation", 70);
    expect(parseState(JSON.stringify(both))).toMatchObject({
      adminBrightness: 40,
      brightness: 70,
    });
  });
  it("keeps the Admin as dim as it was when both were dimmed together", () => {
    const { adminBrightness: _omit, ...old } = setBrightness(
      populated(),
      "presentation",
      60,
    );
    void _omit;
    expect(parseState(JSON.stringify(old)).adminBrightness).toBe(60);
  });
  it("stays between the lowest level and full, in steps", () => {
    expect(setBrightness(populated(), "admin", 5).adminBrightness).toBe(30);
    expect(setBrightness(populated(), "presentation", 5).brightness).toBe(30);
    expect(setBrightness(populated(), "presentation", 140).brightness).toBe(
      100,
    );
    expect(setBrightness(populated(), "presentation", 63).brightness).toBe(65);
  });
  it("falls back to full brightness for a broken or missing value", () => {
    const dim = setBrightness(populated(), "presentation", 50);
    for (const brightness of [10, 101, 62, "50", null])
      expect(
        parseState(JSON.stringify({ ...dim, brightness })).brightness,
      ).toBe(100);
    const { brightness: _omit, ...old } = dim;
    void _omit;
    expect(parseState(JSON.stringify(old)).brightness).toBe(100);
  });
});

describe("group draws", () => {
  const group = (s: DrawState, size: number) => setGroupSize(s, size);
  it("draws a whole group of different people in one round", () => {
    const s = beginDraw(group(populated(4, 3), 5), 1000);
    const g = s.pending!.group!;
    expect(g).toHaveLength(5);
    expect(s.pending!.award).toBe(g[0]);
    expect(new Set(g.map(identity)).size).toBe(5);
    expect(new Set(g.map((a) => a.groupId)).size).toBe(1);
    expect(g[0].groupId).toBeTruthy();
    // A group runs a time of its own, whatever the single-draw setting.
    expect(s.pending!.revealAt).toBe(1000 + groupDrawMs(5));
    expect(remaining(s).red + remaining(s).blue).toBe(2);
    expect(
      eligible(s).some((p) => g.some((a) => identity(a) === identity(p))),
    ).toBe(false);
    const done = finishDraw(s, 1000 + groupDrawMs(5));
    expect(activeAwards(done)).toHaveLength(5);
    expect(latestRound(done).map((a) => a.id)).toEqual(g.map((a) => a.id));
    expect(roundCount(done)).toBe(1);
  });
  it("runs shorter the fewer winners a round has", () => {
    const length = (size: number) =>
      beginDraw(group(populated(4, 3), size), 0).pending!.revealAt;
    expect([2, 3, 4, 5].map(length)).toEqual([3200, 3800, 4400, 5000]);
  });
  it("keeps a time of its own for each number of winners", () => {
    let s = setDrawDuration(populated(4, 3), 2, 2500);
    s = setDrawDuration(s, 4, 6000);
    s = setDrawDuration(s, 1, 900);
    const lengths = (x: DrawState) =>
      [1, 2, 3, 4, 5].map((n) => drawDurationFor(group(x, n)));
    expect(lengths(s)).toEqual([900, 2500, 3800, 6000, 5000]);
    expect(beginDraw(group(s, 2), 1000).pending!.revealAt).toBe(3500);
    expect(lengths(parseState(JSON.stringify(s)))).toEqual(lengths(s));
  });
  it("falls back to the default time for older saves and broken values", () => {
    const load = (groupDurationsMs: unknown) =>
      parseState(JSON.stringify({ ...populated(), groupDurationsMs }))
        .groupDurationsMs;
    expect(load(undefined)).toEqual({});
    expect(load({ 1: 2000, 2: 5, 3: "x", 4: 2000, 9: 2000 })).toEqual({
      4: 2000,
    });
  });
  it("keeps a single draw as it was", () => {
    const s = beginDraw(populated(), 1000, () => 0);
    expect(s.pending!.group).toBeUndefined();
    expect(s.pending!.award.groupId).toBeUndefined();
  });
  it("draws a group from one wristband colour in a one-group mode", () => {
    const s = beginDraw({ ...group(populated(4, 3), 3), mode: "guests" }, 0);
    expect(s.pending!.group!.every((a) => a.color === "blue")).toBe(true);
    expect(() =>
      beginDraw({ ...group(populated(4, 3), 4), mode: "guests" }, 0),
    ).toThrow("สิทธิ์คงเหลือไม่พอ");
  });
  it("leaves the whole latest group out of the ribbon while it is on the stage", () => {
    let s = finishDraw(
      beginDraw(populated(4, 3), 0, () => 0),
      DRAW_DURATION,
    );
    s = finishDraw(beginDraw(group(s, 3), 0), groupDrawMs(3));
    expect(ribbonAwards(s).awards).toHaveLength(1);
    expect(roundCount(s)).toBe(2);
  });
  it("redraws a group without the winners it cancelled", () => {
    let s = finishDraw(beginDraw(group(populated(6, 0), 3), 0), groupDrawMs(3));
    const old = latestRound(s);
    for (const a of old) s = cancelAward(s, a.id);
    const next = beginDraw(s, 0, randomIndex, old);
    const again = next.pending!.group!.map(identity);
    expect(again.some((id) => old.some((a) => identity(a) === id))).toBe(false);
  });
  it("saves and reloads a pending group, and rejects a broken one", () => {
    const s = beginDraw(group(populated(4, 3), 2), 1000);
    expect(parseState(JSON.stringify(s)).pending).toEqual(s.pending);
    const broken = {
      ...s,
      pending: { ...s.pending!, group: [s.pending!.award] },
    };
    expect(() => parseState(JSON.stringify(broken))).toThrow();
    expect(parseState(JSON.stringify({ ...s, groupSize: 9 })).groupSize).toBe(
      1,
    );
    expect(() => setGroupSize(s, 6)).toThrow();
  });
  it("keeps counts from dropping below a pending group's numbers", () => {
    const s = beginDraw(group(populated(4, 0), 4), 0);
    expect(() => setCounts(s, { red: 3, blue: 0 })).toThrow();
  });
});

describe("cutting a show short", () => {
  it("marks the drawn award, and leaves a pending draw alone", () => {
    const pending = beginDraw(populated(), 0);
    const id = pending.pending!.award.id;
    expect(skipShow(pending, id)).toBe(pending);
    const drawn = finishDraw(pending, pending.pending!.revealAt);
    const skipped = skipShow(drawn, id);
    expect(skipped).toEqual({ ...drawn, skippedShow: id });
    expect(parseState(JSON.stringify(skipped)).skippedShow).toBe(id);
    const { skippedShow: _, ...old } = drawn;
    expect(parseState(JSON.stringify(old)).skippedShow).toBeNull();
  });
});

describe("awardRounds", () => {
  const award = (id: string, groupId?: string, voided = false): Award => ({
    id,
    color: "red",
    number: Number(id),
    prize: "Gift",
    mode: "all",
    drawnAt: "2026-12-23T11:00:00.000Z",
    ...(groupId ? { groupId } : {}),
    ...(voided ? { voidedAt: "2026-12-23T11:01:00.000Z" } : {}),
  });
  it("keeps voided results and numbers only the rounds that still count", () => {
    const s: DrawState = {
      ...initialState(),
      awards: [
        award("1"),
        award("2", undefined, true),
        award("3", "g"),
        award("4", "g", true),
        award("5"),
      ],
    };
    expect(
      awardRounds(s).map((r) => [r.round, r.awards.map((a) => a.id)]),
    ).toEqual([
      [1, ["1"]],
      [null, ["2"]],
      [2, ["3", "4"]],
      [3, ["5"]],
    ]);
    expect(roundCount(s)).toBe(3);
  });
});

describe("choosing the scenes", () => {
  const all = ["gift", "bauble", "globe"];
  it("ticks scenes off and on for each set, and keeps one on", () => {
    let s = setScenesOn(initialState(), "single", ["gift"], false, all);
    s = setScenesOn(s, "single", ["globe"], false, all);
    expect(s.scenesOff).toEqual({ single: ["gift", "globe"], group: [] });
    expect(() => setScenesOn(s, "single", ["bauble"], false, all)).toThrow();
    expect(parseState(JSON.stringify(s)).scenesOff).toEqual(s.scenesOff);
    expect(setScenesOn(s, "single", all, true, all).scenesOff.single).toEqual(
      [],
    );
  });
  it("opens older saves with every scene on and no special prize", () => {
    const { scenesOff, special, ...older } = initialState();
    const s = parseState(JSON.stringify(older));
    expect([s.scenesOff, s.special]).toEqual([scenesOff, special]);
  });
});

describe("the special prize", () => {
  it("draws one winner until a number of winners is picked", () => {
    const s = setSpecial(setGroupSize(populated(4, 3), 3), 2);
    expect([s.groupSize, s.special]).toEqual([1, 2]);
    const drawn = beginDraw(s, 1000);
    expect(drawn.pending!.group).toBeUndefined();
    expect(drawn.pending!.award.special).toBe(2);
    expect(parseState(JSON.stringify(drawn)).pending).toEqual(drawn.pending);
    const back = setGroupSize(s, 1);
    expect(back.special).toBe(0);
    expect(beginDraw(back, 1000).pending!.award.special).toBeUndefined();
  });
  it("is drawn from the guests alone, and gives way to everyone after", () => {
    const members = setMode(populated(4, 3), "members");
    let s = setSpecial(members, 1);
    expect(s.mode).toBe("guests");
    expect(() => setMode(s, "all")).toThrow();
    expect(setSpecial(s, 3).mode).toBe("guests");
    for (let i = 0; i < 3; i++) {
      s = beginDraw(s, 1000);
      expect(s.pending!.award.color).toBe("blue");
      s = finishDraw(s, s.pending!.revealAt);
    }
    expect(() => beginDraw(s, 1000)).toThrow();
    expect(setGroupSize(s, 1).mode).toBe("all");
    expect(setGroupSize(s, 3).mode).toBe("all");
    // Another number of winners alone leaves the group as it was picked.
    expect(setGroupSize(members, 3).mode).toBe("members");
    // Saved before the special prizes were for guests.
    expect(parseState(JSON.stringify({ ...s, mode: "all" })).mode).toBe(
      "guests",
    );
  });
  it("goes from one special prize to another, and takes no other number", () => {
    const s = setSpecial(setSpecial(populated(4, 3), 1), 2);
    expect(s.special).toBe(2);
    expect(setSpecial(s, 2)).toBe(s);
    for (const prize of [0, 4, 1.5])
      expect(() => setSpecial(s, prize)).toThrow();
  });
  it("opens saves from when there was one special prize, or a number unknown", () => {
    const saved = (special: unknown) => {
      const s = beginDraw(setSpecial(populated(4, 3), 1), 1000);
      const old = { ...s.pending!.award, special };
      const {
        special: state,
        pending,
        awards,
      } = parseState(
        JSON.stringify({ ...s, special, awards: [old], pending: null }),
      );
      const open = parseState(
        JSON.stringify({
          ...s,
          special,
          pending: { ...s.pending, award: old },
        }),
      ).pending!.award.special;
      return [state, awards[0].special, open, pending];
    };
    expect(saved(true)).toEqual([1, 1, 1, null]);
    expect(saved(3)).toEqual([3, 3, 3, null]);
    expect(saved(9)).toEqual([0, undefined, undefined, null]);
  });
});

describe("PowerPoint slides", () => {
  const s = initialState();
  const PAGES = BUNDLED_DECK.length;
  it("turns pages and stops at either end", () => {
    expect(turnSlide(s, "previous")).toBe(s);
    expect(turnSlide(s, "next").slides.page).toBe(1);
    const last = turnSlide(s, "last");
    expect(last.slides.page).toBe(PAGES - 1);
    expect(turnSlide(last, "next")).toBe(last);
    expect(turnSlide(last, "first").slides.page).toBe(0);
  });
  it("jumps to a page", () => {
    expect(turnSlide(s, 26).slides.page).toBe(26);
    expect(turnSlide(s, 0)).toBe(s);
    expect(turnSlide(s, PAGES).slides.page).toBe(PAGES - 1);
  });
  it("waits for a draw under way before taking the screen", () => {
    const pending = beginDraw({ ...s, counts: { red: 5, blue: 5 } });
    expect(openSlides(pending, true).slides.open).toBe(false);
    expect(openSlides(s, true).slides.open).toBe(true);
  });
  it("come off as a draw begins, so they are not over its result", () => {
    const shown = openSlides({ ...s, counts: { red: 5, blue: 5 } }, true);
    const pending = beginDraw(shown);
    expect(pending.slides).toEqual({ ...shown.slides, open: false });
    const done = finishDraw(pending, pending.pending!.revealAt);
    expect(done.slides.open).toBe(false);
    expect(done.performance).toBeNull();
  });
  it("leaves the standby screen behind, whatever was up before", () => {
    for (const before of [s, setPerformance(s, STANDBY_ID), openGate(s)]) {
      const after = openSlides(openSlides(before, true), false);
      expect(after.slides.open).toBe(false);
      expect(after.performance?.id).toBe(STANDBY_ID);
      // From there the draw tab leads to the waiting scene.
      expect(setPerformance(after, null)).toMatchObject({
        performance: null,
        atGate: true,
      });
      // Only the first time: the standby tab and back is the last result, as ever.
      const again = setPerformance(setPerformance(after, null), STANDBY_ID);
      expect(setPerformance(again, null).atGate).toBe(false);
    }
  });
  it("keeps a draw under way when the slides come off", () => {
    const pending = beginDraw({ ...s, counts: { red: 5, blue: 5 } });
    const shown = { ...pending, slides: { ...pending.slides, open: true } };
    const after = openSlides(shown, false);
    expect(after.pending).toBe(pending.pending);
    expect(after.performance).toBeNull();
  });
  it("survives a save, and older or broken saves start at the first page", () => {
    const shown = openSlides(turnSlide(s, "next"), true);
    expect(parseState(JSON.stringify(shown)).slides).toEqual(shown.slides);
    const start = { page: 0, open: false };
    const { slides: _, ...older } = s;
    expect(parseState(JSON.stringify(older)).slides).toMatchObject(start);
    expect(
      parseState(JSON.stringify({ ...s, slides: { page: PAGES } })).slides,
    ).toMatchObject(start);
  });
});
