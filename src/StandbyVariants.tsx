import type { StandbyStyle } from "./domain";

/* The standby screen's three lines (the church, the greeting and the date)
   and the names of its pictures, as listed in Collections. */

function DateStar() {
  return (
    <svg viewBox="0 0 40 40">
      <path d="M20 0 23 15 40 20 23 25 20 40 17 25 0 20 17 15Z" />
    </svg>
  );
}

/* The date stays, but quietly: it is shown on the day itself, so it is a small
   gold line between two stars rather than a banner. */
export function StandbyHeading() {
  return (
    <div className="sb-heading">
      <span className="sb-church">Thonburi Baptist Church</span>
      <strong className="sb-title">Happy Christmas</strong>
      <span className="sb-divider">
        <i />
        <DateStar />
        <i />
      </span>
      <span className="sb-date">
        <DateStar />
        26 December 2026
        <DateStar />
      </span>
    </div>
  );
}

export const standbyVariants: Record<
  StandbyStyle,
  { label: string; note: string }
> = {
  stable: { label: "คอกพระกุมาร", note: "คอกพระกุมาร ต้นคริสต์มาส และลูกแกะ" },
  stableStarry: {
    label: "คอกพระกุมาร · ยามค่ำ",
    note: "คอกพระกุมารฉากแรกทุกอย่าง แต่ท้องฟ้าเป็นกลางคืนมีดาว",
  },
  stableSnow: {
    label: "คอกพระกุมาร · หิมะ",
    note: "คอกพระกุมารยามค่ำทุกอย่าง แต่มีหิมะตก ปกคลุมหลังคา ต้นไม้ ของขวัญ และพื้น",
  },
  manger: {
    label: "คอกพระกุมาร Opus 5.6",
    note: "คอกพระกุมารกลางจอใต้ดาวเบธเลเฮม มีโมบายห้อย นักปราชญ์ และคนเลี้ยงแกะ",
  },
  mangerStarry: {
    label: "คอกพระกุมาร Opus 5.6 · ยามค่ำ",
    note: "คอกพระกุมารใต้ดาวเบธเลเฮมทุกอย่าง แต่เป็นกลางคืนมีดาว แสงส่องลงที่รางหญ้า",
  },
  mangerSnow: {
    label: "คอกพระกุมาร Opus 5.6 · หิมะ",
    note: "คอกพระกุมารใต้ดาวเบธเลเฮมยามค่ำทุกอย่าง แต่มีหิมะตก ปกคลุมหลังคา ต้นปาล์ม และเนินเขา",
  },
  redrawn: {
    label: "คอกพระกุมาร แบบที่ 3",
    note: "จัดวางเหมือนคอกพระกุมารแบบแรกทุกอย่าง แต่วาดใหม่ทุกชิ้น",
  },
  redrawnStarry: {
    label: "คอกพระกุมาร แบบที่ 3 · ยามค่ำ",
    note: "คอกพระกุมารแบบที่ 3 ทุกอย่าง แต่ท้องฟ้าเป็นกลางคืนมีดาว",
  },
  redrawnSnow: {
    label: "คอกพระกุมาร แบบที่ 3 · หิมะ",
    note: "คอกพระกุมารแบบที่ 3 ยามค่ำทุกอย่าง แต่มีหิมะตก ปกคลุมหลังคา ต้นไม้ และของขวัญ",
  },
};
export type StandbyVariant = StandbyStyle;
