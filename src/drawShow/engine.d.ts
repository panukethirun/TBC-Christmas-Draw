export interface DrawAnimationInfo {
  id: string;
  name: string;
}
export const ANIMATIONS: readonly DrawAnimationInfo[];
export function colorEffectFor(id: string): string;
export type DrawEnding =
  | "push"
  | "through"
  | "lift"
  | "carry"
  | "float"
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
): void;
export function stopCelebration(): void;
