/* "I am a C": the lyrics and their timing, measured frame by frame from the clip
   "Final_คลิปเปิดตัว_I am a C.mp4" (24 fps), in seconds from the start of the song.
   Each scene shows its lead words, then spells a word one letter at a time. */
export type LyricColor = "gold" | "green";
export interface LyricScene {
  start: number;
  end: number;
  lead: string[];
  /** When each lead word appears. */
  leadAt: number[];
  /** Spelled words; at[i] is when letter i appears. */
  spell: { word: string; color: LyricColor; at: number[] }[];
  icon?: "heart" | "crown";
}
export const iAmACLyrics: LyricScene[] = [
  {
    start: 18.75,
    end: 20.88,
    lead: ["I", "am", "a"],
    leadAt: [18.75, 18.91, 19.08],
    spell: [{ word: "C", color: "gold", at: [19.25] }],
  },
  {
    start: 20.92,
    end: 23.08,
    lead: ["I", "am", "a"],
    leadAt: [20.92, 21.09, 21.25],
    spell: [{ word: "CH", color: "gold", at: [21.42, 21.54] }],
  },
  {
    start: 23.21,
    end: 27.29,
    lead: ["I", "am", "a"],
    leadAt: [23.21, 23.46, 23.71],
    spell: [
      {
        word: "CHRISTIAN",
        color: "gold",
        at: [24.0, 24.21, 24.42, 24.58, 24.79, 25.0, 25.21, 25.42, 25.58],
      },
    ],
  },
  {
    start: 27.42,
    end: 29.71,
    lead: ["And", "I", "have"],
    leadAt: [27.42, 27.67, 27.92],
    spell: [
      {
        word: "CHRIST",
        color: "gold",
        at: [28.08, 28.25, 28.46, 28.67, 28.88, 29.08],
      },
    ],
  },
  {
    start: 29.79,
    end: 31.71,
    lead: ["in", "my"],
    leadAt: [29.79, 30.12],
    spell: [
      { word: "HEART", color: "gold", at: [30.29, 30.42, 30.58, 30.75, 30.92] },
    ],
    icon: "heart",
  },
  {
    start: 31.79,
    end: 36.0,
    lead: ["And", "I", "will"],
    leadAt: [31.79, 32.29, 32.79],
    spell: [
      { word: "LIVE", color: "gold", at: [32.83, 33.0, 33.21, 33.42] },
      {
        word: "ETERNALLY",
        color: "green",
        at: [33.58, 33.75, 33.92, 34.12, 34.29, 34.5, 34.71, 34.88, 35.08],
      },
    ],
    icon: "crown",
  },
  {
    start: 36.08,
    end: 38.25,
    lead: ["I", "am", "a"],
    leadAt: [36.08, 36.27, 36.46],
    spell: [{ word: "C", color: "gold", at: [36.62] }],
  },
  {
    start: 38.29,
    end: 40.25,
    lead: ["I", "am", "a"],
    leadAt: [38.29, 38.45, 38.62],
    spell: [{ word: "CH", color: "gold", at: [38.75, 38.92] }],
  },
  {
    start: 40.38,
    end: 44.67,
    lead: ["I", "am", "a"],
    leadAt: [40.38, 40.63, 40.88],
    spell: [
      {
        word: "CHRISTIAN",
        color: "gold",
        at: [41.17, 41.38, 41.58, 41.75, 41.96, 42.17, 42.38, 42.58, 42.75],
      },
    ],
  },
  {
    start: 44.79,
    end: 47.08,
    lead: ["And", "I", "have"],
    leadAt: [44.79, 45.02, 45.25],
    spell: [
      {
        word: "CHRIST",
        color: "gold",
        at: [45.42, 45.62, 45.83, 46.04, 46.25, 46.42],
      },
    ],
  },
  {
    start: 47.17,
    end: 49.08,
    lead: ["in", "my"],
    leadAt: [47.17, 47.5],
    spell: [
      { word: "HEART", color: "gold", at: [47.67, 47.79, 47.96, 48.12, 48.29] },
    ],
    icon: "heart",
  },
  {
    start: 49.17,
    end: 53.38,
    lead: ["And", "I", "will"],
    leadAt: [49.17, 49.67, 50.17],
    spell: [
      { word: "LIVE", color: "gold", at: [50.21, 50.38, 50.58, 50.75] },
      {
        word: "ETERNALLY",
        color: "green",
        at: [50.92, 51.12, 51.29, 51.5, 51.67, 51.88, 52.08, 52.25, 52.42],
      },
    ],
    icon: "crown",
  },
  {
    start: 53.46,
    end: 55.58,
    lead: ["I", "am", "a"],
    leadAt: [53.46, 53.64, 53.83],
    spell: [{ word: "C", color: "gold", at: [54.0] }],
  },
  {
    start: 55.67,
    end: 57.62,
    lead: ["I", "am", "a"],
    leadAt: [55.67, 55.84, 56.0],
    spell: [{ word: "CH", color: "gold", at: [56.12, 56.25] }],
  },
  {
    start: 57.75,
    end: 61.83,
    lead: ["I", "am", "a"],
    leadAt: [57.75, 58.0, 58.25],
    spell: [
      {
        word: "CHRISTIAN",
        color: "gold",
        at: [58.54, 58.75, 58.92, 59.12, 59.33, 59.54, 59.75, 59.92, 60.12],
      },
    ],
  },
  {
    start: 61.96,
    end: 64.25,
    lead: ["And", "I", "have"],
    leadAt: [61.96, 62.19, 62.42],
    spell: [
      {
        word: "CHRIST",
        color: "gold",
        at: [62.58, 62.79, 63.0, 63.21, 63.42, 63.58],
      },
    ],
  },
  {
    start: 64.33,
    end: 66.25,
    lead: ["in", "my"],
    leadAt: [64.33, 64.67],
    spell: [
      { word: "HEART", color: "gold", at: [64.83, 64.96, 65.12, 65.29, 65.46] },
    ],
    icon: "heart",
  },
  {
    start: 66.33,
    end: 70.54,
    lead: ["And", "I", "will"],
    leadAt: [66.33, 66.83, 67.33],
    spell: [
      { word: "LIVE", color: "gold", at: [67.38, 67.54, 67.75, 67.92] },
      {
        word: "ETERNALLY",
        color: "green",
        at: [68.08, 68.29, 68.46, 68.67, 68.83, 69.04, 69.25, 69.42, 69.58],
      },
    ],
    icon: "crown",
  },
  {
    start: 70.62,
    end: 72.62,
    lead: ["I", "am", "a"],
    leadAt: [70.62, 70.81, 71.0],
    spell: [{ word: "C", color: "gold", at: [71.17] }],
  },
  {
    start: 72.71,
    end: 74.88,
    lead: ["I", "am", "a"],
    leadAt: [72.71, 72.88, 73.04],
    spell: [{ word: "CH", color: "gold", at: [73.17, 73.29] }],
  },
  {
    start: 74.96,
    end: 79.08,
    lead: ["I", "am", "a"],
    leadAt: [74.96, 75.21, 75.46],
    spell: [
      {
        word: "CHRISTIAN",
        color: "gold",
        at: [75.75, 75.96, 76.17, 76.38, 76.58, 76.75, 76.96, 77.17, 77.38],
      },
    ],
  },
  {
    start: 79.21,
    end: 81.46,
    lead: ["And", "I", "have"],
    leadAt: [79.21, 79.44, 79.67],
    spell: [
      {
        word: "CHRIST",
        color: "gold",
        at: [79.83, 80.04, 80.25, 80.42, 80.62, 80.83],
      },
    ],
  },
  {
    start: 81.58,
    end: 83.46,
    lead: ["in", "my"],
    leadAt: [81.58, 81.92],
    spell: [
      { word: "HEART", color: "gold", at: [82.08, 82.21, 82.38, 82.54, 82.71] },
    ],
    icon: "heart",
  },
  {
    start: 83.58,
    end: 87.75,
    lead: ["And", "I", "will"],
    leadAt: [83.58, 84.0, 84.42],
    spell: [
      { word: "LIVE", color: "gold", at: [84.58, 84.75, 84.96, 85.17] },
      {
        word: "ETERNALLY",
        color: "green",
        at: [85.33, 85.54, 85.71, 85.92, 86.08, 86.25, 86.46, 86.62, 86.83],
      },
    ],
    icon: "crown",
  },
];
