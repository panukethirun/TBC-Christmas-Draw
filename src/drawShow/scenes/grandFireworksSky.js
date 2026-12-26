// Paints the grand fireworks: thousands of stars with their trails, their light on the smoke, the
// snow and the lake, and all of it mirrored in the water. On the graphics card (WebGL 2), in
// light rather than colour, so where many stars meet it turns white-hot. A computer that cannot
// do that gets the same show with fewer stars on an ordinary canvas.
import { sheet } from "../paintKit.js";
import { land } from "./grandFireworksLand.js";
import { place, STRIDE } from "./grandFireworksShells.js";

const SEGS = 13, // pieces of a trail
  VERTS = (SEGS + 1) * 2,
  ROOM = 26000; // stars at once

const STAR_V = `#version 300 es
precision highp float;
layout(location=0) in vec4 a;
layout(location=1) in vec4 v;
layout(location=2) in vec4 c;
layout(location=3) in vec4 d;
layout(location=4) in vec4 e;
layout(location=5) in vec4 f;
uniform float uAge;
uniform vec4 uCam; // middle, height of the water on the screen, zoom, width of the stage
uniform float uPx; // pixels to a height of the stage
out vec4 vCol; // colour, how far down the trail
out vec4 vPos; // across, past the end, when this spark was left, height over the water
flat out vec3 vKind; // glitter, own number, half width in pixels
flat out float vAge;
vec2 at(float s) {
  s = max(s, 0.);
  if (a.z > .5) {
    float q = min(1., s / v.z);
    q = q < .5 ? 4.*q*q*q : 1. - pow(2. - 2.*q, 3.) * .5;
    vec2 w = v.xy - a.xy;
    return a.xy + w*q + vec2(-w.y, w.x) * sin(3.14159*q) * f.z;
  }
  float k = e.x, m = (1. - exp(-k*s)) / k;
  return a.xy + v.xy*m - vec2(0., e.y*(s - m)/k);
}
void main() {
  float age = uAge - a.w, life = v.w, trail = e.z;
  int j = gl_VertexID / 2;
  float side = float(gl_VertexID % 2) * 2. - 1.;
  float s = clamp(float(j - 1) / ${SEGS - 2}.0, 0., 1.);
  s *= mix(1., s, .35); // finer near the head
  float left = age - trail*s;
  if (age < 0. || age > life + trail) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float t = max(left, 0.);
  vec2 p = at(t), q = at(t + .012), r = at(max(t - .012, 0.));
  // What it sheds hangs in the air and sinks slowly.
  float hung = age - t, dust = step(.5, e.w) * step(e.w, 1.5);
  p.y -= dust * .05 * hung * hung;
  vec2 way = q - r;
  way = dot(way, way) < 1e-10 ? vec2(0., 1.) : normalize(way);
  float px = c.w * uPx * .0011 * mix(1., uCam.z, .55),
    half_ = px * mix(1., mix(.45, 2.1, dust), s),
    w = max(half_, .85);
  float cap = j == 0 ? 1. : j == ${SEGS} ? -1. : 0.;
  p += (way*cap + vec2(-way.y, way.x)*side) * w / (uPx * uCam.z);
  float x = (p.x - uCam.x) * uCam.z * 2. / uCam.w,
    y = (p.y*uCam.z + 1. - uCam.y) * 2. - 1.;
  gl_Position = vec4(x, y, 0., 1.);
  float over = 1. - smoothstep(.55, 1., t / life);
  if (left > life) over = 0.;
  float hot = 1. - smoothstep(0., .22, age);
  vec3 col = mix(c.rgb, d.rgb, smoothstep(d.w - .06, d.w + .06, t));
  float dim = over * f.y * mix(1., half_/w, .8) * step(left, life);
  if (left < 0.) dim = 0.;
  // As a shell opens, all of it lies on one spot: together that is more than a pixel can hold.
  if (a.z < .5) dim *= mix(.04, 1., smoothstep(0., .12, age));
  if (e.w > 1.5) dim *= step(.62, fract(sin(floor(uAge*19. + f.x*50.) * 12.9898 + f.x*78.233) * 43758.5453)) * 2.6;
  col = mix(col, vec3(1.1), .55 * hot) * dim * (a.z > .5 ? 1. : .82 + .22*v.z);
  vCol = vec4(col, s);
  vPos = vec4(side, abs(cap), t, p.y);
  vKind = vec3(e.w, f.x, w);
  vAge = age;
}`;
const STAR_F = `#version 300 es
precision highp float;
in vec4 vCol;
in vec4 vPos;
flat in vec3 vKind;
flat in float vAge;
uniform float uTick;
out vec4 o;
float hash(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  if (vPos.w < 0.) discard;
  float s = vCol.a, light;
  if (vKind.x > .5 && vKind.x < 1.5) {
    // A trail of glitter: every spark is born at its own moment, off to one side, and winks.
    float cell = floor(vPos.z * 95.), h = hash(cell*1.37 + vKind.y*91.7), h2 = hash(cell*2.11 + vKind.y*37.1 + floor(uTick*17.)*.73);
    float off = (h - .5) * 1.5 * smoothstep(0., .25, s);
    float u = vPos.x - off;
    float spark = exp(-u*u*7.) * (.18 + 2.1*pow(h2, 3.)) * pow(1. - s, 1.15);
    float head = exp(-vPos.x*vPos.x*3.5) * smoothstep(.1, 0., s) * 1.9;
    // Where the shell opened, the first sparks go out first.
    light = spark * mix(1., smoothstep(.05, .75, vPos.z), smoothstep(.2, .85, vAge)) + head;
  } else {
    float r = vPos.x*vPos.x + vPos.y*vPos.y;
    light = exp(-r*3.2) * (pow(1. - s, 1.7) * .85 + smoothstep(.09, 0., s) * 1.6);
  }
  o = vec4(vCol.rgb * light, 1.);
}`;
const FULL_V = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv*2. - 1., 0., 1.);
}`;
const BLUR_F = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uLod, uCap;
out vec4 o;
void main() {
  vec3 c = vec3(0.);
  float sum = 0.;
  for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) {
    float w = exp(-float(i*i + j*j) * .36);
    // Never without end: one such pixel would leave a black square, and a shell just opening,
    // brighter than all the rest, would show the square this looks at instead of a glow.
    vec3 f = min(textureLod(uTex, uv + vec2(i, j)*uStep, uLod).rgb, 60.);
    c += f * min(1., uCap / max(max(f.r, f.g), max(f.b, 1e-4))) * w;
    sum += w;
  }
  o = vec4(c / sum, 1.);
}`;
const LAND_F = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uFire, uNear, uWide, uNight, uFar, uShore, uBank, uNoise;
uniform vec4 uCam;
uniform vec3 uFlash;
uniform vec2 uFlashAt;
uniform vec4 uDrift; // how far smoke and water have moved
uniform vec4 uQuiet; // how dark behind the number, its place, how far it reaches
uniform float uTick, uBankUp, uStars, uTall;
out vec4 o;
// Smooth between the few pixels of the widest blur.
vec3 wide(vec2 p) {
  vec2 n = vec2(textureSize(uWide, 0)), q = p*n - .5, f = fract(q);
  q = floor(q);
  f = f*f*(3. - 2.*f);
  vec3 c = textureLod(uWide, (q + f + .5) / n, 0.).rgb;
  // A sky full of sparks must not turn grey.
  return c / (1. + 1.1*max(c.r, max(c.g, c.b)));
}
// Read at the size it is shown: at an edge the card would guess wrong and leave a line.
vec4 art(sampler2D t, vec2 q, float wide) {
  float lod = max(0., log2(float(textureSize(t, 0).x) / (wide * uTall)));
  vec4 c = textureLod(t, vec2(q.x, 1. - q.y), lod);
  c.a *= step(q.y, .995);
  return c;
}
float smoke(vec2 p) {
  return texture(uNoise, p*.31 + uDrift.xy).r * .62 + texture(uNoise, p*.83 - uDrift.yx*1.7).r * .38;
}
// The picture over the water; p from the middle of the waterline, in heights of the stage.
vec3 scene(vec2 p, float soft) {
  float z = uCam.z, asp = uCam.w;
  vec2 s = vec2(p.x/asp + .5, p.y + 1. - uCam.y);
  vec3 L = wide(clamp(s, .0, 1.));
  vec3 col = mix(vec3(.006, .034, .036), vec3(.001, .007, .014), smoothstep(-.05, .75, p.y));
  vec2 sk = vec2(p.x, p.y + (1. - uCam.y)*.0) * mix(1., z, .12);
  col += texture(uNight, vec2(sk.x*.5 + .5, sk.y*.8)).a * vec3(.3, .36, .4) * uStars / (1. + 22.*dot(L, vec3(1.)));
  vec2 w = vec2(p.x / z + uCam.x, p.y / z);
  float m = smoke(w);
  float d = length(w - uFlashAt);
  vec3 flash = uFlash * (.05 + exp(-d*1.9));
  // Only a breath of smoke: a bright sky would swallow the sparks.
  col += (L*.3 + flash*.075) * (.12 + 1.5*smoothstep(.35, .8, m));
  // The far mountains hardly come nearer.
  float a1 = mix(1., z, .5);
  vec2 q = vec2((p.x + uCam.x*.0) / (a1*2.75) + .5, p.y / (a1*.36));
  if (q.y < 1. && q.y > 0.) {
    vec4 t = art(uFar, q, a1*2.75);
    vec3 lit = wide(clamp(s + vec2(0., .13), 0., 1.))*.9 + flash*.5;
    vec3 land = vec3(.003, .012, .015) + t.r * (vec3(.012, .034, .042) + lit*.55);
    // Mist at their feet.
    land = mix(land, vec3(.008, .036, .038) + lit*.16, .75*exp(-q.y*5.));
    col = mix(col, land, t.a);
  }
  float a2 = mix(1., z, .72);
  q = vec2(p.x / (a2*2.55) + .5, p.y / (a2*.2));
  if (q.y < 1. && q.y > 0.) {
    vec4 t = art(uShore, q, a2*2.55);
    vec3 lit = wide(clamp(s + vec2(0., .1), 0., 1.))*.8 + flash*.4;
    vec3 land = t.r * (vec3(.008, .026, .03) + lit*.5) + smoothstep(.5, 1., t.b) * vec3(.85, .66, .42);
    col = mix(col, land, t.a);
  }
  vec2 in_ = step(vec2(0.), s) * step(s, vec2(1.));
  col += min(textureLod(uFire, s, soft).rgb, 60.) * in_.x*in_.y * 1.25;
  col += texture(uNear, s).rgb * .5 + L * .13;
  return col;
}
void main() {
  float asp = uCam.w;
  vec2 p = vec2((uv.x - .5)*asp, uv.y - 1. + uCam.y);
  vec3 col;
  if (p.y >= 0.) col = scene(p, 0.);
  else {
    float d = -p.y, far = 1. / (d + .035);
    vec2 w = vec2(p.x*far*.16, far*.34);
    float n = texture(uNoise, w + uDrift.zw).r - .5, n2 = texture(uNoise, w*vec2(2.7, 2.3) - uDrift.wz*1.6).r - .5;
    float wave = n*.7 + n2*.5;
    vec2 r = vec2(p.x + wave*(.012 + d*.22), d*1.75 + abs(wave)*d*.5 + n2*.02);
    col = scene(r, 1.4);
    // Long glints down the water.
    vec2 g = vec2(r.x/asp + .5, 1. - uCam.y + d*2.6 + .03 + n*.1);
    col += (texture(uNear, clamp(g, 0., 1.)).rgb*.9 + texture(uNear, clamp(g + vec2(n2*.02, .12), 0., 1.)).rgb*.6) * (.35 + 2.2*max(0., wave));
    col = col * vec3(.86, .98, 1.) * (1. - d*.8) + vec3(.0, .006, .008);
    col += smoothstep(.006, .0, d) * wide(clamp(vec2(uv.x, uv.y + .1), 0., 1.)) * .5;
  }
  if (uBankUp > 0.) {
    vec2 q = vec2((uv.x - .5) / 1.04 + .5, (uv.y + (1. - uBankUp)*.3) / (asp * .1465));
    if (q.y < 1.) {
      vec4 t = art(uBank, q, asp*1.04);
      vec3 lit = wide(vec2(uv.x, .45)) + uFlash*.16;
      col = mix(col, t.r * (vec3(.012, .036, .04) + lit*.55), t.a);
    }
  }
  float quiet = uQuiet.x * (.62 + .38*exp(-pow(length((uv - uQuiet.yz) * vec2(asp, 1.)) / uQuiet.w, 2.)));
  col *= 1. - quiet;
  col = 1. - exp(-col * 1.25);
  col = pow(col, vec3(1./2.1));
  // Deep blacks, full colours.
  col = mix(col, col*col*(3. - 2.*col), .62);
  col = max(vec3(0.), mix(vec3(dot(col, vec3(.3, .59, .11))), col, 1.28));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTick) * 43758.5453) - .5) / 255.;
  o = vec4(col, 1.);
}`;

/** Soft clouds that repeat without a seam, 256 x 256. */
function clouds() {
  const N = 256,
    out = new Uint8Array(N * N),
    sum = new Float32Array(N * N);
  let amp = 1,
    all = 0;
  for (let cells = 4; cells <= 64; cells *= 2) {
    const v = Float32Array.from({ length: cells * cells }, Math.random);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const X = (x / N) * cells,
          Y = (y / N) * cells,
          i = X | 0,
          j = Y | 0,
          f = (X - i) ** 2 * (3 - 2 * (X - i)),
          h = (Y - j) ** 2 * (3 - 2 * (Y - j)),
          c = (a, b) => v[((b + cells) % cells) * cells + ((a + cells) % cells)];
        sum[y * N + x] +=
          amp *
          ((c(i, j) * (1 - f) + c(i + 1, j) * f) * (1 - h) +
            (c(i, j + 1) * (1 - f) + c(i + 1, j + 1) * f) * h);
      }
    all += amp;
    amp *= 0.55;
  }
  for (let i = 0; i < out.length; i++) out[i] = 255 * Math.min(1, Math.max(0, (sum[i] / all - 0.5) * 1.7 + 0.5));
  return out;
}

function onCard() {
  const cv = document.createElement("canvas"),
    gl = cv.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "high-performance",
      // Drawn by the processor it would crawl: the plain canvas is better then.
      failIfMajorPerformanceCaveat: true,
    });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const why = [gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))].join("\n");
      if (!gl.isContextLost()) console.error("grandFireworks", why);
      return null;
    }
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };
  const stars = program(STAR_V, STAR_F),
    blur = program(FULL_V, BLUR_F),
    last = program(FULL_V, LAND_F);
  if (!stars || !blur || !last) return null;

  const texture = (set, wrap = gl.CLAMP_TO_EDGE, min = gl.LINEAR) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    set();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (min === gl.LINEAR_MIPMAP_LINEAR) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
  const picture = (cv, wrap) =>
    texture(
      () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv),
      wrap,
      gl.LINEAR_MIPMAP_LINEAR,
    );
  const all = land(),
    art = {
      uNight: picture(all.night, gl.REPEAT),
      uFar: picture(all.mountains, gl.MIRRORED_REPEAT),
      uShore: picture(all.shore, gl.MIRRORED_REPEAT),
      uBank: picture(all.bank),
      uNoise: texture(
        () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, clouds()),
        gl.REPEAT,
        gl.LINEAR_MIPMAP_LINEAR,
      ),
    };

  const vao = gl.createVertexArray(),
    buffer = gl.createBuffer(),
    none = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, ROOM * STRIDE * 4, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 6; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
  }

  let targets = [];
  const target = (w, h, min) => {
    const fb = gl.createFramebuffer(),
      tex = texture(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null), undefined, min);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fb, tex, w, h };
  };
  const size = (w, h) => {
    w = Math.max(16, Math.round(w));
    h = Math.max(16, Math.round(h));
    if (cv.width === w && cv.height === h && targets.length) return;
    cv.width = w;
    cv.height = h;
    for (const t of targets) (gl.deleteFramebuffer(t.fb), gl.deleteTexture(t.tex));
    targets = [
      target(w, h, gl.LINEAR_MIPMAP_LINEAR),
      target(Math.ceil(w / 6), Math.ceil(h / 6), gl.LINEAR_MIPMAP_LINEAR),
      target(Math.ceil(w / 30), Math.ceil(h / 30)),
      target(Math.ceil(w / 30), Math.ceil(h / 30)),
    ];
  };
  const into = (t, w = t?.w, h = t?.h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t?.fb ?? null);
    gl.viewport(0, 0, w ?? cv.width, h ?? cv.height);
  };
  const use = (i, tex) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
  };

  let next = 0; // where in the buffer the next block goes
  return {
    cv,
    size,
    lost: () => gl.isContextLost(),
    /** Takes a block in, and lets go of those whose room it needs. */
    take(b, blocks) {
      const n = Math.min(b.n, ROOM);
      if (next + n > ROOM) next = 0;
      for (const x of blocks)
        if (x !== b && x.first < next + n && x.first + x.n > next) x.end = -1;
      b.first = next;
      b.n = n;
      next += n;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, b.first * STRIDE * 4, b.data, 0, n * STRIDE);
    },
    draw(f, blocks) {
      const [fire, near, wide, half] = targets,
        cam = [f.x, f.hor, f.zoom, f.asp],
        tick = f.t % 61;
      into(fire);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(stars.p);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.uniform4f(stars.u.uCam, ...cam);
      gl.uniform1f(stars.u.uPx, cv.height);
      gl.uniform1f(stars.u.uTick, tick);
      for (const b of blocks) {
        const age = f.t - b.at;
        if (age < 0 || age > b.end || !b.n) continue;
        for (let i = 0; i < 6; i++)
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, (b.first * STRIDE + i * 4) * 4);
        gl.uniform1f(stars.u.uAge, age);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, VERTS, b.n);
      }
      gl.disable(gl.BLEND);
      gl.bindVertexArray(none);
      use(0, fire.tex);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(blur.p);
      gl.uniform1i(blur.u.uTex, 0);
      into(near);
      gl.uniform2f(blur.u.uStep, 1 / near.w, 1 / near.h);
      gl.uniform1f(blur.u.uLod, 2.4);
      gl.uniform1f(blur.u.uCap, 14);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // The widest from the near one, where nothing is too bright any more, and in two goes: in
      // one, with its steps so far apart, they would show as a grid.
      use(0, near.tex);
      gl.generateMipmap(gl.TEXTURE_2D);
      into(half);
      gl.uniform2f(blur.u.uStep, 1 / wide.w, 1 / wide.h);
      gl.uniform1f(blur.u.uLod, 2.3);
      gl.uniform1f(blur.u.uCap, 8);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      into(wide);
      use(0, half.tex);
      gl.uniform2f(blur.u.uStep, 1.7 / wide.w, 1.7 / wide.h);
      gl.uniform1f(blur.u.uLod, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      into(null);
      gl.useProgram(last.p);
      const { u } = last;
      let i = 0;
      for (const [name, tex] of [["uFire", fire.tex], ["uNear", near.tex], ["uWide", wide.tex], ...Object.entries(art)]) {
        use(i, tex);
        gl.uniform1i(u[name], i++);
      }
      gl.uniform4f(u.uCam, ...cam);
      gl.uniform3f(u.uFlash, ...f.flash);
      gl.uniform2f(u.uFlashAt, ...f.flashAt);
      gl.uniform4f(u.uDrift, (f.t * 0.006) % 1, (f.t * 0.0023) % 1, (f.t * 0.011) % 1, (f.t * 0.05) % 1);
      gl.uniform4f(u.uQuiet, f.quiet, f.quietAt[0], 1 - f.quietAt[1], 0.52);
      gl.uniform1f(u.uTick, tick);
      gl.uniform1f(u.uBankUp, f.bank);
      gl.uniform1f(u.uStars, f.stars);
      gl.uniform1f(u.uTall, cv.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** The land as seen by eye, for the plain canvas. */
function seen(cv, rock, snow, own) {
  const s = sheet(cv.width, cv.height, 1);
  s.g.drawImage(cv, 0, 0);
  const d = s.g.getImageData(0, 0, cv.width, cv.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const q = p[i] / 255,
      b = p[i + 2] > 140;
    for (let j = 0; j < 3; j++) p[i + j] = b ? own[j] : rock[j] + (snow[j] - rock[j]) * q;
  }
  s.g.putImageData(d, 0, 0);
  return s.cv;
}
function onCanvas() {
  const cv = document.createElement("canvas"),
    g = cv.getContext("2d"),
    all = land(),
    own = [240, 216, 170],
    far = seen(all.mountains, [8, 28, 30], [66, 112, 116], own),
    shore = seen(all.shore, [5, 18, 18], [58, 98, 98], own),
    bank = seen(all.bank, [2, 9, 9], [84, 128, 126], own),
    glow = sheet(256, 256, 1);
  const paintGlow = (rgb) => {
    const q = glow.g.createRadialGradient(128, 128, 0, 128, 128, 128);
    q.addColorStop(0, `rgba(${rgb},.5)`);
    q.addColorStop(1, `rgba(${rgb},0)`);
    glow.g.clearRect(0, 0, 256, 256);
    glow.g.fillStyle = q;
    glow.g.fillRect(0, 0, 256, 256);
  };
  const css = (r, g, b) => [r, g, b].map((v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** 0.5)).join();
  return {
    cv,
    size(w, h) {
      // It is slow here already.
      const q = Math.min(1, 1280 / w);
      cv.width = Math.round(w * q);
      cv.height = Math.round(h * q);
    },
    lost: () => false,
    take() {},
    draw(f, blocks) {
      const W = cv.width,
        H = cv.height,
        hor = f.hor * H,
        X = (x) => W / 2 + (x - f.x) * f.zoom * H,
        Y = (y) => hor - y * f.zoom * H;
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      const sky = g.createLinearGradient(0, hor - H, 0, hor);
      sky.addColorStop(0, "#02100f");
      sky.addColorStop(1, "#0c3230");
      g.fillStyle = sky;
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.6 * f.stars;
      g.drawImage(all.night, 0, hor - H * 1.2, W, H * 1.2);
      const power = Math.max(...f.flash);
      if (power > 0.02) {
        paintGlow(css(...f.flash.map((v) => v / power)));
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = Math.min(0.8, power * 0.6);
        const r = H * 1.1;
        g.drawImage(glow.cv, X(f.flashAt[0]) - r, Y(f.flashAt[1]) - r, r * 2, r * 2);
        g.globalCompositeOperation = "source-over";
      }
      for (const [pic, a, w, h] of [[far, 0.5, 2.75, 0.36], [shore, 0.72, 2.55, 0.2]]) {
        const z = (1 + (f.zoom - 1) * a) * H;
        g.globalAlpha = 1;
        // Beside itself, turned round, where it does not reach the edges.
        for (const m of w * z < W ? [-1, 0, 1] : [0]) {
          g.save();
          g.translate(W / 2 + m * w * z, hor);
          g.scale(m ? -1 : 1, 1);
          g.drawImage(pic, (-w * z) / 2, -h * z, w * z, h * z);
          g.restore();
        }
      }
      // One star in five, its trail in two strokes.
      g.globalCompositeOperation = "lighter";
      g.lineCap = "round";
      for (const b of blocks) {
        const age = f.t - b.at;
        if (age < 0 || age > b.end) continue;
        const every = b.n > 400 ? 5 : b.n > 120 ? 3 : 1;
        for (let n = 0; n < b.n; n += every) {
          const i = n * STRIDE,
            d = b.data,
            s = age - d[i + 3],
            life = d[i + 7];
          if (s < 0 || s > life) continue;
          if (d[i + 19] > 1.5 && Math.random() > 0.4) continue;
          const late = s > d[i + 15] ? 12 : 8,
            [x0, y0] = place(d, i, s),
            [x1, y1] = place(d, i, s - d[i + 18] * 0.45),
            fade = Math.min(1, ((1 - s / life) / 0.4) ** 1.3) * Math.min(1, d[i + 21]);
          if (y0 < 0) continue;
          g.strokeStyle = `rgb(${css(d[i + late], d[i + late + 1], d[i + late + 2])})`;
          g.globalAlpha = fade * 0.75;
          g.lineWidth = Math.max(1, d[i + 11] * H * 0.0024 * f.zoom);
          g.beginPath();
          g.moveTo(X(x1), Y(y1));
          g.lineTo(X(x0) + 0.1, Y(y0));
          g.stroke();
        }
      }
      // The water: the picture above it, upside down.
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      if (hor < H) {
        const deep = H - hor,
          high = Math.min(hor, deep * 1.75);
        g.fillStyle = "#03100f";
        g.fillRect(0, hor, W, deep);
        g.save();
        g.globalAlpha = 0.62;
        g.translate(0, hor);
        g.scale(1, -1);
        g.drawImage(cv, 0, hor - high, W, high, 0, -high / 1.75, W, high / 1.75);
        g.restore();
      }
      if (f.bank > 0) {
        const h = W * 0.1465;
        g.drawImage(bank, -W * 0.02, H - h + (1 - f.bank) * H * 0.3, W * 1.04, h);
      }
      if (f.quiet > 0) {
        g.fillStyle = `rgba(1,8,8,${f.quiet * 0.8})`;
        g.fillRect(0, 0, W, H);
      }
    },
  };
}

let painter;
/**
 * The one painter there is, made when it is first needed and kept: { cv, size, take, draw }.
 * plain: ask for the ordinary canvas (for tests).
 */
export function skyPainter(plain = globalThis.grandFireworksPlain) {
  if (painter?.lost() || (painter && !!plain !== !!painter.plain)) painter = null;
  if (!painter) {
    try {
      painter = plain ? null : onCard();
    } catch (e) {
      console.error(e);
      painter = null;
    }
    painter ??= onCanvas();
    painter.plain = plain;
  }
  return painter;
}
