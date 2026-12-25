import type { ReactNode } from "react";

/* The five who play behind The Blessing Chord's songs, drawn here in code. Each is a stack
   of parts in a box 200 tall that stands on y 197; a part turns about its own joint, and
   one inside another goes along with it. How they move is in slide-backdrop.css: the pose
   drawn here is the one they rest in. */

const INK = "#2e3442";
const SNOW = "#f8f6f0";
const SHADE = "#cfdbe9";
const WINE = "#a03c44";
const WINE_DARK = "#7b2833";
const GREEN = "#5b8c6c";
const GREEN_DARK = "#416a52";
const GOLD = "#dcae5a";
const GOLD_DARK = "#b48440";
const CREAM = "#f3e6c9";
const TWIG = "#7a5540";
const BLUSH = "#e8958c";

/** One layer of a figure. `at` is the joint it turns about. */
function Part({
  w,
  at = [0, 0],
  move = "",
  art,
  children,
}: {
  w: number;
  at?: [number, number];
  move?: string;
  art: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div
      className={`xm-part ${move && `is-${move}`}`}
      style={{ transformOrigin: `${(at[0] / w) * 100}% ${at[1] / 2}%` }}
    >
      <svg viewBox={`0 0 ${w} 200`}>{art}</svg>
      {children}
    </div>
  );
}

const line = (stroke: string, strokeWidth: number) =>
  ({
    fill: "none",
    stroke,
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  }) as const;

/** Two eyes shut with joy, and the cheeks under them. */
const Joy = ({ x, y, gap = 13, cheek = 8 }: Record<string, number>) => (
  <>
    {[-1, 1].map((side) => (
      <g key={side} transform={`translate(${x + side * gap} ${y})`}>
        <path d="M-5.500 2.500Q0-5 5.500 2.500" {...line(INK, 2.8)} />
        <ellipse
          cx={side * 5}
          cy={cheek + 2}
          rx="5.500"
          ry="3.600"
          fill={BLUSH}
          opacity=".6"
        />
      </g>
    ))}
  </>
);
const Mitten = ({
  x,
  y,
  turn = 0,
  tint,
  cuff,
}: {
  x: number;
  y: number;
  turn?: number;
  tint: string;
  cuff: string;
}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path
      d="M-7 6C-10-2-8-12 0-12S9-3 7 6ZM6 1C10-4 15-3 14 1S9 7 6 6Z"
      fill={tint}
    />
    <rect x="-8.500" y="4" width="17" height="6" rx="3" fill={cuff} />
  </g>
);
const Scarf = ({ tint, dark, bar }: Record<string, string>) => (
  <>
    <path
      d="M47 110C44 124 42 138 40 151L59 155C61 141 64 128 67 114Z"
      fill={dark}
    />
    <path
      d="M43.500 131.500 62 135.500 61 142 42 138ZM40 151l-1 7M46 152.500l-1 7M52.500 154l-1 7M59 155l-1 7"
      fill={bar}
      stroke={bar}
      strokeWidth="2.400"
      strokeLinecap="round"
    />
    <path
      d="M39 97C52 108 93 109 106 96C112 103 111 112 105 116C87 125 57 124 41 115C35 110 35 103 39 97Z"
      fill={tint}
    />
    <path d="M44 109C60 117 88 117 104 108" {...line(dark, 2.4)} />
  </>
);

/* ----- the snowmen: who sings, and who plays the bass ----- */

const SnowBody = () => (
  <>
    <ellipse cx="72" cy="151" rx="47" ry="46" fill={SNOW} />
    <path
      d="M40 117C22 135 20 167 42 184C56 200 88 200 102 184C82 193 58 186 48 168C40 153 39 133 40 117Z"
      fill={SHADE}
    />
  </>
);
const SnowHead = () => (
  <>
    <ellipse cx="72" cy="73" rx="34" ry="32" fill={SNOW} />
    <path
      d="M45 54C35 67 37 89 51 98C62 107 82 107 92 99C74 100 56 93 48 79C44 70 44 61 45 54Z"
      fill={SHADE}
    />
  </>
);
const Carrot = ({ y }: { y: number }) => (
  <>
    <path
      d={`M72 ${y - 5}C80 ${y - 8} 96 ${y - 3} 103 ${y + 1}C95 ${y + 5} 80 ${y + 7} 73 ${y + 5}C68 ${y + 3} 68 ${y - 3} 72 ${y - 5}Z`}
      fill="#e08a45"
    />
    <path
      d={`M80 ${y - 5}q2 3 1 5M88 ${y + 5}q1-3 0-5`}
      {...line("#b9652c", 1.6)}
    />
  </>
);
const OpenMouth = ({ w, x, y }: { w: number; x: number; y: number }) => (
  <Part
    w={w}
    at={[x, y]}
    move="singing"
    art={
      <>
        <path
          d={`M${x - 10} ${y}Q${x} ${y + 4} ${x + 10} ${y - 1}Q${x + 9} ${y + 14} ${x} ${y + 14}T${x - 10} ${y}Z`}
          fill="#6d2430"
        />
        <path
          d={`M${x - 6} ${y + 10}Q${x} ${y + 5} ${x + 6} ${y + 10}Q${x} ${y + 15} ${x - 6} ${y + 10}Z`}
          fill="#dd7a73"
        />
      </>
    }
  />
);

const Singer = () => {
  const w = 150;
  return (
    <>
      <Part
        w={w}
        at={[34, 136]}
        move="wave"
        art={
          <>
            <path d="M38 138 18 122 11 104M18 122 6 122" {...line(TWIG, 5)} />
            <Mitten x={9} y={95} turn={-14} tint={GREEN} cuff={CREAM} />
          </>
        }
      />
      <Part
        w={w}
        art={
          <>
            <SnowBody />
            <path d="M85 131h.01M89 149h.01M86 167h.01" {...line(INK, 8)} />
            <Scarf tint={WINE} dark={WINE_DARK} bar={CREAM} />
          </>
        }
      />
      <Part
        w={w}
        at={[72, 102]}
        move="nod"
        art={
          <>
            <SnowHead />
            <Joy x={74} y={64} />
            <Carrot y={74} />
            <g transform="rotate(-7 72 46)">
              <path d="M49 46 46 11C46 4 98 4 98 11L95 46Z" fill="#3c4457" />
              <path d="M55 12 57 40" {...line("#5f6a84", 5)} />
              <path d="M48 32C60 37 84 37 96.500 32L95 46H49Z" fill={WINE} />
              <path
                d="M31 47C31 40 113 40 113 47S31 56 31 47Z"
                fill="#4a5369"
              />
              <path
                d="M84 37C92 27 102 29 107 24C109 34 101 41 88 41ZM82 38C74 32 66 36 60 32C61 41 70 45 82 42Z"
                fill={GREEN}
              />
              <path
                d="M82 36h.01M88 40h.01M81 43h.01"
                {...line("#d9545a", 7)}
              />
            </g>
          </>
        }
      >
        <OpenMouth w={w} x={82} y={84} />
      </Part>
      <Part
        w={w}
        art={
          <>
            <path d="M131 194V100" {...line("#8791a5", 4)} />
            <ellipse cx="131" cy="195" rx="15" ry="4" fill="#4a5369" />
            <path d="M131 101 119 92" {...line("#4a5369", 7)} />
            <circle cx="115" cy="89" r="7.500" fill="#a5afc2" />
            <path
              d="M110 92 118 83M113.500 95.500 121.500 86.500"
              {...line("#76819a", 1.5)}
            />
            <path d="M112 138 124 131 130 127" {...line(TWIG, 5)} />
            <Mitten x={131} y={126} turn={62} tint={GREEN} cuff={CREAM} />
          </>
        }
      />
    </>
  );
};

/** A guitar lying along x from its body's middle, the neck to the right. */
const Guitar = ({
  tint,
  dark,
  plate,
  neck,
  pegs,
}: {
  tint: string;
  dark: string;
  plate: string;
  neck: number;
  pegs: number;
}) => (
  <>
    <path
      d="M-35 2C-37-15-22-23-8-19C2-17 9-23 20-27C29-29 31-21 24-15C20-11 24-9 30-9V9C22 9 18 11 22 17C26 25 17 29 8 23C0 18-6 21-16 21C-29 21-35 13-35 2Z"
      fill={dark}
    />
    <path
      d="M-32 0C-33-14-21-20-8-16C2-14 10-20 20-24C25-25 26-20 21-16C16-11 19-7 26-7V6C17 6 14 10 18 17C20 22 15 24 9 20C0 14-7 17-16 17C-27 17-32 10-32 0Z"
      fill={tint}
    />
    <path
      d="M-4-10C6-10 12-14 19-15C15-9 18-6 24-6V6C15 6 12 9 10 14C2 9-6 10-8 4Z"
      fill={plate}
    />
    <rect
      x="18"
      y="-4.500"
      width={neck - 16}
      height="9"
      rx="2"
      fill="#5a3b2c"
    />
    <path
      d={Array.from(
        { length: Math.floor((neck - 30) / 8) },
        (_, i) => `M${32 + i * 8}-4V4`,
      ).join("")}
      {...line("#c9b48e", 1.2)}
    />
    <path
      d={`M${neck}-5.500 ${neck + 20}-10C${neck + 26}-7 ${neck + 25} 3 ${neck + 20} 5L${neck} 5Z`}
      fill={dark}
    />
    <path
      d={Array.from(
        { length: pegs },
        (_, i) => `M${neck + 4 + (i * 16) / (pegs - 1)}-${n(9 + i)}h.01`,
      ).join("")}
      {...line("#dfe4ec", 4.4)}
    />
    <path d="M0-7V7M11-6V6" {...line(INK, 4)} />
    <path d="M-22-6V6" {...line("#dfe4ec", 4)} />
    <path
      d={`M-22-2.500H${neck + 8}M-22 0H${neck + 10}M-22 2.500H${neck + 8}`}
      {...line("#f4ecd8", 0.8)}
    />
  </>
);
const n = (value: number) => +value.toFixed(1);

const Bassist = () => {
  const w = 190;
  return (
    <>
      <Part
        w={w}
        art={
          <>
            <SnowBody />
            <Scarf tint={GOLD} dark={GOLD_DARK} bar={WINE} />
          </>
        }
      />
      <Part
        w={w}
        at={[72, 102]}
        move="nod"
        art={
          <>
            <SnowHead />
            <Joy x={75} y={75} />
            <Carrot y={83} />
            <path d="M68 93Q77 101 87 92" {...line(INK, 2.8)} />
            <path d="M38 62C35 32 50 17 72 17S109 32 106 62Z" fill={GREEN} />
            <path
              d="M38 62C35 32 50 17 60 18C48 28 46 46 49 62Z"
              fill={GREEN_DARK}
            />
            <path
              d="M43 46 50 38 57 46 64 38 71 46 78 38 85 46 92 38 101 46"
              {...line(CREAM, 3.4)}
            />
            <rect
              x="33"
              y="52"
              width="78"
              height="15"
              rx="7.500"
              fill={CREAM}
            />
            <path
              d="M44 55v9M53 55v9M62 55v9M71 55v9M80 55v9M89 55v9M98 55v9"
              {...line("#d3bf95", 2)}
            />
            <path
              d="M72 2C77-1 83 2 82 7C87 10 85 18 80 18C77 23 68 23 65 18C59 19 57 11 62 8C61 2 67-1 72 2Z"
              fill={CREAM}
            />
          </>
        }
      />
      <Part
        w={w}
        art={
          <g transform="translate(76 146) rotate(-24)">
            <Guitar
              tint="#c98a4b"
              dark="#8d5530"
              plate={CREAM}
              neck={92}
              pegs={4}
            />
          </g>
        }
      />
      <Part
        w={w}
        move="fret"
        art={
          <>
            <path d="M111 138 128 137 141 124" {...line(TWIG, 5)} />
            <Mitten x={142} y={117} turn={16} tint={WINE} cuff={CREAM} />
          </>
        }
      />
      <Part
        w={w}
        at={[36, 130]}
        move="strum"
        art={
          <>
            <path d="M36 130 24 150 54 151" {...line(TWIG, 5)} />
            <Mitten x={63} y={150} turn={86} tint={WINE} cuff={CREAM} />
          </>
        }
      />
    </>
  );
};

/* ----- the fox, on the guitar ----- */

const FUR = "#d27b40";
const FUR_DARK = "#a9592c";
const Guitarist = () => {
  const w = 180;
  return (
    <>
      <Part
        w={w}
        at={[58, 158]}
        move="wag"
        art={
          <>
            <path
              d="M62 168C36 178 10 164 8 134C7 114 18 100 24 88C38 98 44 112 42 126C42 138 52 144 66 146Z"
              fill={FUR}
            />
            <path
              d="M62 168C36 178 10 164 8 134C14 152 34 160 64 156Z"
              fill={FUR_DARK}
            />
            <path
              d="M11 118C14 104 21 96 24 88C34 95 40 104 42 114C35 110 32 118 27 113C22 122 17 112 11 118Z"
              fill={CREAM}
            />
          </>
        }
      />
      <Part
        w={w}
        art={
          <>
            <path d="M70 154V184M98 154V184" {...line(FUR_DARK, 15)} />
            <path
              d="M61 176H78V188C86 189 88 193 87 197H61ZM89 176H106V188C114 189 116 193 115 197H89Z"
              fill="#5c4033"
            />
            <path d="M60 175H79M88 175H107" {...line(CREAM, 5)} />
            <path
              d="M64 92C54 112 50 138 45 161C64 170 104 170 123 161C118 138 114 112 104 92Z"
              fill={GREEN}
            />
            <path
              d="M64 92C54 112 50 138 45 161C52 164 58 166 65 167C62 140 64 116 72 94Z"
              fill={GREEN_DARK}
            />
            <path d="M46 160C64 169 104 169 122 160" {...line(GOLD, 5)} />
            <path
              d="M56 91C68 101 100 101 112 91C118 97 116 106 110 109C94 116 74 116 58 109C52 105 51 97 56 91Z"
              fill={WINE}
            />
            <path d="M60 103C74 109 94 109 108 103" {...line(WINE_DARK, 2.4)} />
          </>
        }
      />
      <Part
        w={w}
        at={[84, 96]}
        move="nod"
        art={
          <>
            <path
              d="M49 50C43 32 44 15 50 4C64 10 76 22 80 34ZM119 50C125 32 124 15 118 4C104 10 92 22 88 34Z"
              fill={FUR}
            />
            <path
              d="M54 40C50 29 51 20 54 14C62 18 68 25 71 32ZM114 40C118 29 117 20 114 14C106 18 100 25 97 32Z"
              fill="#5f3a2c"
            />
            <path
              d="M84 25C60 25 47 40 45 56C41 62 37 68 36 76C46 78 52 84 60 90C68 96 76 99 84 99S100 96 108 90C116 84 122 78 132 76C131 68 127 62 123 56C121 40 108 25 84 25Z"
              fill={FUR}
            />
            <path
              d="M36 76C44 68 62 66 76 76C80 79 82 80 84 80S88 79 92 76C106 66 124 68 132 76C122 78 116 84 108 90C100 96 92 99 84 99S68 96 60 90C52 84 46 78 36 76Z"
              fill={CREAM}
            />
            <path
              d="M84 27C80 34 80 42 84 50C88 42 88 34 84 27Z"
              fill={FUR_DARK}
            />
            <Joy x={84} y={62} gap={19} cheek={11} />
            <path
              d="M76 77C76 72 92 72 92 77S87 84 84 84S76 82 76 77Z"
              fill={INK}
            />
            <path d="M75 87Q80 92 84 87Q88 92 93 87" {...line(INK, 2.4)} />
          </>
        }
      />
      <Part
        w={w}
        art={
          <g transform="translate(82 138) rotate(-26)">
            <Guitar
              tint={WINE}
              dark="#5f1d28"
              plate="#efe3cf"
              neck={78}
              pegs={6}
            />
          </g>
        }
      />
      <Part
        w={w}
        move="fret"
        art={
          <>
            <path d="M107 104C120 112 126 120 132 118" {...line(GREEN, 15)} />
            <path d="M127 112 133 124" {...line(GOLD, 4)} />
            <ellipse cx="139" cy="112" rx="8.500" ry="8" fill={FUR} />
            <path
              d="M136 106q4 3 3 8M141 105q4 3 3 8"
              {...line(FUR_DARK, 1.8)}
            />
          </>
        }
      />
      <Part
        w={w}
        at={[62, 106]}
        move="strum"
        art={
          <>
            <path
              d="M62 106C52 114 46 126 48 132C52 138 62 138 70 137"
              {...line(GREEN, 15)}
            />
            <path d="M58 112C52 119 50 126 52 130" {...line("#79a888", 3)} />
            <path d="M71 129 72 145" {...line(GOLD, 4)} />
            <ellipse cx="81" cy="137" rx="9" ry="7.500" fill={FUR} />
            <path d="M83 133q4 2 5 5M80 141q4 1 7 0" {...line(FUR_DARK, 1.8)} />
          </>
        }
      />
    </>
  );
};

/* ----- the penguin, at the keyboard ----- */

const FEATHER = "#4b566e";
const FEATHER_DARK = "#384156";
const Keyboardist = () => {
  const w = 180;
  return (
    <>
      <Part
        w={w}
        art={
          <>
            <path
              d="M62 190C66 182 80 183 84 192L83 197H57C56 194 58 191 62 190ZM118 190C114 182 100 183 96 192L97 197H123C124 194 122 191 118 190Z"
              fill="#e09a4a"
            />
            <path
              d="M90 84C58 84 41 116 41 148C41 178 62 193 90 193S139 178 139 148C139 116 122 84 90 84Z"
              fill={FEATHER}
            />
            <path
              d="M56 104C38 128 36 170 66 188C56 164 54 132 66 100Z"
              fill={FEATHER_DARK}
            />
            <path
              d="M90 100C66 100 56 126 56 150C56 174 70 187 90 187S124 174 124 150C124 126 114 100 90 100Z"
              fill={SNOW}
            />
          </>
        }
      />
      <Part
        w={w}
        at={[90, 100]}
        move="nod"
        art={
          <>
            <ellipse cx="90" cy="70" rx="38" ry="34" fill={FEATHER} />
            <path
              d="M90 62C80 50 60 54 59 74C59 92 74 101 90 101S121 92 121 74C120 54 100 50 90 62Z"
              fill={SNOW}
            />
            <Joy x={90} y={72} gap={16} cheek={9} />
            <path
              d="M80 78C84 73 96 73 100 78C98 86 94 89 90 89S82 86 80 78Z"
              fill="#e8a24f"
            />
            <path d="M81 79Q90 83 99 79" {...line("#b9712c", 1.8)} />
            <path d="M52 56C50 28 66 14 90 14S130 28 128 56Z" fill={WINE} />
            <path
              d="M52 56C50 28 66 14 76 15C64 26 62 42 65 56Z"
              fill={WINE_DARK}
            />
            <path
              d="M61 36h.01M71 36h.01M81 36h.01M91 36h.01M101 36h.01M111 36h.01M119 36h.01M76 26h.01M88 25h.01M100 26h.01"
              {...line(CREAM, 4.4)}
            />
            <rect
              x="47"
              y="46"
              width="86"
              height="15"
              rx="7.500"
              fill={CREAM}
            />
            <path
              d="M58 49v9M67 49v9M76 49v9M85 49v9M94 49v9M103 49v9M112 49v9M121 49v9"
              {...line("#d3bf95", 2)}
            />
            <path
              d="M90 0C95-3 101 0 100 5C105 8 103 16 98 16C95 21 86 21 83 16C77 17 75 9 80 6C79 0 85-3 90 0Z"
              fill={CREAM}
            />
          </>
        }
      />
      <Part
        w={w}
        art={
          <>
            <path
              d="M58 104C48 118 42 132 36 146L55 151C60 138 66 124 74 112Z"
              fill={GREEN_DARK}
            />
            <path
              d="M43.500 130 61 136 58.500 142.500 40.500 137Z"
              fill={CREAM}
            />
            <path
              d="M53 95C68 107 112 107 127 95C133 101 132 110 126 114C108 122 72 122 54 114C48 110 47 101 53 95Z"
              fill={GREEN}
            />
            <path
              d="M58 107C74 115 106 115 122 107"
              {...line(GREEN_DARK, 2.4)}
            />
            <path d="M52 196 124 158M128 196 56 158" {...line("#8791a5", 5)} />
            <path d="M46 197H60M120 197H134" {...line("#4a5369", 5)} />
            <path d="M22 138H158L166 151H14Z" fill={SNOW} />
            <path
              d={Array.from({ length: 16 }, (_, i) => {
                const at = 22 + (i + 1) * 8;
                return `M${at} 138L${n(90 + (at - 90) * 1.118)} 151`;
              }).join("")}
              {...line("#aeb8c9", 1.1)}
            />
            <path
              d={[1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 15, 16]
                .map((i) => {
                  const at = 22 + i * 8;
                  return `M${at} 139.500L${n(90 + (at - 90) * 1.06)} 145`;
                })
                .join("")}
              {...line(INK, 4)}
              strokeLinecap="butt"
            />
            <path
              d="M14 151H166V159C166 162 164 163 162 163H18C16 163 14 162 14 159Z"
              fill="#57627b"
            />
            <path d="M22 157H48" {...line("#8c98b1", 2.4)} />
            <path d="M140 157h.01M148 157h.01M156 157h.01" {...line(GOLD, 4)} />
          </>
        }
      />
      {[-1, 1].map((side) => (
        <Part
          key={side}
          w={w}
          at={[90 + side * 40, 116]}
          move={side < 0 ? "press" : "press-late"}
          art={
            <g
              transform={side > 0 ? "translate(180 0) scale(-1 1)" : undefined}
            >
              <path
                d="M54 108C38 112 30 126 36 136C42 146 60 148 72 145C78 143 76 137 70 136C62 135 58 130 62 122Z"
                fill={FEATHER_DARK}
              />
              <path d="M47 117C40 122 40 130 46 135" {...line("#66738f", 3)} />
            </g>
          }
        />
      ))}
    </>
  );
};

/* ----- the bear, at the drums ----- */

const HIDE = "#a06f4a";
const HIDE_DARK = "#7b5035";
const Drum = ({ x, y, w, h }: Record<string, number>) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d={`M${-w / 2} 0V${h}C${-w / 2} ${h + 7} ${w / 2} ${h + 7} ${w / 2} ${h}V0Z`}
      fill={WINE}
    />
    <path
      d={`M${-w / 2} 0V${h}C${-w / 2} ${h + 3} ${-w / 4} ${h + 5} ${-w / 5} ${h + 5}V0Z`}
      fill={WINE_DARK}
    />
    <path
      d={`M${-w / 2} ${h}C${-w / 2} ${h + 7} ${w / 2} ${h + 7} ${w / 2} ${h}`}
      {...line(GOLD, 3.4)}
    />
    <ellipse rx={w / 2} ry="5" fill={CREAM} stroke={GOLD} strokeWidth="3" />
  </g>
);
const Cymbal = ({ x, y, tilt }: Record<string, number>) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <path d="M-25 1C-14-3-7-7 0-7S14-3 25 1C14 5-14 5-25 1Z" fill={GOLD} />
    <path d="M-25 1C-14 5 14 5 25 1C14 2.500-14 2.500-25 1Z" fill={GOLD_DARK} />
    <path d="M-14-1.500C-7-4-3-5 1-5" {...line("#f5dda4", 1.8)} />
    <path d="M0-7V-10" {...line("#8791a5", 3.4)} />
  </g>
);
const Drummer = () => {
  const w = 230;
  const metal = line("#9aa4b8", 3.4);
  return (
    <>
      <Part
        w={w}
        art={
          <>
            <path d="M26 104V178M26 176 13 196M26 176 39 196" {...metal} />
            <path d="M204 104V178M204 176 191 196M204 176 217 196" {...metal} />
            <path
              d="M115 84C88 84 78 108 76 150H154C152 108 142 84 115 84Z"
              fill={CREAM}
            />
            <path
              d="M92 92C80 104 77 126 76 150H92C90 128 92 108 100 94Z"
              fill="#d8c6a0"
            />
          </>
        }
      />
      <Part
        w={w}
        at={[115, 92]}
        move="nod"
        art={
          <>
            <circle cx="87" cy="38" r="12.500" fill={HIDE} />
            <circle cx="143" cy="38" r="12.500" fill={HIDE} />
            <circle cx="87" cy="38" r="6.500" fill="#d3a27a" />
            <circle cx="143" cy="38" r="6.500" fill="#d3a27a" />
            <ellipse cx="115" cy="62" rx="36" ry="32" fill={HIDE} />
            <path
              d="M87 42C76 56 78 82 98 91C108 96 124 96 132 91C112 92 94 82 90 66C87 56 86 48 87 42Z"
              fill={HIDE_DARK}
            />
            <ellipse cx="116" cy="76" rx="17" ry="12.500" fill="#e2c39b" />
            <Joy x={116} y={61} gap={17} cheek={9} />
            <path
              d="M108 70C108 65 124 65 124 70S119 77 116 77S108 75 108 70Z"
              fill={INK}
            />
            <path
              d="M107 80Q116 90 125 80Z"
              fill="#6d2430"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M82 40C74 24 98 10 124 14C146 18 154 32 146 40C128 30 100 31 82 40Z"
              fill={GREEN}
            />
            <path d="M82 40C100 31 128 30 146 40" {...line(GREEN_DARK, 5)} />
            <path d="M120 14 122 7" {...line(GREEN_DARK, 5)} />
          </>
        }
      />
      <Part
        w={w}
        art={
          <>
            <path
              d="M87 89C100 99 130 99 143 89C149 95 147 104 141 107C126 114 104 114 89 107C83 103 82 95 87 89Z"
              fill={GREEN}
            />
            <path
              d="M91 101C104 108 126 108 139 101"
              {...line(GREEN_DARK, 2.4)}
            />
            <path d="M115 112V130M50 168V196M66 168V196" {...metal} />
            <path d="M180 164V184M180 180 168 196M180 180 192 196" {...metal} />
            <Drum x={95} y={114} w={34} h={15} />
            <Drum x={136} y={114} w={34} h={15} />
            <Drum x={57} y={140} w={42} h={34} />
            <Drum x={180} y={144} w={42} h={14} />
            <circle cx="115" cy="161" r="35" fill={WINE_DARK} />
            <circle
              cx="115"
              cy="161"
              r="33"
              fill="none"
              stroke={GOLD}
              strokeWidth="4"
            />
            <circle cx="115" cy="161" r="29" fill={CREAM} />
            <path
              d="M115 143 119.700 155.500 133 156 122.500 164.300 126 177 115 169.600 104 177 107.500 164.300 97 156 110.300 155.500Z"
              fill={GOLD}
            />
            <path
              d="M88 185 80 197M142 185 150 197"
              {...line("#9aa4b8", 4.4)}
            />
          </>
        }
      />
      <Part
        w={w}
        at={[26, 103]}
        move="ring"
        art={<Cymbal x={26} y={103} tilt={12} />}
      />
      <Part
        w={w}
        at={[204, 103]}
        move="ring-late"
        art={<Cymbal x={204} y={103} tilt={-12} />}
      />
      {[-1, 1].map((side) => (
        <Part
          key={side}
          w={w}
          at={[115 + side * 30, 104]}
          move={side < 0 ? "hit" : "hit-late"}
          art={
            <g
              transform={side > 0 ? "translate(230 0) scale(-1 1)" : undefined}
            >
              <path d="M72 122 40 134" {...line("#e9cf9f", 4)} />
              <path d="M40 134h.01" {...line("#e9cf9f", 7)} />
              <path d="M88 102C78 106 74 112 72 119" {...line("#e6d5b0", 16)} />
              <path d="M65 117 79 122" {...line(GOLD_DARK, 4)} />
              <circle cx="70" cy="125" r="8.500" fill={HIDE} />
              <path d="M66 121q-3 4 0 8" {...line(HIDE_DARK, 2)} />
            </g>
          }
        />
      ))}
    </>
  );
};

/** From the back to the front. Each one's box is `w` × 200, and `foot` is the middle of
    where it stands. */
export const PLAYERS = [
  { who: "drums", Figure: Drummer, w: 230, foot: 115 },
  { who: "keyboard", Figure: Keyboardist, w: 180, foot: 90 },
  { who: "guitar", Figure: Guitarist, w: 180, foot: 88 },
  { who: "singer", Figure: Singer, w: 150, foot: 76 },
  { who: "bass", Figure: Bassist, w: 190, foot: 72 },
];
