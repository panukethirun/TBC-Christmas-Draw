export interface DrawAnimationInfo {
  id: string;
  name: string;
}
export const ANIMATIONS: readonly DrawAnimationInfo[];
export function colorEffectFor(id: string): string;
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
