// The reindeer the host of the stage lights comes riding on (stageLightsPeople.js): a blown-up
// costume, worn round the hips. It stands on its own legs; the green legs at its sides are part of
// it, so that the host seems to sit on its back. Its place is the host's: 0, 0 between the feet.
// Fawn, and not orange, and the bell is dull brass: nothing may look like a wristband yet.
import { disc, lin, pic, putAt } from "./kit.js";

const path = (g, d) => g.fill(new Path2D(d));
const line = (g, d, w) => {
  g.lineWidth = w;
  g.lineCap = g.lineJoin = "round";
  g.stroke(new Path2D(d));
};
/** The same on the left and on the right. */
const twice = (g, draw) => {
  for (const m of [1, -1]) {
    g.save();
    g.scale(m, 1);
    draw(m);
    g.restore();
  }
};
const FUR = "#b67f4e",
  DEEP = "#8a5733",
  PALE = "#ecc99c",
  HORN = "#5a3d33",
  HOOF = "#241c22",
  RIM = "#ffdcbc";
/** The neck, about which the head nods. */
const NECK = [0, -84];

export function newDeer(k) {
  const fur = (g, x0, x1) =>
    lin(g, x0, 0, x1, 0, [
      [0, "#cd9762"],
      [0.5, FUR],
      [1, "#93603a"],
    ]);
  const back = pic(150, 130, 75, 124, k, (g) => {
    // The hind legs, in the shade.
    twice(g, () => {
      g.fillStyle = "#6f4529";
      path(g, "M5 -44H25C28 -30 27 -18 25 -8H8C5 -18 4 -30 5 -44Z");
      g.fillStyle = HOOF;
      path(g, "M7 -13Q16 -9 26 -13L27 -4Q16 0 6 -4Z");
    });
    // The legs of whoever sits on it.
    twice(g, () => {
      g.strokeStyle = "#a9d3bd";
      line(g, "M34 -116C49 -110 56 -94 54 -78L38 -75", 1.8);
      g.fillStyle = lin(g, 30, 0, 56, 0, [
        [0, "#1d4a3a"],
        [0.6, "#35795f"],
        [1, "#235844"],
      ]);
      path(g, "M20 -112L34 -116C49 -110 56 -94 54 -76L37 -74C37 -88 32 -98 20 -100Z");
      g.fillStyle = lin(g, 36, 0, 66, 0, [
        [0, "#a32232"],
        [0.55, "#d5404a"],
        [1, "#9c2030"],
      ]);
      path(g, "M37.500 -76H54.500C55 -70 59 -68 63 -63C67 -57 62 -52 54 -52C44 -52 37 -58 37.500 -76Z");
      g.fillStyle = "#f3e7cf";
      path(g, "M35.500 -79L56 -80.500L57 -73L52.500 -76.500L49 -70.500L45.500 -75.500L41.500 -69.500L39 -74.500L35 -71.500Z");
    });
  });
  const body = pic(110, 106, 55, 100, k, (g) => {
    const trunk = "M-28 -92C-43 -76 -45 -46 -34 -27Q0 -12 34 -27C45 -46 43 -76 28 -92Z";
    g.strokeStyle = RIM;
    line(g, trunk, 2.2);
    g.fillStyle = fur(g, -44, 44);
    path(g, trunk);
    g.fillStyle = PALE;
    path(g, "M-19 -84C-25 -62 -23 -36 -14 -25Q0 -20 14 -25C23 -36 25 -62 19 -84Z");
    // The seams of the cloth.
    g.strokeStyle = "#8a573340";
    line(g, "M0 -66V-24M-10 -64Q-13 -44 -8 -27M10 -64Q13 -44 8 -27", 1);
    twice(g, () => {
      const leg = "M14 -56C20 -64 37 -64 42 -53C46 -41 44 -28 42 -14H14C11 -28 10 -44 14 -56Z";
      g.strokeStyle = RIM;
      line(g, leg, 1.8);
      g.fillStyle = fur(g, 10, 46);
      path(g, leg);
      g.strokeStyle = "#6f452966";
      line(g, "M28 -58Q31 -38 28 -18M17 -49Q22 -54 27 -55", 1.1);
      g.strokeStyle = "#f3cfa270";
      line(g, "M19 -52Q16 -38 18 -24", 2);
      g.fillStyle = lin(g, 0, -18, 0, 1, [
        [0, "#3b3038"],
        [1, HOOF],
      ]);
      path(g, "M12.500 -19Q28 -14 43.500 -19L45 -5Q44 1 28 1Q12 1 11 -5Z");
      g.strokeStyle = "#ffffff26";
      line(g, "M15 -14Q28 -10 41 -14", 1);
    });
    // The collar with its bell.
    g.fillStyle = "#b52a38";
    path(g, "M-30 -84Q0 -58 30 -84L29 -74Q0 -48 -29 -74Z");
    g.strokeStyle = "#e8737566";
    line(g, "M-28 -80Q0 -56 28 -80", 1.1);
    g.fillStyle = lin(g, -9, -62, 9, -44, [
      [0, "#d8c493"],
      [0.5, "#a98f5c"],
      [1, "#725c37"],
    ]);
    disc(g, 0, -53, 9, 9.500);
    g.fill();
    g.strokeStyle = "#4b3a24";
    line(g, "M-5 -51.500H5M0 -51.500V-46.500", 1.6);
  });
  const head = pic(160, 156, 80, 138, k, (g) => {
    // In the space of the feet, like all the rest.
    g.translate(-NECK[0], -NECK[1]);
    twice(g, () => {
      // Antlers, soft like cushions.
      const horn = "M15 -148C21 -164 38 -170 49 -200M35 -174C45 -176 56 -177 64 -186M22 -160C20 -168 21 -173 25 -179";
      g.strokeStyle = RIM;
      line(g, horn, 11.6);
      g.strokeStyle = HORN;
      line(g, horn, 9.6);
      g.strokeStyle = "#8d6655";
      line(g, "M17 -153C24 -165 38 -172 47 -197M39 -176.500C48 -178 56 -180 62 -186", 2);
      // Ears.
      const ear = "M30 -145C42 -158 60 -164 74 -158C74 -145 58 -130 38 -128Z";
      g.strokeStyle = RIM;
      line(g, ear, 2.2);
      g.fillStyle = fur(g, 30, 76);
      path(g, ear);
      g.fillStyle = "#e39a94";
      path(g, "M39 -144C48 -152 59 -156 69 -154.500C67 -146 55 -136 42 -134Z");
    });
    const face = "M0 -160C25 -160 43 -145 44.500 -120C46 -99 35 -82 18 -76Q0 -71 -18 -76C-35 -82 -46 -99 -44.500 -120C-43 -145 -25 -160 0 -160Z";
    g.strokeStyle = RIM;
    line(g, face, 2.2);
    g.fillStyle = lin(g, -40, -155, 36, -80, [
      [0, "#d29d68"],
      [0.5, FUR],
      [1, "#93603a"],
    ]);
    path(g, face);
    g.strokeStyle = "#8a57334d";
    line(g, "M0 -159V-113M-13 -158Q-5 -140 -4 -122M13 -158Q5 -140 4 -122", 1);
    // Pale round the eyes and the mouth.
    g.fillStyle = PALE;
    path(g, "M0 -104C-3 -122 -10 -143 -24 -143C-37 -142 -42.500 -125 -41.500 -113C-39 -94 -25 -78 0 -75.500C25 -78 39 -94 41.500 -113C42.500 -125 37 -142 24 -143C10 -143 3 -122 0 -104Z");
    g.fillStyle = FUR;
    path(g, "M-8 -109Q0 -113 8 -109L8.500 -99H-8.500Z");
    g.fillStyle = HOOF;
    path(g, "M-8 -100Q0 -103.500 8 -100Q7.500 -92.500 0 -90Q-7.500 -92.500 -8 -100Z");
    g.fillStyle = "#ffffff80";
    disc(g, -2.6, -98.2, 2.4, 1.2);
    g.fill();
    g.fillStyle = "#c95f68";
    path(g, "M-5.500 -85.200Q0 -87.500 5.500 -85.200Q3 -79.500 0 -79.500Q-3 -79.500 -5.500 -85.200Z");
    g.strokeStyle = "#3a2526";
    line(g, "M0 -90V-86.500M-14 -90Q-9 -82.500 0 -86.500Q9 -82.500 14 -90", 1.5);
    twice(g, (m) => {
      g.fillStyle = "#fffaf2";
      disc(g, 24, -116, 9.4, 12);
      g.fill();
      g.fillStyle = "#9b6a45";
      disc(g, 23.2, -115, 7.6, 10);
      g.fill();
      g.fillStyle = "#1c1418";
      disc(g, 22.8, -114.500, 5.8, 8);
      g.fill();
      // A star in each eye, on the same side of both.
      const x = 22.8 - m * 1.6;
      g.fillStyle = "#fff";
      path(g, `M${x} -121Q${x + 0.7} -117.500 ${x + 3.4} -116.800Q${x + 0.7} -116 ${x} -112.500Q${x - 0.7} -116 ${x - 3.4} -116.800Q${x - 0.7} -117.500 ${x} -121Z`);
      g.strokeStyle = "#1c1418";
      line(g, "M14.500 -119C15.500 -131 31 -134 34.500 -118", 2.2);
      line(g, "M30.500 -128L33.500 -131.500M33.500 -123.500L37.500 -125.500M25 -130.500L26 -134.500", 1.5);
      g.fillStyle = "#d9737b";
      path(g, "M33 -94.500C29 -97.500 29.500 -101.500 33 -99.500C36.500 -101.500 37 -97.500 33 -94.500Z");
    });
  });
  return {
    /** What is behind the host. */
    behind: (g) => putAt(g, back, 0, 0),
    /** What is before the host; nod: how far the head turns. */
    before(g, nod = 0) {
      putAt(g, body, 0, 0);
      putAt(g, head, ...NECK, { a: nod });
    },
  };
}
