import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Copy, Eye, EyeOff, Trash2 } from "lucide-react";
import type { DeckPage } from "./slideDeck";

/** What can be done with a page, from a right click on its small picture. */
export function SlideMenu({
  page,
  at,
  x,
  y,
  onCopy,
  onHide,
  onRemove,
  onClose,
}: {
  page: DeckPage;
  at: number;
  /** Where in the window it was asked for. */
  x: number;
  y: number;
  onCopy: () => void;
  onHide: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const [asked, setAsked] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;
  // Over everything, and whole within the window. Not an "auto" popover: letting go of the
  // right button would close it on a Mac.
  useLayoutEffect(() => {
    const box = menu.current!;
    box.showPopover();
    box.style.left = `${Math.max(8, Math.min(x, innerWidth - box.offsetWidth - 8))}px`;
    box.style.top = `${Math.max(8, Math.min(y, innerHeight - box.offsetHeight - 8))}px`;
    const before = document.activeElement as HTMLElement | null;
    box.querySelector("button")!.focus();
    // The keys go back to the list, unless something else was pressed or opened.
    return () => {
      if (box.contains(document.activeElement)) before?.focus();
    };
  }, [x, y]);
  useEffect(() => {
    const leave = (e: Event) => {
      if (!menu.current!.contains(e.target as Node | null)) close.current();
    };
    const gone = () => close.current();
    window.addEventListener("pointerdown", leave, true);
    window.addEventListener("wheel", leave, { capture: true, passive: true });
    window.addEventListener("resize", gone);
    window.addEventListener("blur", gone);
    return () => {
      window.removeEventListener("pointerdown", leave, true);
      window.removeEventListener("wheel", leave, true);
      window.removeEventListener("resize", gone);
      window.removeEventListener("blur", gone);
    };
  }, []);
  const act = (doIt: () => void) => () => {
    onClose();
    doIt();
  };
  return (
    <div
      ref={menu}
      popover="manual"
      className="slide-menu"
      role="menu"
      aria-label={`หน้า ${at + 1}`}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        // The arrow keys must not turn the slides here.
        e.stopPropagation();
        if (e.key === "Escape" || e.key === "Tab") {
          e.preventDefault();
          return onClose();
        }
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const items = [
          ...menu.current!.querySelectorAll<HTMLElement>("button:enabled"),
        ];
        const now = items.indexOf(document.activeElement as HTMLElement);
        items.at((now + step) % items.length)!.focus();
      }}
    >
      <button type="button" role="menuitem" onClick={act(onCopy)}>
        <Copy size={15} aria-hidden="true" />
        ทำสำเนา
      </button>
      <button type="button" role="menuitem" onClick={act(onHide)}>
        {page.hidden ? (
          <Eye size={15} aria-hidden="true" />
        ) : (
          <EyeOff size={15} aria-hidden="true" />
        )}
        {page.hidden ? "แสดงหน้านี้" : "ซ่อนหน้านี้"}
      </button>
      <button
        type="button"
        role="menuitem"
        className="is-danger"
        disabled={!page.added}
        onClick={() => (asked ? act(onRemove)() : setAsked(true))}
      >
        <Trash2 size={15} aria-hidden="true" />
        {asked ? "กดอีกครั้งเพื่อลบ" : "ลบหน้านี้"}
      </button>
      {!page.added && <p>หน้าจากไฟล์ซ่อนได้ แต่ลบไม่ได้</p>}
    </div>
  );
}
