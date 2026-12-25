// Lumi, the ice princess of the first special prize, as whole drawings carried by her bones. Every
// drawing knows where her joints are; between the drawings the joints run on smooth curves (arms,
// braid and cape turn round the joint before them), and at any moment the graphics card bends the
// drawing before and the one after to the same bones. So she is in a new place in every picture the
// screen shows, however many it shows in a second. Her arms are pictures of their own, so they pass
// before her dress without pulling at it. What the bones leave over (folds) goes along a baked way.
// Without a graphics card the drawings only follow each other, moved to the bones as they are;
// globalThis.lumiPlain = true before the first draw tries that.
// The drawings, joints and times (ms of the scene lumiGrand.js) are in src/assets/lumi, made by the
// scripts in mockups/lumi/motion/make, not edited by hand.
import waysUrl from "../../assets/lumi/ways.bin?url&no-inline";
import meta from "../../assets/lumi/bones.json";

const files = import.meta.glob("../../assets/lumi/*.webp", {
  eager: true,
  query: "?url&no-inline",
  import: "default",
});

const { W, H, w, h, times, tall, foot, names, joints, bones, power, layers, body, arms } = meta;
/** How tall she is in the drawings, and where between her feet the ground is. */
export const TALL = tall,
  FOOT = foot;
const LAST = times.length - 1,
  N = Math.max(body.length, ...arms.map((a) => a.length));

/* ---------- where her joints are at any time ---------- */

// Joints that turn round another one, and how much later they follow it (ms).
const ROUND = {
  sa: ["neck", 0], ea: ["sa", 0], wa: ["ea", 6], fa: ["wa", 14],
  sb: ["neck", 0], eb: ["sb", 0], wb: ["eb", 6], fb: ["wb", 14],
  b0: ["head", 8], b1: ["b0", 24], b2: ["b1", 42],
  c1: ["sa", 14], t1: ["c1", 34], c2: ["sb", 14], t2: ["c2", 34],
};
/** A smooth curve through a value for every drawing: it never swings past a value. */
const through = (v) => {
  const d = v.slice(1).map((x, i) => (x - v[i]) / (times[i + 1] - times[i])),
    m = v.map((_, i) => {
      if (!i || i === LAST) return 0;
      if (d[i - 1] * d[i] <= 0) return 0;
      const a = times[i] - times[i - 1],
        b = times[i + 1] - times[i];
      return (3 * (a + b)) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]);
    });
  return (t) => {
    if (t <= times[0]) return v[0];
    if (t >= times[LAST]) return v[LAST];
    let i = 0;
    while (t >= times[i + 1]) i++;
    const l = times[i + 1] - times[i],
      u = (t - times[i]) / l,
      s = 1 - u;
    return (
      v[i] * (1 + 2 * u) * s * s + v[i + 1] * u * u * (3 - 2 * u) + l * u * s * (m[i] * s - m[i + 1] * u)
    );
  };
};
const tracks = names.map((name, j) => {
  const r = ROUND[name],
    at = (i) => joints[i][j];
  if (!r) return { x: through(joints.map((p) => p[j][0])), y: through(joints.map((p) => p[j][1])) };
  const from = names.indexOf(r[0]),
    turn = [],
    long = [];
  joints.forEach((p, i) => {
    const x = at(i)[0] - p[from][0],
      y = at(i)[1] - p[from][1];
    let a = Math.atan2(y, x);
    // The short way round.
    if (i) a = turn[i - 1] + ((((a - turn[i - 1] + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    turn.push(a);
    long.push(Math.hypot(x, y));
  });
  return { from, late: r[1], a: through(turn), l: through(long) };
});
// Every joint a little smoothed over time, so that nothing starts or stops with a jerk.
const SOFT = [[-26, 0.12], [-13, 0.23], [0, 0.3], [13, 0.23], [26, 0.12]];
const soft = (f, t) => SOFT.reduce((s, [d, k]) => s + k * f(t + d), 0);
/** Where the joint called name is at ms, in px of the drawings. */
function pose(ms) {
  const out = [];
  tracks.forEach((k, j) => {
    if (k.x) out[j] = [soft(k.x, ms), soft(k.y, ms)];
    else {
      const p = out[k.from],
        a = soft(k.a, ms - k.late),
        l = soft(k.l, ms);
      out[j] = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l];
    }
  });
  return out;
}
/** The last drawing is reached fast and then drifts on. */
const eased = (ms) => {
  const a = times[LAST - 1],
    b = times[LAST];
  return ms > a && ms < b ? a + (b - a) * (1 - (1 - (ms - a) / (b - a)) ** 2.2) : ms;
};
export const jointsAt = (ms) => {
  const p = pose(eased(ms));
  return Object.fromEntries(names.map((n, j) => [n, p[j]]));
};

/* ---------- the drawing of it ---------- */

const VS = `#version 300 es
precision highp float;
in vec2 p; out vec2 uv;
uniform vec2 S; uniform vec4 at,P[${N}],Q[${N}]; uniform vec2 K[${N}];
uniform sampler2D F,M; uniform vec4 pick; uniform vec2 cloth; uniform float t,wave,breath;
void main(){
  uv=p; vec2 x=at.xy+p*at.zw,s=vec2(0.); float sw=0.;
  // It goes with the bones near it: along them it stretches with them, across them it does not.
  for(int i=0;i<${N};i++){
    if(K[i].x<=0.) continue;
    vec2 d=P[i].zw-P[i].xy,e=Q[i].zw-Q[i].xy,r=x-P[i].xy;
    float L=max(length(d),1.),M=max(length(e),1.);
    float u=dot(r,d)/(L*L),n=(d.x*r.y-d.y*r.x)/L,c=clamp(u,0.,1.);
    float g=5.+max(0.,length(r-c*d)-K[i].y); g=K[i].x/(g*g*g);
    s+=g*(Q[i].xy+(c+(u-c)*L/M)*e+n*vec2(-e.y,e.x)/M); sw+=g;
  }
  vec2 o=s/sw;
  // The rest of the way, and the wind in the cloth: a wave from her shoulders outwards.
  vec4 f=textureLod(F,x/S,0.)*42.333; o+=pick.x*f.rg+pick.y*f.ba;
  float c=dot(cloth,textureLod(M,x/S,0.).rg),l=length(x-vec2(${foot[0]}.,300.)),a=t/190.-l/70.;
  o+=c*wave*vec2(sin(a)*9.,cos(a*.8+x.x/90.)*7.)*clamp(l/420.,0.,1.2);
  o.y-=(${foot[1]}.-o.y)*breath;
  gl_Position=vec4(o.x/S.x*2.-1.,1.-o.y/S.y*2.,0.,1.);
}`;
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 c; uniform sampler2D A; uniform float o;
void main(){ c=texture(A,uv)*o; }`;
// One picture of several, for the time the shutter is open.
const VS2 = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;

let gl, cv, one, all, tex, net, inner, inside, size, pics, loading;
let ready = false;
/** The canvas she is drawn on, and the card that draws; no card is fine too. */
function open() {
  cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  gl =
    !globalThis.lumiPlain &&
    cv.getContext("webgl2", {
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      antialias: false,
      powerPreference: "high-performance",
      // Drawn by the processor it would crawl: the plain way is better then.
      failIfMajorPerformanceCaveat: true,
    });
  // The card can be taken away (a driver starting again): then all of it once more.
  cv.addEventListener("webglcontextlost", () => {
    ready = false;
    loading = undefined;
  });
}
/** Loads it all, once. Until it is there lumiAt gives nothing, and the scene goes on without. */
export function load() {
  return (loading ??= prepare().catch((error) => {
    console.warn("Lumi", error);
    // One picture that failed must not keep her away until the page is loaded again.
    setTimeout(() => (loading = undefined), 2000);
  }));
}
async function prepare() {
  const names = [...new Set(layers.flat().map((l) => l.file))],
    got = async (url) => {
      const a = await fetch(url);
      if (!a.ok) throw Error(`${a.status} ${url}`);
      return a;
    },
    [raw, ...all] = await Promise.all([
      got(waysUrl).then((a) => a.arrayBuffer()),
      ...names.map(async (f) =>
        createImageBitmap(await (await got(files[`../../assets/lumi/${f}`])).blob(), {
          premultiplyAlpha: "premultiply",
        }),
      ),
    ]);
  open();
  if (gl)
    try {
      onCard(names, all, raw);
      all.forEach((p) => p.close());
    } catch (error) {
      if (gl.isContextLost()) return;
      console.warn("Lumi without the graphics card", error);
      gl = null;
      cv = document.createElement("canvas");
    }
  // Taken away meanwhile: the next call loads it again.
  if (gl?.isContextLost?.()) return;
  if (!gl) pics = layers.map((d) => d.map((l) => all[names.indexOf(l.file)]));
  size = gl ? size : undefined;
  ready = true;
  // Once now, so that the first picture of the scene does not wait for the card.
  if (gl) {
    for (let i = 0; i < LAST; i++) lumiAt((times[i] + times[i + 1]) / 2);
    gl.finish();
  }
}
function onCard(names, drawings, raw) {
  const program = (...sources) => {
    const prog = gl.createProgram();
    sources.forEach((s, i) => {
      const sh = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    });
    gl.bindAttribLocation(prog, 0, "p");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    return new Proxy({ prog }, { get: (o, k) => (o[k] ??= gl.getUniformLocation(prog, k)) });
  };
  one = program(VS, FS);
  all = program(VS2, FS);
  // Nets of small squares for the bones to bend.
  gl.enableVertexAttribArray(0);
  net = [110, 44, 1].map((n) => {
    const p = new Float32Array((n + 1) ** 2 * 2),
      f = new Uint16Array(n * n * 6);
    for (let y = 0, i = 0, k = 0; y <= n; y++)
      for (let x = 0; x <= n; x++, i++) {
        p.set([x / n, y / n], i * 2);
        if (x < n && y < n) {
          f.set([i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1], k);
          k += 6;
        }
      }
    const [a, b] = [gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, a);
    gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f, gl.STATIC_DRAW);
    return [a, b, f.length];
  });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const make = (fill) => {
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    fill();
    for (const [p, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, p, v);
    return x;
  };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const seen = drawings.map((p) =>
    make(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p)),
  );
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const each = w * h * 6;
  tex = {
    pics: layers.map((d) => d.map((l) => seen[names.indexOf(l.file)])),
    ways: times.slice(1).map((_, i) =>
      [
        [gl.RGBA8_SNORM, gl.RGBA, 4, 0],
        [gl.RG8_SNORM, gl.RG, 2, w * h * 4],
      ].map(([format, form, n, from]) =>
        make(() =>
          gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, form, gl.BYTE, new Int8Array(raw, i * each + from, w * h * n)),
        ),
      ),
    ),
  };
  inside = make(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null));
  inner = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, inner);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, inside, 0);
  size = undefined;
  resize(1);
  gl.enable(gl.BLEND);
  gl.clearColor(0, 0, 0, 0);
}

function resize(z) {
  if (z === size) return;
  size = z;
  cv.width = Math.round(W * z);
  cv.height = Math.round(H * z);
  if (!gl) return;
  gl.bindTexture(gl.TEXTURE_2D, inside);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.viewport(0, 0, cv.width, cv.height);
}
const use = (n) => {
  const [a, b] = net[n];
  gl.bindBuffer(gl.ARRAY_BUFFER, a);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
  return net[n][2];
};
const bind = (n, x) => {
  gl.activeTexture(gl.TEXTURE0 + n);
  gl.bindTexture(gl.TEXTURE_2D, x);
};
const laid = (p, set) => new Float32Array(Array.from({ length: N }, (_, n) => bones[set[n] ?? set[0]]).flatMap(([a, b]) => [...p[a], ...p[b]]));

/** Drawings i and i + 1, both bent to the bones Q, q of the way from the one to the other. */
function figure(i, q, Q) {
  // The one before stays whole until the one after is there, so she is never seen through.
  const k = Math.min(1, Math.max(0, (q - 0.36) / 0.28)),
    sheer = [Math.min(1, 2 - 2 * k), Math.min(1, 2 * k)];
  gl.uniform1f(one.t, figure.t);
  bind(1, tex.ways[i][0]);
  bind(2, tex.ways[i][1]);
  [body, ...arms].forEach((set, part) => {
    const n = use(part ? 1 : 0),
      force = Array.from({ length: N }, (_, m) => (set[m] === undefined ? [0, 1] : [power[i][set[m]], bones[set[m]][2]])).flat();
    gl.uniform2fv(one.K, new Float32Array(force));
    gl.uniform4fv(one.Q, laid(Q, set));
    for (const m of [0, 1]) {
      if (!sheer[m]) continue;
      const l = layers[i + m][part];
      bind(0, tex.pics[i + m][part]);
      gl.uniform4fv(one.at, l.at);
      gl.uniform4fv(one.P, laid(joints[i + m], set));
      gl.uniform4f(one.pick, part || m ? 0 : q, part || !m ? 0 : 1 - q, 0, 0);
      gl.uniform2f(one.cloth, part || m ? 0 : 1, part || !m ? 0 : 1);
      gl.uniform1f(one.o, sheer[m]);
      gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
    }
  });
}

/** The same without a card: the drawing before and the one after as they are, each arm turned from
 *  its shoulder to where the hand is. */
function plainly(i, q, Q) {
  const g = cv.getContext("2d"),
    k = Math.min(1, Math.max(0, (q - 0.36) / 0.28));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  for (const m of [0, 1]) {
    const o = m ? Math.min(1, 2 * k) : Math.min(1, 2 - 2 * k),
      P = joints[i + m],
      [dx, dy] = [Q[0][0] - P[0][0], Q[0][1] - P[0][1]];
    if (!o) continue;
    g.globalAlpha = o;
    layers[i + m].forEach(({ at }, part) => {
      g.setTransform(size, 0, 0, size, 0, 0);
      g.translate(dx, dy);
      if (part) {
        const set = arms[part - 1],
          [x, y] = P[bones[set[0]][0]],
          hand = bones[set[1]][1],
          from = [P[hand][0] - x, P[hand][1] - y],
          to = [Q[hand][0] - dx - x, Q[hand][1] - dy - y],
          z = Math.hypot(...to) / Math.max(1, Math.hypot(...from));
        g.translate(x, y);
        g.rotate(Math.atan2(to[1], to[0]) - Math.atan2(from[1], from[0]));
        g.scale(z, z);
        g.translate(-x, -y);
      }
      g.drawImage(pics[i + m][part], ...at);
    });
  }
  return cv;
}

/** She as she is at ms of the scene; nothing as long as she is not loaded. real: a clock for the wind. blur: how long the shutter is
 *  open (ms). fit: how large it will be shown; the canvas is smaller for a small one, and is used
 *  again by the next call. */
export function lumiAt(ms, { real = ms, wind = 1, breath = 0, blur = 8, fit = 1 } = {}) {
  if (!ready) {
    void load();
    return null;
  }
  const now = eased(ms);
  let i = 0;
  while (i < LAST - 1 && now >= times[i + 1]) i++;
  const q = Math.min(1, Math.max(0, (now - times[i]) / (times[i + 1] - times[i]))),
    [from, to] = [pose(now - blur / 2), pose(now + blur / 2)],
    far = Math.max(...from.map((p, j) => Math.hypot(p[0] - to[j][0], p[1] - to[j][1]))),
    n = Math.min(6, Math.max(1, Math.ceil(far / 3.5)));
  // Large only once she is all but still: in a swing she is drawn many times over, and blurred.
  resize(gl && fit > 1.2 && n < 3 ? 1.6 : fit > 0.7 ? 1 : fit > 0.45 ? 0.7 : 0.45);
  if (!gl) return plainly(i, q, pose(now));
  figure.t = real;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.clear(gl.COLOR_BUFFER_BIT);
  for (let m = 0; m < n; m++) {
    const u = (m + 0.5) / n;
    gl.useProgram(one.prog);
    gl.uniform2f(one.S, W, H);
    gl.uniform1i(one.A, 0);
    gl.uniform1i(one.F, 1);
    gl.uniform1i(one.M, 2);
    gl.uniform1f(one.wave, wind);
    gl.uniform1f(one.breath, breath);
    gl.bindFramebuffer(gl.FRAMEBUFFER, n > 1 ? inner : null);
    if (n > 1) gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    figure(i, q, n > 1 ? from.map((p, j) => [0, 1].map((c) => p[c] + (to[j][c] - p[c]) * u)) : pose(now));
    if (n === 1) break;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(all.prog);
    bind(0, inside);
    gl.uniform1i(all.A, 0);
    gl.uniform1f(all.o, 1 / n);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawElements(gl.TRIANGLES, use(2), gl.UNSIGNED_SHORT, 0);
  }
  return cv;
}
