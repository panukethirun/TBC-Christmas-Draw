export interface GroupAnimationInfo {
  id: string;
  name: string;
  /** "one": the numbers lock one by one; "all": together. */
  tempo: "one" | "all";
}
export const GROUP_ANIMATIONS: readonly GroupAnimationInfo[];
export function groupColorEffectFor(index: number): string;
export function groupCelebrationFor(index: number): string;
export function supportsGroupShow(): boolean;
/** Where a number ended in the scene, and the look it carries into the result row. */
export interface GroupFinal {
  e: HTMLElement;
  look: { bg?: string; color?: string; box?: boolean };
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
  kind: string,
): Promise<void>;
export function celebrateGroup(
  canvas: HTMLCanvasElement,
  cards: HTMLElement[],
  bands: string[],
  kind: string,
): void;
export function stopGroup(): void;
