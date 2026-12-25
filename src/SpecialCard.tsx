import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Award } from "./domain";
import { specialFrame } from "./cardScenes";
import { W } from "./cardArt/kit";
import "./special-card.css";

/* The frame of a special prize's card: ice, gold and fireworks, or a night sky, growing out
   past its edge. The drawing (cardArt/special.ts) never changes once it is there; only the
   glints on it move, each a layer of its own, as the celebration goes on behind them. */
export function SpecialCard({
  award,
  still = false,
}: {
  award: Award;
  /** Already there, as on the last round's card: it does not grow in. */
  still?: boolean;
}) {
  const id = `special-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0, r: 0 });
  useLayoutEffect(() => {
    // The number's box is the card, before any scaling of the stage or the animation.
    const box =
      ref.current?.parentElement?.querySelector<HTMLElement>(".winning-number");
    if (!box) return;
    const measure = () => {
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const r = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0;
      setSize((s) => (s.w === w && s.h === h && s.r === r ? s : { w, h, r }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const u = size.w / W;
  const h = u ? size.h / u : 0;
  const r = u ? size.r / u : 0;
  const { special, color } = award;
  const frame = useMemo(
    () => (h ? specialFrame({ special, color }, id, h, r) : null),
    [special, color, id, h, r],
  );
  const layer = (side: "back" | "front") => (
    <svg
      className={`special-${side}`}
      viewBox={`0 0 ${W} ${h}`}
      // Drawn by us from numbers alone.
      dangerouslySetInnerHTML={{ __html: frame![side] }}
    />
  );
  return (
    <div
      ref={ref}
      className={`special-frame ${still ? "is-still" : ""}`}
      aria-hidden="true"
    >
      {frame && (
        <>
          {layer("back")}
          {layer("front")}
          {frame.glints.map(([x, y, s], i) => (
            <i
              key={i}
              style={
                {
                  left: x * u,
                  top: y * u,
                  width: s * 2 * u,
                  height: s * 2 * u,
                  "--wait": `${((i * 0.77) % 3.1).toFixed(2)}s`,
                } as CSSProperties
              }
            />
          ))}
        </>
      )}
    </div>
  );
}
