import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Award } from "./domain";
import { specialFrame } from "./cardScenes";
import { W } from "./cardArt/kit";
import "./special-card.css";

/* What stands round the plate of a special prize's card: a friend out of its scene, snow or
   clouds, and dust. The drawing (cardArt/special.ts) never changes once it is there; only
   the glints on it move, each a layer of its own, as the celebration goes on behind them. */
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
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    // The number's box, before any scaling of the stage or the animation. The plate has a
    // size of its own, in the middle of it.
    const box =
      ref.current?.parentElement?.querySelector<HTMLElement>(".winning-number");
    if (!box) return;
    const measure = () => {
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const u = size.w / W;
  const h = u ? size.h / u : 0;
  const measured = u > 0;
  const { special, color } = award;
  const frame = useMemo(
    () => (measured ? specialFrame({ special, color }, id) : null),
    [special, color, id, measured],
  );
  const layer = (side: "back" | "front") => (
    <svg
      className={`special-${side}`}
      viewBox={`${-W / 2} ${-h / 2} ${W} ${h}`}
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
                  left: size.w / 2 + x * u,
                  top: size.h / 2 + y * u,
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
