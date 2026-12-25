export interface DrawAnimationInfo {
  id: string;
  name: string;
}
export const ANIMATIONS: readonly DrawAnimationInfo[];
/** The animations single draws take turns through, as indexes into ANIMATIONS. */
export const DRAWN: readonly number[];
/** The scenes made for the special prizes, first to last. */
export const SPECIALS: readonly number[];
/** The scene of a special prize, 1–3, as an index into ANIMATIONS. */
export function specialScene(prize: number): number;
/** Loads what the scene of a special prize needs, before it is drawn; 0 needs nothing. */
export function prepareSpecial(prize: number): void;
export function colorEffectFor(id: string): string;
export type DrawEnding =
  | "lift"
  | "carry"
  | "follow"
  | "flame"
  | "glide"
  | "lookup"
  | "tear"
  | "shed"
  | "own";
/** How long a scene runs whatever the draw setting; 0 when it follows the setting. */
export function ownDrawMs(index: number): number;
export function endingFor(id: string): DrawEnding;
export function celebrationFor(id: string): string;
export function supportsDrawShow(): boolean;
export function playDraw(
  host: HTMLElement,
  options: {
    index: number;
    text: string;
    durationMs: number;
    maxNumber: number;
  },
): Promise<void>;
export function stopColor(): void;
export interface Handoff {
  rect: { left: number; top: number; width: number; height: number } | null;
  fade: Element[];
  exact: boolean;
  /** How the number looks in the scene; null when it is drawn on a canvas. */
  look: NumberLook | null;
  /** The radius of the ring of sparks round the number, in scene pixels; 0 for none. */
  ring: number;
}
export interface NumberLook {
  color: string;
  textShadow: string;
  bgColor?: string;
  bgImage?: string;
  bgSize?: string;
  bgPosition?: string;
  bgRepeat?: string;
}
export function takeHandoff(): Handoff | null;
export function digitsRect(e: Element): {
  left: number;
  top: number;
  width: number;
  height: number;
};
export function stopDraw(): void;
export function colorize(
  card: HTMLElement,
  text: string,
  band: string,
  kind: string,
): Promise<void>;
export function celebrate(
  canvas: HTMLCanvasElement,
  card: HTMLElement | null,
  kind: string,
  band: string,
  /** One that stays starts as it is later on, without its opening. */
  settled?: boolean,
): void;
/** Ends the celebration on that canvas. soft: one that stays fades away instead of going
    at once. */
export function stopCelebration(
  canvas: HTMLCanvasElement | null,
  soft?: boolean,
): void;
/** Whether a celebration goes on until the next draw. */
export function staysOn(kind: string): boolean;
