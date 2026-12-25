// Paints star dust with the graphics card: thousands of bits in one go, where drawing them one by
// one takes most of a frame. It paints on a canvas of its own, which is then laid over the
// picture. Without a graphics card there is no painter, and the bits are drawn one by one, fewer.

const VERTEX = `#version 300 es
in vec4 at; in vec4 ink;
uniform vec4 view; uniform vec2 size;
out vec4 c; flat out float glint;
void main() {
  vec2 p = (at.xy * view.x + view.yz) / size;
  gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
  glint = at.w;
  gl_PointSize = max(1.5, at.z * view.x * 2. * (at.w > .5 ? 5.7 : 1.35));
  c = ink;
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 c; flat in float glint;
out vec4 o;
void main() {
  vec2 p = abs(gl_PointCoord * 2. - 1.);
  float d = length(p);
  if (glint < .5) {
    float a = c.a * (1. - smoothstep(.42, 1., d));
    o = vec4(c.rgb * a, a);
    return;
  }
  float far = max(p.x, p.y), near = min(p.x, p.y),
    ray = (1. - smoothstep(0., .075 * (1. - far) + .004, near)) * (1. - smoothstep(.5, 1., far)),
    white = clamp(ray + 1. - smoothstep(.1, .19, d), 0., 1.),
    glow = pow(max(0., 1. - d * 1.3), 2.) * .7;
  float a = c.a * max(white, glow);
  o = vec4(mix(c.rgb, vec3(1.), white) * a, a);
}`;

/** A painter for bits of dust, or null where there is no graphics card for it. */
export function dustPainter(most = 16000) {
  if (globalThis.starWhalePlain) return null; // to try it without one
  const cv = document.createElement("canvas"),
    gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const part = (type, text) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      return s;
    },
    program = gl.createProgram();
  gl.attachShader(program, part(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, part(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const list = new Float32Array(most * 8),
    view = gl.getUniformLocation(program, "view"),
    size = gl.getUniformLocation(program, "size");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, list.byteLength, gl.DYNAMIC_DRAW);
  ["at", "ink"].forEach((name, i) => {
    const a = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 32, i * 16);
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  let n = 0;
  return {
    /** False once the graphics card has been taken away. */
    works: () => !gl.isContextLost(),
    /** Gives the graphics card back. */
    drop: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
    /** A bit of radius r at x, y in the colour [r, g, b], each 0 to 1. */
    add(x, y, r, c, o, glint) {
      if (n >= most) return;
      const i = n++ * 8;
      list[i] = x;
      list[i + 1] = y;
      list[i + 2] = r;
      list[i + 3] = glint ? 1 : 0;
      list[i + 4] = c[0];
      list[i + 5] = c[1];
      list[i + 6] = c[2];
      list[i + 7] = o;
    },
    /** Lays all of them over g, where its transform has them; solid: covering, not adding light. */
    paint(g, solid = false) {
      if (!n) return;
      const m = g.getTransform(),
        { width, height } = g.canvas;
      if (cv.width !== width || cv.height !== height) {
        cv.width = width;
        cv.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(view, m.a, m.e, m.f, 0);
      gl.uniform2f(size, width, height);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, list, 0, n * 8);
      gl.drawArrays(gl.POINTS, 0, n);
      n = 0;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.globalCompositeOperation = solid ? "source-over" : "lighter";
      g.drawImage(cv, 0, 0);
      g.restore();
    },
  };
}
