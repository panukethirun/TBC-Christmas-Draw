export function carryFlames(
  card: HTMLElement,
  number: HTMLElement,
  els: Element[],
  stage: { left: number; top: number },
  ms: number,
  delay?: number,
): void;
export function holdRoom(card: Element, scene: Element, ms: number): void;
export function roomHeld(card: Element): boolean;
export function dropRoom(card: Element): void;
