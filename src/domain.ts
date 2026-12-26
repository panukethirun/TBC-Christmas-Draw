import {
  BUNDLED_DECK,
  changeDeck,
  EARLIER_VERSIONS,
  fileDeck,
  savedDeck,
  savedUpload,
  SLIDE_COUNT,
  SLIDES_VERSION,
  withFarewell,
  stepFrom,
  themeOn,
  withSongs,
} from "./slideDeck";
import type { Deck, DeckChange, DeckStep, SlidesUpload } from "./slideDeck";

export type Color = "red" | "blue";
export type Mode = "all" | "members" | "guests";
export type Counts = Record<Color, number>;
/* ink: the digits on a card. Every colour uses the same soft warm white, so the numbers
   look alike on all cards. Orange and yellow are sampled from photos of the real
   wristbands. inkFor in the draw show returns the same value. */
const CARD_INK = "#fff4dc";
export const bandPalette = {
  red: { label: "สีแดง", hex: "#a83a50", ink: CARD_INK },
  blue: { label: "สีน้ำเงิน", hex: "#305f9c", ink: CARD_INK },
  green: { label: "สีเขียว", hex: "#327452", ink: CARD_INK },
  purple: { label: "สีม่วง", hex: "#754f93", ink: CARD_INK },
  orange: { label: "สีส้ม", hex: "#f17d13", ink: CARD_INK },
  pink: { label: "สีชมพู", hex: "#a04471", ink: CARD_INK },
  yellow: { label: "สีเหลือง", hex: "#d8bf0a", ink: CARD_INK },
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
  // Winners drawn together in one round share its groupId; a single draw has none.
  groupId?: string;
  // Which special prize it was drawn as, from 1: a redraw is the same one.
  special?: number;
  // The draw scene its round was drawn with, whose picture is on the card (see
  // src/cardScenes.ts).
  scene?: string;
}
export type AllSplit = "ratio" | "standard";
export const isAllSplit = (value: unknown): value is AllSplit =>
  value === "ratio" || value === "standard";
/** Single draws and group draws have scenes of their own. */
export type SceneSet = "single" | "group";
export type ScenesOff = Record<SceneSet, string[]>;
export interface DrawState {
  version: 1;
  counts: Counts;
  bandColors: BandColors;
  mode: Mode;
  prize: string;
  // How long a single draw's animation runs.
  drawDurationMs: number;
  // The same for a group draw, by its size: only the sizes that were set. Read any size
  // with drawDurationFor.
  groupDurationsMs: Record<number, number>;
  allGuestWeight: number;
  // All mode: "ratio" first picks a group by allGuestWeight; "standard" gives every
  // remaining entrant the same chance, so each group's share follows its size.
  allSplit: AllSplit;
  awards: Award[];
  // How many winners one press of the draw button picks: 1, or a group of 2–5.
  groupSize: number;
  // Rounds are this special prize, 1–3, or 0 for none: one winner, always a guest, with a
  // scene of its own that no other draw plays (SPECIALS in src/drawShow/engine.js).
  special: number;
  // The draw scenes ticked off in the Admin, by id: real draws leave them out. Kept as the
  // ones left out, so a new scene starts ticked.
  scenesOff: ScenesOff;
  // animation: the draw show both screens play for this award (see src/drawShow).
  // group: every winner of a group draw, in order (award is the first of them); a
  // group plays its own set of animations (see src/drawShow/groupEngine.js).
  // startAt: the first draw opens with the waiting scene giving way to the stage, and
  // its show starts then; every other draw starts at once.
  pending: {
    award: Award;
    revealAt: number;
    startAt?: number;
    animation?: number;
    group?: Award[];
  } | null;
  // The award (a group's first) whose show was cut short: every screen goes straight to
  // its final card. Kept until another one is.
  skippedShow: string | null;
  // The standby screen is up. Null while the screens show the draw.
  performance: StagePerformance | null;
  // The stage is back at the waiting scene though winners have been drawn: the last round
  // is off it until the next draw, which opens through the gate as the first one does.
  atGate: boolean;
  // The PowerPoint slides (slideShow.ts).
  slides: SlidesOnShow;
  // One theme for the whole show: the standby and the draw screen, on every screen.
  theme: SceneTheme;
  // How bright the Presentation screen is, in percent: lowered for a dark room.
  brightness: number;
  // The same for the Admin, which is dimmed on its own.
  adminBrightness: number;
  // Whether the Presentation shows the ribbon of announced winners under the stage.
  showAwards: boolean;
}
// 1–4 are songs; 5 is the standby screen shown between parts of the evening.
export const PERFORMANCE_IDS = [1, 2, 3, 4, 5] as const;
export type PerformanceId = (typeof PERFORMANCE_IDS)[number];
export const STANDBY_ID = 5;
/** What is up in place of the draw: the standby screen. The songs are pages of the slides. */
export interface StagePerformance {
  id: typeof STANDBY_ID;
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
export interface SlidesOnShow {
  // From 0, in the deck.
  page: number;
  // On the Presentation now, over whatever else it shows: while the Admin's PowerPoint
  // page is open.
  open: boolean;
  // The pages as arranged in the app, or null for the file's own.
  deck: Deck | null;
  // The bundled file the deck was arranged from.
  version: string;
  // The file shown in place of the bundled one, or null.
  upload: SlidesUpload | null;
}
/** The pages of the show, hidden ones too. */
export const deckOf = ({
  deck,
  upload,
}: Pick<SlidesOnShow, "deck" | "upload">): Deck =>
  deck ?? (upload ? fileDeck(upload.count) : BUNDLED_DECK);
const savedSlides = (value: unknown): SlidesOnShow => {
  const saved = (value ?? {}) as Partial<SlidesOnShow>;
  const { page, open } = saved;
  const upload = savedUpload(saved.upload);
  // An uploaded file never changes under its id, but the bundled one may with the app.
  let deck: Deck | null = null;
  if (upload) deck = savedDeck(saved.deck, upload.count);
  else if (
    saved.version === SLIDES_VERSION ||
    EARLIER_VERSIONS.includes(saved.version)
  ) {
    deck = savedDeck(saved.deck, SLIDE_COUNT);
    // Arranged before the songs had pages of their own.
    if (deck) deck = withSongs(deck);
    if (deck && saved.version !== SLIDES_VERSION) deck = withFarewell(deck);
  }
  const { length } = deckOf({ deck, upload });
  return {
    page:
      Number.isSafeInteger(page) && page! >= 0 && page! < length ? page! : 0,
    open: open === true,
    deck,
    version: SLIDES_VERSION,
    upload,
  };
};
/** Show an uploaded file from its first page, or the bundled one again. What was changed
    about the last file's slides goes with it. */
export const swapSlidesFile = (
  s: DrawState,
  upload: SlidesUpload | null,
): DrawState => ({
  ...s,
  slides: { ...s.slides, page: 0, deck: null, upload },
});
/** Put the slides on the Presentation, or take them off, which leaves the standby screen
    whatever was up before them, and the draw behind it at its waiting scene. A draw under
    way stays on. */
export function openSlides(s: DrawState, open: boolean): DrawState {
  if (s.slides.open === open || (open && s.pending)) return s;
  const next = { ...s, slides: { ...s.slides, open } };
  if (open || s.pending) return next;
  return {
    ...(s.performance ? next : setPerformance(next, STANDBY_ID)),
    atGate: true,
  };
}
/** Where to turn: a step past the hidden pages, or a page by its number, from 0. */
export type SlideTurn = DeckStep | number;
/** Turn the page, stopping at either end. Some pages of the bundled file bring a theme with
    them, for the whole show. */
export function turnSlide(s: DrawState, to: SlideTurn): DrawState {
  const { page } = s.slides;
  const deck = deckOf(s.slides);
  const next =
    typeof to === "number"
      ? Math.min(Math.max(to, 0), deck.length - 1)
      : stepFrom(deck, page, to);
  if (next === page) return s;
  const turned = { ...s, slides: { ...s.slides, page: next } };
  const theme = s.slides.upload ? undefined : themeOn(deck[next]);
  return theme ? setTheme(turned, theme) : turned;
}
/** Arrange the pages, or change their words. The page on show stays on, wherever it goes. */
export function editSlides(
  s: DrawState,
  change: DeckChange | "restore",
): DrawState {
  const deck = deckOf(s.slides);
  const { upload } = s.slides;
  const next =
    change === "restore"
      ? deckOf({ deck: null, upload })
      : changeDeck(deck, change, upload ? upload.blank : undefined);
  if (next === deck) return s;
  const { id } = deck[s.slides.page];
  const at = next.findIndex((page) => page.id === id);
  return {
    ...s,
    slides: {
      ...s.slides,
      deck: change === "restore" ? null : next,
      page: at < 0 ? Math.min(s.slides.page, next.length - 1) : at,
    },
  };
}
// The show's theme: by day, after dark, or under snow.
export const SCENE_THEMES = ["day", "night", "snow"] as const;
export type SceneTheme = (typeof SCENE_THEMES)[number];
const isSceneTheme = (value: unknown): value is SceneTheme =>
  SCENE_THEMES.includes(value as SceneTheme);
// Before there was one theme, the time of day was the ending of the standby
// picture's name; data saved then keeps it.
const savedTheme = (theme: unknown, standby: unknown): SceneTheme => {
  if (isSceneTheme(theme)) return theme;
  const time = /^(?:stable|manger|redrawn)(Starry|Snow)$/.exec(
    String(standby),
  )?.[1];
  return time === "Starry" ? "night" : time === "Snow" ? "snow" : "day";
};
export function setTheme(s: DrawState, theme: SceneTheme): DrawState {
  return s.theme === theme ? s : { ...s, theme };
}
// The Presentation and the Admin are dimmed apart from each other, down to
// MIN_BRIGHTNESS, in BRIGHTNESS_STEP steps.
export type DimmedScreen = "admin" | "presentation";
export const MIN_BRIGHTNESS = 30;
export const BRIGHTNESS_STEP = 5;
export const isBrightness = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= MIN_BRIGHTNESS &&
  (value as number) <= 100 &&
  (value as number) % BRIGHTNESS_STEP === 0;
export function setBrightness(
  s: DrawState,
  screen: DimmedScreen,
  brightness: number,
): DrawState {
  const field = screen === "admin" ? "adminBrightness" : "brightness";
  const value = Math.min(
    100,
    Math.max(
      MIN_BRIGHTNESS,
      Math.round(brightness / BRIGHTNESS_STEP) * BRIGHTNESS_STEP,
    ),
  );
  return s[field] === value ? s : { ...s, [field]: value };
}
/** Show or hide the ribbon of announced winners on the Presentation. */
export function setShowAwards(s: DrawState, showAwards: boolean): DrawState {
  return s.showAwards === showAwards ? s : { ...s, showAwards };
}
/** Switch both screens to the standby screen, or back to the draw with null: on its last
    result, or at its waiting scene when the slides were what the standby followed. */
export function setPerformance(
  s: DrawState,
  id: typeof STANDBY_ID | null,
  now = Date.now(),
): DrawState {
  if (id === null) return s.performance ? { ...s, performance: null } : s;
  if (s.pending) throw new Error("กรุณารอให้การสุ่มเสร็จก่อนเปิดหน้าพัก");
  return { ...s, performance: { id, startedAt: now }, atGate: false };
}
/** Switch both screens from the standby screen to the draw's waiting scene. */
export function openGate(s: DrawState): DrawState {
  if (s.pending) throw new Error("กรุณารอให้การสุ่มเสร็จก่อน");
  return { ...s, performance: null, atGate: true };
}
export const STORAGE_KEY = "noel-church-lucky-draw-v1";
export const DEFAULT_PRIZE = "ของขวัญคริสต์มาส";
const DEFAULT_ALL_GUEST_WEIGHT = 70;
export const DRAW_DURATION = 1500;
// Until it is set, a full round of 5 runs GROUP_DRAW_MS and each winner fewer takes
// GROUP_STEP_MS off, so a small round does not drag.
export const GROUP_DRAW_MS = 5000;
const GROUP_STEP_MS = 600;
export const groupDrawMs = (size: number) =>
  GROUP_DRAW_MS - GROUP_STEP_MS * (MAX_GROUP_SIZE - size);
export const MIN_DRAW_SECONDS = 0.1;
export const MAX_DRAW_SECONDS = 60;
export const DRAW_SECONDS_STEP = 0.001;
export const MAX_PARTICIPANTS = 100_000;
export const MAX_GROUP_SIZE = 5;
/** How long a round of that many winners runs: each size keeps a time of its own. */
export const drawDurationFor = (s: DrawState, size = s.groupSize): number =>
  size === 1
    ? s.drawDurationMs
    : (s.groupDurationsMs[size] ?? groupDrawMs(size));
export function setDrawDuration(
  s: DrawState,
  size: number,
  ms: number,
): DrawState {
  if (drawDurationFor(s, size) === ms) return s;
  return size === 1
    ? { ...s, drawDurationMs: ms }
    : { ...s, groupDurationsMs: { ...s.groupDurationsMs, [size]: ms } };
}
export const isGroupSize = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= 1 &&
  (value as number) <= MAX_GROUP_SIZE;
export function setGroupSize(s: DrawState, groupSize: number): DrawState {
  if (!isGroupSize(groupSize))
    throw new Error(`จำนวนรางวัลต่อรอบต้องเป็น 1–${MAX_GROUP_SIZE}`);
  if (s.special) return { ...s, groupSize, special: 0, mode: "all" };
  return s.groupSize === groupSize ? s : { ...s, groupSize };
}
/** Which group is drawn from. The special prizes are for guests alone. */
export function setMode(s: DrawState, mode: Mode): DrawState {
  if (s.special && mode !== "guests")
    throw new Error("รางวัลพิเศษจับเฉพาะ Guests");
  return s.mode === mode ? s : { ...s, mode };
}
/** Ticks scenes on or off for real draws. all: every scene of the set, one of which stays on. */
export function setScenesOn(
  s: DrawState,
  set: SceneSet,
  ids: readonly string[],
  on: boolean,
  all: readonly string[],
): DrawState {
  const off = new Set(s.scenesOff[set]);
  ids.forEach((id) => (on ? off.delete(id) : off.add(id)));
  if (all.every((id) => off.has(id)))
    throw new Error("ต้องเลือกแอนิเมชันไว้อย่างน้อย 1 แบบ");
  return { ...s, scenesOff: { ...s.scenesOff, [set]: [...off] } };
}
/** How many special prizes there are, each with its own scene. */
export const SPECIAL_PRIZES = 3;
/** A special prize instead of 1–5 winners a round, drawn from the guests alone, until a
    number is picked again: that goes back to drawing from everyone. */
export function setSpecial(s: DrawState, special: number): DrawState {
  if (!savedSpecial(special))
    throw new Error(`รางวัลพิเศษต้องเป็น 1–${SPECIAL_PRIZES}`);
  return s.special === special && s.mode === "guests"
    ? s
    : { ...s, groupSize: 1, special, mode: "guests" };
}
/** Set for the same kind of round as the one this award was drawn in, with that many
    winners: the special prize it was, or the group it was drawn from, whatever has been
    picked since. */
export function likeRoundOf(
  s: DrawState,
  { special, mode }: Pick<Award, "special" | "mode">,
  size: number,
): DrawState {
  return special
    ? setSpecial(s, special)
    : { ...setGroupSize(s, size), mode };
}
// Saves from when there was only one say true.
const savedSpecial = (value: unknown): number =>
  value === true
    ? 1
    : Number.isInteger(value) &&
        (value as number) >= 1 &&
        (value as number) <= SPECIAL_PRIZES
      ? (value as number)
      : 0;
function withSavedSpecial({ special, ...award }: Award): Award {
  const prize = savedSpecial(special);
  return prize ? { ...award, special: prize } : award;
}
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
  groupDurationsMs: {},
  allGuestWeight: DEFAULT_ALL_GUEST_WEIGHT,
  allSplit: "ratio",
  awards: [],
  groupSize: 1,
  special: 0,
  scenesOff: { single: [], group: [] },
  pending: null,
  skippedShow: null,
  performance: null,
  slides: {
    page: 0,
    open: false,
    deck: null,
    version: SLIDES_VERSION,
    upload: null,
  },
  atGate: false,
  theme: "day",
  brightness: 100,
  adminBrightness: 100,
  showAwards: false,
});
export const identity = (p: Pick<Award, "color" | "number">) =>
  `${p.color}:${p.number}`;
export const numberLabel = (n: number) => String(n).padStart(3, "0");
export const awardBand = (
  award: Pick<Award, "color" | "bandColor">,
): BandColor => (isBandColor(award.bandColor) ? award.bandColor : award.color);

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
/** Every winner a pending draw reserves: the whole group, or its one award. */
export const pendingAwards = (s: DrawState): Award[] =>
  s.pending ? (s.pending.group ?? [s.pending.award]) : [];
/** The winners of the latest round still standing: the latest award, with the rest of
    its group when it was drawn in one. */
export function latestRound(s: DrawState): Award[] {
  const latest = latestAward(s);
  if (!latest) return [];
  if (!latest.groupId) return [latest];
  return activeAwards(s).filter((a) => a.groupId === latest.groupId);
}
/** How many rounds have been drawn: a group counts once. */
export function roundCount(s: DrawState): number {
  return new Set(activeAwards(s).map((a) => a.groupId ?? a.id)).size;
}
export interface AwardRound {
  id: string;
  /** Null once every winner of the round has been voided: it no longer counts. */
  round: number | null;
  awards: Award[];
}
/** Every round in the order drawn, voided results included. Rounds are numbered as in
    roundCount, so the history and the draw page agree. */
export function awardRounds(s: DrawState): AwardRound[] {
  const rounds = new Map<string, AwardRound>();
  for (const award of s.awards) {
    const id = award.groupId ?? award.id;
    const entry = rounds.get(id) ?? { id, round: null, awards: [] };
    entry.awards.push(award);
    rounds.set(id, entry);
  }
  let count = 0;
  for (const entry of rounds.values())
    if (entry.awards.some((a) => !a.voidedAt)) entry.round = ++count;
  return [...rounds.values()];
}
/** The Presentation ribbon: earlier awards, newest first. The latest round is left out
    while it stands on the stage, which is until the next draw begins. `more` says
    that further awards follow the `limit` shown. */
export function ribbonAwards(s: DrawState, limit = 5) {
  const earlier = activeAwards(s)
    .reverse()
    .slice(s.pending || s.atGate ? 0 : latestRound(s).length);
  return { awards: earlier.slice(0, limit), more: earlier.length > limit };
}
export function remaining(s: DrawState): Counts {
  const left = { ...s.counts };
  for (const a of activeAwards(s)) left[a.color]--;
  for (const a of pendingAwards(s)) left[a.color]--;
  return left;
}
export function eligible(
  s: DrawState,
  mode: Mode = s.mode,
  skip?: string | Iterable<string>,
) {
  const used = new Set(activeAwards(s).map(identity));
  for (const a of pendingAwards(s)) used.add(identity(a));
  if (typeof skip === "string") used.add(skip);
  else if (skip) for (const id of skip) used.add(id);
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
  // A redraw passes the winners it just cancelled: they keep their right for later
  // draws but sit this one out, so the redraw cannot land on them again.
  skipped?: Pick<Award, "color" | "number"> | Pick<Award, "color" | "number">[],
): DrawState {
  if (s.pending) throw new Error("กำลังสุ่มรางวัล กรุณารอสักครู่");
  if (s.performance) throw new Error("กำลังแสดงอยู่ กรุณากลับไปหน้าจับรางวัลก่อน");
  const size = isGroupSize(s.groupSize) ? s.groupSize : 1;
  const left = remaining(s);
  // Skip only people who could be drawn, and never so many that the round cannot fill.
  const candidates = new Set(eligible(s, "all").map(identity));
  const skipList = (Array.isArray(skipped) ? skipped : skipped ? [skipped] : [])
    .map(identity)
    .filter((id) => candidates.has(id));
  const skip =
    skipList.length && left.red + left.blue - skipList.length >= size
      ? new Set(skipList)
      : new Set<string>();
  for (const id of skip) left[id.startsWith("red:") ? "red" : "blue"]--;
  const picked: { color: Color; number: number }[] = [];
  for (let i = 0; i < size; i++) {
    let mode = s.mode;
    if (mode === "all" && s.allSplit !== "standard") {
      if (left.red > 0 && left.blue > 0) {
        mode = rng(100) < s.allGuestWeight ? "guests" : "members";
      }
    }
    const taken = [...skip, ...picked.map(identity)];
    let pool = eligible(s, mode, taken);
    // In a one-group mode the cancelled winners may be the only ones left in it.
    if (!pool.length && skip.size)
      pool = eligible(s, mode, picked.map(identity));
    if (!pool.length)
      throw new Error(
        size > 1 && i > 0
          ? `สิทธิ์คงเหลือไม่พอสำหรับ ${size} รางวัล กรุณาลดจำนวนรางวัลต่อรอบ เพิ่มผู้เข้าร่วม หรือเปลี่ยนโหมด`
          : "ไม่มีสิทธิ์คงเหลือในกลุ่มนี้ กรุณาเพิ่มผู้เข้าร่วมหรือเปลี่ยนโหมด",
      );
    const participant = pool[rng(pool.length)];
    picked.push(participant);
    if (skip.has(identity(participant))) left[participant.color]++;
    left[participant.color]--;
  }
  const groupId = size > 1 ? crypto.randomUUID() : undefined;
  const awards: Award[] = picked.map((participant) => ({
    ...participant,
    bandColor: s.bandColors[participant.color],
    id: crypto.randomUUID(),
    prize: s.prize.trim() || DEFAULT_PRIZE,
    mode: s.mode,
    drawnAt: new Date(now).toISOString(),
    ...(groupId ? { groupId } : {}),
    ...(s.special && size === 1 ? { special: s.special } : {}),
  }));
  return {
    ...s,
    // Slides left open by another Admin window would cover the result.
    slides: s.slides.open ? { ...s.slides, open: false } : s.slides,
    pending: {
      award: awards[0],
      revealAt: now + drawDurationFor(s, size),
      ...(groupId ? { group: awards } : {}),
    },
  };
}
export function finishDraw(s: DrawState, now = Date.now()): DrawState {
  if (!s.pending || now < s.pending.revealAt) return s;
  return {
    ...s,
    pending: null,
    atGate: false,
    awards: [...s.awards, ...pendingAwards(s)],
  };
}
/** Ends the show of a drawn award on every screen: the result, in its colour, at once.
    A draw still pending is left to finish. */
export function skipShow(s: DrawState, id: string): DrawState {
  return s.pending || s.skippedShow === id ? s : { ...s, skippedShow: id };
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
    const assigned = [...activeAwards(s), ...pendingAwards(s)].filter(
      (a) => a.color === color,
    );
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
    const group = s.pending.group;
    if (group !== undefined) {
      // The group lists its first award as pending.award too: check each person once.
      if (
        !Array.isArray(group) ||
        group.length < 2 ||
        group.length > MAX_GROUP_SIZE ||
        group[0]?.id !== s.pending.award?.id
      )
        throw new Error("ข้อมูลการสุ่มไม่ถูกต้อง");
      group.forEach((a) => validate(a, true));
    } else validate(s.pending.award, true);
  }
  const special = s.groupSize === 1 ? savedSpecial(s.special) : 0;
  // Fill in settings missing from older saves without changing a reserved draw.
  return {
    ...s,
    mode: special ? "guests" : s.mode,
    bandColors:
      isBandColor(s.bandColors?.red) &&
      isBandColor(s.bandColors?.blue) &&
      s.bandColors.red !== s.bandColors.blue
        ? s.bandColors
        : { ...defaultBandColors },
    drawDurationMs: isDrawDuration(s.drawDurationMs)
      ? s.drawDurationMs
      : DRAW_DURATION,
    groupDurationsMs: Object.fromEntries(
      Object.entries(s.groupDurationsMs ?? {}).filter(
        ([size, ms]) =>
          Number(size) > 1 && isGroupSize(Number(size)) && isDrawDuration(ms),
      ),
    ),
    allGuestWeight: isAllGuestWeight(s.allGuestWeight)
      ? s.allGuestWeight
      : DEFAULT_ALL_GUEST_WEIGHT,
    allSplit: isAllSplit(s.allSplit) ? s.allSplit : "ratio",
    skippedShow: typeof s.skippedShow === "string" ? s.skippedShow : null,
    // Saved when the songs were still beside the draw: standby in their place.
    performance: isStagePerformance(s.performance)
      ? { ...s.performance, id: STANDBY_ID }
      : null,
    atGate: s.atGate === true,
    slides: savedSlides(s.slides),
    theme: savedTheme(s.theme, (s as { standby?: unknown }).standby),
    brightness: isBrightness(s.brightness) ? s.brightness : 100,
    // Saved when both screens were dimmed together: the Admin stays as it was.
    adminBrightness:
      [s.adminBrightness, s.brightness].find(isBrightness) ?? 100,
    showAwards: s.showAwards === true,
    groupSize: isGroupSize(s.groupSize) ? s.groupSize : 1,
    special,
    awards: s.awards.map(withSavedSpecial),
    scenesOff: {
      single: idList(s.scenesOff?.single),
      group: idList(s.scenesOff?.group),
    },
    // A bad animation choice is dropped, not fatal: the screens pick one themselves.
    pending:
      s.pending && !isAnimationIndex(s.pending.animation)
        ? {
            award: withSavedSpecial(s.pending.award),
            revealAt: s.pending.revealAt,
            ...(s.pending.group ? { group: s.pending.group } : {}),
          }
        : s.pending && {
            ...s.pending,
            award: withSavedSpecial(s.pending.award),
          },
  };
}
const idList = (value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((id) => typeof id === "string"))]
    : [];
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
