/* The standby screen's three lines: the church, the greeting and the date. */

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
