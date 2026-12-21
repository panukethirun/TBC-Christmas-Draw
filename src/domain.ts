export type Color = "red" | "blue";
export type Mode = "all" | "members" | "guests";
export type Counts = Record<Color, number>;
/* ink: the digits on a card. Every colour uses the same soft warm white, so the numbers
   look alike on all cards; each colour is deep enough for that white to read clearly
   (orange and yellow included). inkFor in the draw show returns the same value. */
const CARD_INK = "#fff4dc";
export const bandPalette = {
  red: { label: "สีแดง", hex: "#a83a50", ink: CARD_INK },
  blue: { label: "สีน้ำเงิน", hex: "#305f9c", ink: CARD_INK },
  green: { label: "สีเขียว", hex: "#327452", ink: CARD_INK },
  purple: { label: "สีม่วง", hex: "#754f93", ink: CARD_INK },
  orange: { label: "สีส้ม", hex: "#cc5f17", ink: CARD_INK },
  pink: { label: "สีชมพู", hex: "#a04471", ink: CARD_INK },
  yellow: { label: "สีเหลือง", hex: "#d6a20a", ink: CARD_INK },
  teal: { label: "สีฟ้าอมเขียว", hex: "#206f77", ink: CARD_INK },
} as const;
export type BandColor = keyof typeof bandPalette;
export type BandColors = Record<Color, BandColor>;
// Members wear orange wristbands and guests yellow, unless the event picks others.
const defaultBandColors: BandColors = { red: "orange", blue: "yellow" };
const isBandColor = (value: unknown): value is BandColor =>
  typeof value === "string" && Object.hasOwn(bandPalette, value);
export interface Award {
  id: string;
  // The stable group key is independent of the displayed wristband color.
  color: Color;
  bandColor?: BandColor;
  number: number;
  prize: string;
  mode: Mode;
  drawnAt: string;
  voidedAt?: string;
}
export type AllSplit = "ratio" | "standard";
export const isAllSplit = (value: unknown): value is AllSplit =>
  value === "ratio" || value === "standard";
export interface DrawState {
  version: 1;
  counts: Counts;
  bandColors: BandColors;
  mode: Mode;
  prize: string;
  drawDurationMs: number;
  allGuestWeight: number;
  // All mode: "ratio" first picks a group by allGuestWeight; "standard" gives every
  // remaining entrant the same chance, so each group's share follows its size.
  allSplit: AllSplit;
  awards: Award[];
  // animation: the draw show both screens play for this award (see src/drawShow).
  pending: { award: Award; revealAt: number; animation?: number } | null;
  // A stage performance: the Presentation shows only its backdrop while the Admin
  // window plays the song. Null while the screens show the draw.
  performance: StagePerformance | null;
  // Which picture the standby screen shows; kept for the next time it comes on.
  standby: StandbyStyle;
  // How bright the Presentation screen is, in percent: lowered for a dark room.
  brightness: number;
}
// 1–4 are songs; 5 is the standby screen shown between parts of the evening.
export const PERFORMANCE_IDS = [1, 2, 3, 4, 5] as const;
export type PerformanceId = (typeof PERFORMANCE_IDS)[number];
export interface StagePerformance {
  id: PerformanceId;
  startedAt: number;
}
export const isPerformanceId = (value: unknown): value is PerformanceId =>
  PERFORMANCE_IDS.includes(value as PerformanceId);
function isStagePerformance(value: unknown): value is StagePerformance {
  const p = value as StagePerformance | null;
  return (
    !!p &&
    typeof p === "object" &&
    isPerformanceId(p.id) &&
    Number.isFinite(p.startedAt)
  );
}
// The standby screen's pictures, picked from Collections on the Admin preview.
export const STANDBY_STYLES = [
  "stable",
  "stableStarry",
  "stableNight",
  "night",
] as const;
export type StandbyStyle = (typeof STANDBY_STYLES)[number];
export const isStandbyStyle = (value: unknown): value is StandbyStyle =>
  STANDBY_STYLES.includes(value as StandbyStyle);
export function setStandbyStyle(s: DrawState, style: StandbyStyle): DrawState {
  return s.standby === style ? s : { ...s, standby: style };
}
// The Presentation can be dimmed down to MIN_BRIGHTNESS, in BRIGHTNESS_STEP steps.
export const MIN_BRIGHTNESS = 30;
export const BRIGHTNESS_STEP = 5;
export const isBrightness = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= MIN_BRIGHTNESS &&
  (value as number) <= 100 &&
  (value as number) % BRIGHTNESS_STEP === 0;
export function setBrightness(s: DrawState, brightness: number): DrawState {
  const value = Math.min(
    100,
    Math.max(
      MIN_BRIGHTNESS,
      Math.round(brightness / BRIGHTNESS_STEP) * BRIGHTNESS_STEP,
    ),
  );
  return s.brightness === value ? s : { ...s, brightness: value };
}
/** Switch both screens to a performance backdrop, or back to the draw with null. */
export function setPerformance(
  s: DrawState,
  id: PerformanceId | null,
  now = Date.now(),
): DrawState {
  if (id === null) return s.performance ? { ...s, performance: null } : s;
  if (s.pending) throw new Error("กรุณารอให้การสุ่มเสร็จก่อนเริ่มการแสดง");
  return { ...s, performance: { id, startedAt: now } };
}
export const STORAGE_KEY = "noel-church-lucky-draw-v1";
export const DEFAULT_PRIZE = "ของขวัญคริสต์มาส";
const DEFAULT_ALL_GUEST_WEIGHT = 70;
export const DRAW_DURATION = 1500;
export const MIN_DRAW_SECONDS = 0.1;
export const MAX_DRAW_SECONDS = 60;
export const DRAW_SECONDS_STEP = 0.001;
export const MAX_PARTICIPANTS = 100_000;
export const groups = {
  red: { name: "สมาชิกคริสตจักร", en: "Members" },
  blue: { name: "แขกผู้ร่วมงาน", en: "Guests" },
} as const;
export const modes: { id: Mode; name: string; description: string }[] = [
  {
    id: "all",
    name: "All together",
    description: "สุ่มจากสมาชิกและแขก",
  },
  { id: "members", name: "Members", description: "เฉพาะสมาชิกคริสตจักร" },
  { id: "guests", name: "Guests", description: "เฉพาะแขกผู้ร่วมงาน" },
];
export const initialState = (): DrawState => ({
  version: 1,
  counts: { red: 0, blue: 0 },
  bandColors: { ...defaultBandColors },
  mode: "all",
  prize: DEFAULT_PRIZE,
  drawDurationMs: DRAW_DURATION,
  allGuestWeight: DEFAULT_ALL_GUEST_WEIGHT,
  allSplit: "ratio",
  awards: [],
  pending: null,
  performance: null,
  standby: "stable",
  brightness: 100,
});
export const identity = (p: Pick<Award, "color" | "number">) =>
  `${p.color}:${p.number}`;
export const numberLabel = (n: number) => String(n).padStart(3, "0");
export const awardBand = (award: Award): BandColor =>
  isBandColor(award.bandColor) ? award.bandColor : award.color;

export function setBandColors(s: DrawState, bandColors: BandColors): DrawState {
  if (
    !isBandColor(bandColors.red) ||
    !isBandColor(bandColors.blue) ||
    bandColors.red === bandColors.blue
  )
    throw new Error("กรุณาเลือกสี Wristband ให้ต่างกันทั้งสองกลุ่ม");
  return { ...s, bandColors };
}
export function isDrawDuration(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= MIN_DRAW_SECONDS * 1000 &&
    value <= MAX_DRAW_SECONDS * 1000
  );
}
export function isAllGuestWeight(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100
  );
}
export const activeAwards = (s: DrawState) =>
  s.awards.filter((a) => !a.voidedAt);
export const latestAward = (s: DrawState) => activeAwards(s).at(-1);
/** The Presentation ribbon: earlier awards, newest first. The latest award is left out
    while it stands on the stage, which is until the next draw begins. `more` says
    that further awards follow the `limit` shown. */
export function ribbonAwards(s: DrawState, limit = 5) {
  const earlier = activeAwards(s)
    .reverse()
    .slice(s.pending ? 0 : 1);
  return { awards: earlier.slice(0, limit), more: earlier.length > limit };
}
export function remaining(s: DrawState): Counts {
  const left = { ...s.counts };
  for (const a of activeAwards(s)) left[a.color]--;
  if (s.pending) left[s.pending.award.color]--;
  return left;
}
export function eligible(s: DrawState, mode: Mode = s.mode, skip?: string) {
  const used = new Set(activeAwards(s).map(identity));
  if (s.pending) used.add(identity(s.pending.award));
  if (skip) used.add(skip);
  const pool: { color: Color; number: number }[] = [];
  for (const color of ["red", "blue"] as const) {
    if (
      (mode === "members" && color !== "red") ||
      (mode === "guests" && color !== "blue")
    )
      continue;
    for (let number = 1; number <= s.counts[color]; number++) {
      if (!used.has(identity({ color, number }))) pool.push({ color, number });
    }
  }
  return pool;
}
// Rejection sampling gives each index the same probability within its range.
export function randomIndex(length: number): number {
  if (!Number.isSafeInteger(length) || length < 1 || length > 0xffffffff)
    throw new Error("จำนวนสิทธิ์ไม่ถูกต้อง");
  const limit = 0x100000000 - (0x100000000 % length);
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % length;
}
export function beginDraw(
  s: DrawState,
  now = Date.now(),
  rng = randomIndex,
  // A redraw passes the winner it just cancelled: they keep their right for later
  // draws but sit this one out, so the redraw cannot land on them again.
  skipped?: Pick<Award, "color" | "number">,
): DrawState {
  if (s.pending) throw new Error("กำลังสุ่มรางวัล กรุณารอสักครู่");
  if (s.performance) throw new Error("กำลังแสดงอยู่ กรุณากลับไปหน้าจับรางวัลก่อน");
  const left = remaining(s);
  // Skip only someone who could be drawn, and never the last person left.
  const skip =
    skipped &&
    left.red + left.blue > 1 &&
    eligible(s, "all").some((p) => identity(p) === identity(skipped))
      ? identity(skipped)
      : undefined;
  if (skip) left[skipped!.color]--;
  let mode = s.mode;
  if (mode === "all" && s.allSplit !== "standard") {
    if (left.red > 0 && left.blue > 0) {
      mode = rng(100) < s.allGuestWeight ? "guests" : "members";
    }
  }
  let pool = eligible(s, mode, skip);
  // In a one-group mode the cancelled winner may be the only one left in it.
  if (!pool.length && skip) pool = eligible(s, mode);
  if (!pool.length)
    throw new Error("ไม่มีสิทธิ์คงเหลือในกลุ่มนี้ กรุณาเพิ่มผู้เข้าร่วมหรือเปลี่ยนโหมด");
  const participant = pool[rng(pool.length)];
  const award: Award = {
    ...participant,
    bandColor: s.bandColors[participant.color],
    id: crypto.randomUUID(),
    prize: s.prize.trim() || DEFAULT_PRIZE,
    mode: s.mode,
    drawnAt: new Date(now).toISOString(),
  };
  return { ...s, pending: { award, revealAt: now + s.drawDurationMs } };
}
export function finishDraw(s: DrawState, now = Date.now()): DrawState {
  if (!s.pending || now < s.pending.revealAt) return s;
  return { ...s, pending: null, awards: [...s.awards, s.pending.award] };
}
export function cancelAward(
  s: DrawState,
  id: string,
  now = Date.now(),
): DrawState {
  if (s.pending) throw new Error("กรุณารอให้การสุ่มเสร็จก่อน");
  if (!s.awards.some((a) => a.id === id && !a.voidedAt))
    throw new Error("ผลรางวัลนี้ถูกยกเลิกแล้ว");
  return {
    ...s,
    awards: s.awards.map((a) =>
      a.id === id ? { ...a, voidedAt: new Date(now).toISOString() } : a,
    ),
  };
}
export function setCounts(s: DrawState, counts: Counts): DrawState {
  for (const color of ["red", "blue"] as const) {
    if (
      !Number.isSafeInteger(counts[color]) ||
      counts[color] < 0 ||
      counts[color] > MAX_PARTICIPANTS
    )
      throw new Error("จำนวนผู้เข้าร่วมต้องเป็นจำนวนเต็ม 0–100,000");
    const assigned = [
      ...activeAwards(s),
      ...(s.pending ? [s.pending.award] : []),
    ].filter((a) => a.color === color);
    if (assigned.some((a) => a.number > counts[color]))
      throw new Error(
        `ลดจำนวน${groups[color].name}ไม่ได้ เพราะมีหมายเลขที่ได้รับรางวัลเกินจำนวนนี้`,
      );
  }
  return { ...s, counts };
}
export function parseState(raw: string): DrawState {
  const s = JSON.parse(raw) as DrawState;
  if (
    !s ||
    s.version !== 1 ||
    !s.counts ||
    !["all", "members", "guests"].includes(s.mode) ||
    typeof s.prize !== "string" ||
    !Array.isArray(s.awards)
  )
    throw new Error("รูปแบบข้อมูลที่บันทึกไว้ไม่ถูกต้อง");
  for (const n of Object.values(s.counts))
    if (!Number.isSafeInteger(n) || n < 0 || n > MAX_PARTICIPANTS)
      throw new Error("ข้อมูลจำนวนผู้เข้าร่วมไม่ถูกต้อง");
  if (typeof s.counts.red !== "number" || typeof s.counts.blue !== "number")
    throw new Error("ไม่พบข้อมูลกลุ่มผู้เข้าร่วม");
  const ids = new Set<string>();
  const people = new Set<string>();
  const validate = (a: Award, pending = false) => {
    if (
      !a ||
      !["red", "blue"].includes(a.color) ||
      !Number.isSafeInteger(a.number) ||
      a.number < 1 ||
      typeof a.id !== "string" ||
      ids.has(a.id) ||
      typeof a.prize !== "string" ||
      !["all", "members", "guests"].includes(a.mode) ||
      !Number.isFinite(Date.parse(a.drawnAt)) ||
      (a.voidedAt !== undefined && !Number.isFinite(Date.parse(a.voidedAt)))
    )
      throw new Error("ข้อมูลประวัติไม่ถูกต้อง");
    ids.add(a.id);
    if (!a.voidedAt) {
      if (
        a.number > s.counts[a.color] ||
        people.has(identity(a)) ||
        (pending && a.voidedAt)
      )
        throw new Error("ข้อมูลสิทธิ์ซ้ำหรือเกินจำนวนผู้เข้าร่วม");
      people.add(identity(a));
    }
  };
  s.awards.forEach((a) => validate(a));
  if (s.pending !== null) {
    if (!s.pending || !Number.isFinite(s.pending.revealAt))
      throw new Error("ข้อมูลการสุ่มไม่ถูกต้อง");
    validate(s.pending.award, true);
  }
  // Fill in settings missing from older saves without changing a reserved draw.
  return {
    ...s,
    bandColors:
      isBandColor(s.bandColors?.red) &&
      isBandColor(s.bandColors?.blue) &&
      s.bandColors.red !== s.bandColors.blue
        ? s.bandColors
        : { ...defaultBandColors },
    drawDurationMs: isDrawDuration(s.drawDurationMs)
      ? s.drawDurationMs
      : DRAW_DURATION,
    allGuestWeight: isAllGuestWeight(s.allGuestWeight)
      ? s.allGuestWeight
      : DEFAULT_ALL_GUEST_WEIGHT,
    allSplit: isAllSplit(s.allSplit) ? s.allSplit : "ratio",
    performance: isStagePerformance(s.performance) ? s.performance : null,
    standby: isStandbyStyle(s.standby) ? s.standby : "stable",
    brightness: isBrightness(s.brightness) ? s.brightness : 100,
    // A bad animation choice is dropped, not fatal: the screens pick one themselves.
    pending:
      s.pending && !isAnimationIndex(s.pending.animation)
        ? { award: s.pending.award, revealAt: s.pending.revealAt }
        : s.pending,
  };
}
function isAnimationIndex(value: unknown): value is number | undefined {
  return (
    value === undefined ||
    (Number.isSafeInteger(value) && (value as number) >= 0)
  );
}
export function exportCSV(s: DrawState): string {
  const cell = (value: string | number) => {
    let v = String(value);
    if (/^[\s]*[=+@-]/.test(v)) v = `'${v}`;
    return `"${v.replaceAll('"', '""')}"`;
  };
  const rows = [
    [
      "ลำดับ",
      "กลุ่ม",
      "สี Wristband",
      "หมายเลข",
      "รางวัล",
      "โหมด",
      "เวลาจับรางวัล (ISO)",
      "สถานะ",
      "เวลายกเลิก (ISO)",
    ],
    ...s.awards.map((a, i) => [
      i + 1,
      groups[a.color].name,
      bandPalette[awardBand(a)].label,
      a.number,
      a.prize,
      a.mode,
      a.drawnAt,
      a.voidedAt ? "ยกเลิก" : "ได้รับรางวัล",
      a.voidedAt ?? "",
    ]),
  ];
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
}
