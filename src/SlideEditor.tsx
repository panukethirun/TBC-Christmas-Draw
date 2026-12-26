import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import type { DeckChange, DeckPage } from "./slideDeck";

export const newPageId = () => `added-${Date.now().toString(36)}`;

/** Asks once more before it does what cannot be taken back. */
export function SureButton({
  icon,
  label,
  sure,
  small = true,
  disabled = false,
  onSure,
}: {
  icon: React.ReactNode;
  label: string;
  sure: string;
  small?: boolean;
  disabled?: boolean;
  onSure: () => void;
}) {
  const [asked, setAsked] = useState(false);
  return (
    <button
      className={`button ${small ? "button-sm" : ""} ${asked ? "button-danger" : "button-outline"}`}
      type="button"
      disabled={disabled}
      onClick={() => {
        setAsked(!asked);
        if (asked) onSure();
      }}
      onBlur={() => setAsked(false)}
    >
      {icon}
      {asked ? sure : label}
    </button>
  );
}

/** The words of one page, and what can be done with the page. The words are shown on the
    Admin's slide as they are typed, and saved, for the Presentation too, on leaving the box. */
export function SlideEditor({
  page,
  at,
  count,
  live,
  inFile,
  spills,
  changed,
  canAdd,
  onDraft,
  onPick,
  onEdit,
  onRemove,
  onBundled,
}: {
  page: DeckPage;
  at: number;
  count: number;
  /** The page on the Presentation. */
  live: number;
  /** What the page says in the file. */
  inFile: string[];
  /** Its words run off the slide. */
  spills: boolean;
  /** Something about the deck is not as in the file. */
  changed: boolean;
  /** The file has a slide that a blank page can borrow. */
  canAdd: boolean;
  onDraft: (text: string[]) => void;
  onPick: (id: string) => void;
  onEdit: (change: DeckChange | "restore") => Promise<void>;
  onRemove: () => void;
  /** Go back to the bundled file; only while an uploaded one is shown. */
  onBundled?: () => void;
}) {
  const [text, setText] = useState(() =>
    inFile.map((box, i) => page.text?.[i] ?? box),
  );
  const same = (a: string[], b: string[]) => a.join("\0") === b.join("\0");
  const saved = useRef(text);
  const save = (now: string[]) => {
    if (same(now, saved.current)) return;
    saved.current = now;
    void onEdit({
      type: "write",
      id: page.id,
      text: same(now, inFile) ? null : now,
    });
  };
  const write = (now: string[]) => {
    setText(now);
    onDraft(now);
  };
  // Leaving the page or the tab saves what is in the boxes too.
  const leave = useRef(() => {});
  leave.current = () => save(text);
  useEffect(() => () => leave.current(), []);
  const first = useRef<HTMLTextAreaElement>(null);
  // Not a copy whose words are the file's: the keys go on copying and pasting pages.
  const blank = !!page.added && !!page.text && !page.text.some(Boolean);
  useEffect(() => {
    if (blank) first.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const add = async (copy: boolean) => {
    save(text);
    const id = newPageId();
    await onEdit({ type: "add", id, after: page.id, copy });
    onPick(id);
  };
  return (
    <div className="slide-editor" role="group" aria-label="แก้ไขสไลด์">
      <h3>
        หน้า {at + 1}
        {page.hidden && <span> · ซ่อนอยู่</span>}
        {at === live && <span> · กำลังแสดงบนจอ</span>}
      </h3>
      {text.map((box, i) => (
        <label key={i}>
          {text.length > 1 ? `ข้อความ ${i + 1}` : "ข้อความ"}
          <textarea
            ref={i === 0 ? first : undefined}
            value={box}
            rows={Math.max(box.split("\n").length + 1, 3)}
            spellCheck={false}
            placeholder="พิมพ์ข้อความ ขึ้นบรรทัดใหม่ด้วย Enter"
            onChange={(e) =>
              write(text.map((old, j) => (j === i ? e.target.value : old)))
            }
            onBlur={() => save(text)}
          />
        </label>
      ))}
      {spills && (
        <p className="slide-editor-warning" role="status">
          <TriangleAlert size={15} aria-hidden="true" />
          ข้อความล้นขอบสไลด์ ลองตัดให้สั้นลงหรือแบ่งเป็น 2 หน้า
        </p>
      )}
      {!same(text, inFile) && !(page.added && page.text?.length) && (
        <button
          className="button button-sm button-outline"
          type="button"
          onClick={() => {
            write(inFile);
            save(inFile);
          }}
        >
          <RotateCcw size={14} aria-hidden="true" />
          คืนข้อความเดิม
        </button>
      )}
      <div className="slide-editor-actions">
        <button
          className="button button-sm button-outline"
          type="button"
          disabled={!canAdd}
          onClick={() => void add(false)}
        >
          <Plus size={14} aria-hidden="true" />
          เพิ่มหน้าใหม่
        </button>
        <button
          className="button button-sm button-outline"
          type="button"
          onClick={() => void add(true)}
        >
          <Copy size={14} aria-hidden="true" />
          ทำสำเนา
        </button>
        <button
          className="button button-sm button-outline"
          type="button"
          disabled={at === 0}
          onClick={() => void onEdit({ type: "move", id: page.id, to: at - 1 })}
        >
          <ArrowUp size={14} aria-hidden="true" />
          เลื่อนขึ้น
        </button>
        <button
          className="button button-sm button-outline"
          type="button"
          disabled={at === count - 1}
          onClick={() => void onEdit({ type: "move", id: page.id, to: at + 1 })}
        >
          <ArrowDown size={14} aria-hidden="true" />
          เลื่อนลง
        </button>
        <button
          className="button button-sm button-outline"
          type="button"
          onClick={() =>
            void onEdit({ type: "hide", id: page.id, hidden: !page.hidden })
          }
        >
          {page.hidden ? (
            <Eye size={14} aria-hidden="true" />
          ) : (
            <EyeOff size={14} aria-hidden="true" />
          )}
          {page.hidden ? "แสดงหน้านี้" : "ซ่อนหน้านี้"}
        </button>
        {page.added && (
          <SureButton
            icon={<Trash2 size={14} aria-hidden="true" />}
            label="ลบหน้านี้"
            sure="กดอีกครั้งเพื่อลบ"
            onSure={onRemove}
          />
        )}
      </div>
      <div className="slide-editor-foot">
        <p>การแก้ไขเก็บไว้ในเครื่องนี้ ไฟล์ PowerPoint เดิมไม่เปลี่ยน</p>
        {changed && (
          <SureButton
            icon={<RotateCcw size={14} aria-hidden="true" />}
            label="คืนสไลด์ทั้งชุดเป็นแบบเดิม"
            sure="กดอีกครั้ง การแก้ไขทั้งหมดจะหาย"
            onSure={() => {
              // What is in the boxes goes with the rest.
              saved.current = text;
              write(inFile);
              saved.current = inFile;
              void onEdit("restore");
            }}
          />
        )}
        {onBundled && (
          <SureButton
            icon={<Trash2 size={14} aria-hidden="true" />}
            label="เอาไฟล์ที่อัปโหลดออก"
            sure="กดอีกครั้ง กลับไปใช้ไฟล์ของแอป"
            onSure={() => {
              // Nothing typed here belongs to the bundled file.
              saved.current = text;
              onBundled();
            }}
          />
        )}
      </div>
    </div>
  );
}
