export interface RevealStart {
  card: HTMLElement;
  number: HTMLElement;
  /** What showed the number in the scene; hidden by now. */
  finals: Element[];
  scene: HTMLElement;
  /** Where the card starts, and how large, seen from its place. */
  x: number;
  y: number;
  kx: number;
  ky: number;
  ms: number;
}
export interface Reveal {
  carry(o: RevealStart): void;
  exit(scene: HTMLElement, ms: number): void;
}
export const REVEALS: Partial<Record<string, Reveal>>;
