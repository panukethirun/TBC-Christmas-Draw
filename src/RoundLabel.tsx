import { needles } from "./StageBackdrop";
import "./round-label.css";

const sprig = [
  needles("s1", [34, 30, 20, 26, 3, 34], 9),
  needles("s2", [34, 30, 24, 16, 10, 9], 9),
];

/* The plaque in the stage's bottom left corner, over everything on the stage: how many prizes have been drawn,
   that a draw is running, or that this one is only a trial. A sprig of the corner's fir is
   tucked behind it, and snow settles on it under the snow theme. */
export function RoundLabel({
  given,
  drawing,
  trialName,
}: {
  /** Prizes drawn so far, voided ones left out. */
  given: number;
  drawing: boolean;
  trialName?: string;
}) {
  if (trialName)
    return (
      <div className="round-corner">
        <span className="round-label is-trial">{`ทดลอง · ${trialName}`}</span>
      </div>
    );
  return (
    <div className="round-corner">
      <span className="round-label">
        <svg
          className="round-sprig"
          viewBox="0 0 40 44"
          fill="none"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {sprig.map((b, i) => (
            <g key={i}>
              <path d={b.under} stroke="#1f4a3a" strokeWidth="1.5" />
              <path d={b.stem} stroke="#5a4430" strokeWidth="1.4" />
              <path d={b.over} stroke="#3a6f57" strokeWidth="1.3" />
              <path className="bough-snow" d={b.snow} />
            </g>
          ))}
        </svg>
        <svg
          className="round-snow"
          viewBox="0 0 60 10"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M2 7C5 3.500 11 4.500 16 2.500S27 .5 33 2 45 3 50 4.500 57 5 58.500 7C56 8.600 53 7.400 50 8S46 9.600 43 8.200 36 7 32 8.200 26 10 22 8.400 15 7.600 11 8.300 5 8.500 2 7Z" />
        </svg>
        {drawing ? (
          <span className="round-words" lang="en">
            Drawing…
          </span>
        ) : (
          <span className="round-given">
            จับไปแล้ว <b>{given.toLocaleString()}</b> รางวัล
          </span>
        )}
      </span>
    </div>
  );
}
