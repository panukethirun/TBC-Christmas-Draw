export interface GroupAnimationInfo {
  id: string;
  name: string;
  /** "one": the numbers lock one by one; "all": together. */
  tempo: "one" | "all";
}
export const GROUP_ANIMATIONS: readonly GroupAnimationInfo[];
/** The colour step for the n-th round: its effect, and whether the cards form
    all at once (together) or one after another. */
export interface GroupColorPlan {
  kind: string;
  together: boolean;
}
/** index: the scene; one that brings its own colour effect (the grill's hot bars) keeps it. */
export function groupColorPlanFor(round: number, index: number): GroupColorPlan;
export function groupCelebrationFor(index: number): string;
export function supportsGroupShow(): boolean;
/** Where a number ended in the scene, and the look it carries into the result row. */
export interface GroupFinal {
  e: HTMLElement;
  /** lit: the number leaves its lantern and glows, with nothing behind it. */
  look: { bg?: string; color?: string; box?: boolean; lit?: boolean };
}
export function playGroupDraw(
  host: HTMLElement,
  options: {
    index: number;
    texts: string[];
    durationMs: number;
    maxNumber: number;
  },
): Promise<(GroupFinal | undefined)[]>;
export function handoffGroup(
  finals: (GroupFinal | undefined)[],
  cards: HTMLElement[],
  numbers: HTMLElement[],
  host: HTMLElement,
): Promise<void>;
export function colorizeGroup(
  cards: HTMLElement[],
  numbers: HTMLElement[],
  bands: { hex: string; ink: string }[],
  plan: GroupColorPlan,
): Promise<void>;
export function celebrateGroup(
  canvas: HTMLCanvasElement,
  cards: HTMLElement[],
  bands: string[],
  kind: string,
): void;
export function stopGroup(): void;
