// Picks the draw animation for each award: a shuffled cycle through every animation, so
// none repeats until all have played; then a new cycle starts (never with the last one).
export const ANIMATION_BAG_KEY = "noel-church-draw-animation-bag-v1";

interface Saved {
  total: number;
  bag: number[];
  last?: number;
  awardId?: string;
  index?: number;
}

type Store = Pick<Storage, "getItem" | "setItem">;

let memory: string | null = null;
const memoryStore: Store = {
  getItem: () => memory,
  setItem: (_key, value) => {
    memory = value;
  },
};

// Group draws keep a cycle of their own through the group animations.
export const GROUP_ANIMATION_BAG_KEY = "noel-church-group-animation-bag-v1";

function read(store: Store, total: number, key: string): Saved {
  try {
    const raw = store.getItem(key);
    const s = raw ? (JSON.parse(raw) as Saved) : null;
    const valid = (n: unknown) =>
      Number.isInteger(n) && (n as number) >= 0 && (n as number) < total;
    if (
      s &&
      s.total === total &&
      Array.isArray(s.bag) &&
      s.bag.every(valid) &&
      new Set(s.bag).size === s.bag.length
    )
      return {
        ...s,
        last: valid(s.last) ? s.last : undefined,
        index: valid(s.index) ? s.index : undefined,
      };
  } catch {
    // Unreadable data starts a fresh cycle.
  }
  return { total, bag: [] };
}

function shuffled(
  total: number,
  last: number | undefined,
  random: () => number,
) {
  const bag = Array.from({ length: total }, (_, i) => i);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  // The bag is used from its end: keep a new cycle from opening with the previous animation.
  if (total > 1 && bag[bag.length - 1] === last)
    [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
  return bag;
}

export function animationForAward(
  awardId: string,
  total: number,
  store: Store = typeof localStorage === "undefined"
    ? memoryStore
    : localStorage,
  random: () => number = Math.random,
  key: string = ANIMATION_BAG_KEY,
): number {
  const saved = read(store, total, key);
  // The same award (a re-render, a reopened screen) keeps its animation.
  if (saved.awardId === awardId && saved.index !== undefined)
    return saved.index;
  const bag = saved.bag.length
    ? [...saved.bag]
    : shuffled(total, saved.last, random);
  const index = bag.pop()!;
  const next: Saved = { total, bag, last: index, awardId, index };
  try {
    store.setItem(key, JSON.stringify(next));
  } catch {
    memoryStore.setItem(key, JSON.stringify(next));
  }
  return index;
}
