/* صحنه‌ی سه‌بعدی: ابرِ نقاط نورانی که با اسکرول تغییر شکل می‌دهد (بدون کتابخانه). */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  /* ---------- face model ---------- */
  const PROFILE = [[-1.1, 0.02], [-1.04, 0.3], [-0.9, 0.55], [-0.7, 0.71], [-0.4, 0.78], [-0.05, 0.77], [0.25, 0.71], [0.5, 0.6], [0.72, 0.44], [0.9, 0.25], [1.02, 0.02]];
  function halfWidth(y) {
    for (let i = 1; i < PROFILE.length; i++) {
      const [y1, w1] = PROFILE[i], [y0, w0] = PROFILE[i - 1];
      if (y <= y1) return lerp(w0, w1, clamp((y - y0) / (y1 - y0)));
    }
    return 0.02;
  }
  const g = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
  function depth(x, y) {
    const w = halfWidth(y);
    let z = 0.6 * Math.pow(Math.max(0, 1 - (x / w) ** 2), 0.42) * (1 - 0.18 * y * y);
    const t = clamp((y + 0.25) / 0.48); // nose ridge grows towards the tip
    if (y > -0.3 && y < 0.34) z += (0.03 + 0.21 * t * t) * Math.exp(-((x / 0.075) ** 2)) * (y > 0.22 ? clamp((0.34 - y) / 0.12) : 1);
    for (const s of [-1, 1]) {
      z += 0.06 * g(x, y, s * 0.09, 0.22, 0.05, 0.045);
      z -= 0.11 * g(x, y, s * 0.3, -0.18, 0.17, 0.11);
      z += 0.055 * g(x, y, s * 0.3, -0.16, 0.1, 0.06);
      z += 0.06 * g(x, y, s * 0.46, 0.08, 0.17, 0.15);
    }
    z += 0.05 * Math.exp(-(((y + 0.34) / 0.075) ** 2)) * clamp(1 - (x / 0.62) ** 4);
    z += 0.08 * g(x, y, 0, 0.47, 0.17, 0.05) + 0.075 * g(x, y, 0, 0.6, 0.15, 0.052);
    z -= 0.05 * g(x, y, 0, 0.535, 0.2, 0.018);
    z += 0.08 * g(x, y, 0, 0.84, 0.17, 0.1);
    return z;
  }
  const onFace = (x, y, lift = 0.012) => [x, y, depth(x, y) + lift];

  function sampler(path) { // random point on a polyline
    const L = [0];
    for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    return (u) => {
      const d = u * L[L.length - 1];
      let i = 1;
      while (i < L.length - 1 && L[i] < d) i++;
      const t = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1));
      return [lerp(path[i - 1][0], path[i][0], t), lerp(path[i - 1][1], path[i][1], t)];
    };
  }

  const FEATURES = [];
  for (const s of [-1, 1]) {
    const m = (p) => p.map(([x, y]) => [x * s, y]);
    FEATURES.push(
      [1.1, m([[0.12, -0.32], [0.24, -0.37], [0.38, -0.385], [0.52, -0.34], [0.58, -0.29]])], // brow
      [1.1, m([[0.16, -0.17], [0.23, -0.135], [0.31, -0.125], [0.39, -0.14], [0.47, -0.185]])], // closed lid
      [0.5, m([[0.16, -0.17], [0.25, -0.215], [0.36, -0.22], [0.47, -0.185]])],
      [0.35, m([[0.23, -0.135], [0.2, -0.085]])], [0.35, m([[0.31, -0.125], [0.31, -0.07]])], [0.35, m([[0.39, -0.14], [0.43, -0.09]])], // lashes
      [0.6, m([[0.04, 0.3], [0.09, 0.285], [0.135, 0.25], [0.11, 0.2]])], // nostril
      [0.5, m([[0.1, -0.26], [0.05, -0.1], [0.04, 0.1], [0.06, 0.2]])] // bridge
    );
  }
  FEATURES.push(
    [1.5, [[-0.22, 0.52], [-0.11, 0.47], [-0.045, 0.45], [0, 0.47], [0.045, 0.45], [0.11, 0.47], [0.22, 0.52]]],
    [1.1, [[-0.22, 0.52], [-0.08, 0.535], [0, 0.528], [0.08, 0.535], [0.22, 0.52]]],
    [1.2, [[-0.22, 0.52], [-0.13, 0.6], [0, 0.632], [0.13, 0.6], [0.22, 0.52]]]
  );
  const OUTLINE = [];
  for (let y = -1.0; y <= 1.02; y += 0.06) OUTLINE.push([halfWidth(y) * 0.985, y]);
  FEATURES.push([2.6, OUTLINE], [2.6, OUTLINE.map(([x, y]) => [-x, y])]);

  function makeFace(N) {
    const pts = new Array(N);
    const nFeat = Math.round(N * 0.27), nHair = Math.round(N * 0.27), nNeck = Math.round(N * 0.06);
    const total = FEATURES.reduce((a, f) => a + f[0], 0);
    let i = 0;
    for (const [weight, path] of FEATURES) {
      const n = Math.round((nFeat * weight) / total), at = sampler(path);
      for (let k = 0; k < n && i < nFeat; k++) {
        const [x, y] = at((k + 0.5) / n);
        pts[i++] = { p: onFace(x, y), b: weight === 2.6 ? 0.6 : 1, c: path[0][1] === 0.52 ? 1 : 0, s: 0.85 };
      }
    }
    while (i < nFeat) pts[i] = { ...pts[i++ % 50] };
    const nSkin = N - nFeat - nHair - nNeck, ROWS = 44;
    const widths = [];
    for (let r = 0; r < ROWS; r++) widths.push(halfWidth(-1.02 + (2 * r) / (ROWS - 1)));
    const sum = widths.reduce((a, b) => a + b, 0);
    let placed = 0;
    for (let r = 0; r < ROWS; r++) {
      const y = -1.02 + (2 * r) / (ROWS - 1);
      const n = r === ROWS - 1 ? nSkin - placed : Math.round((nSkin * widths[r]) / sum);
      for (let k = 0; k < n && placed < nSkin; k++, placed++) {
        const x = widths[r] * lerp(-0.97, 0.97, (k + 0.5) / n);
        pts[i++] = { p: onFace(x, y, 0), b: 0.2 + 0.5 * clamp((depth(x, y) - 0.25) * 1.3), c: 0, s: 0.7 };
      }
    }
    while (placed++ < nSkin) pts[i++] = { p: onFace((rnd() - 0.5) * 0.9, (rnd() - 0.5) * 1.6, 0), b: 0.3, c: 0, s: 0.7 };
    const STRANDS = 22;
    for (let k = 0; k < nHair; k++) {
      const strand = k % STRANDS, s = strand % 2 ? 1 : -1, t = Math.floor(strand / 2) / (STRANDS / 2);
      const u = rnd();
      const x = s * ((0.8 + 0.34 * t) * Math.sin(clamp(u * 2.3) * Math.PI / 2) + 0.11 * Math.sin(u * 7 + t * 5) * u - 0.12 * Math.max(0, u - 0.75));
      pts[i++] = { p: [x, -1.14 - 0.1 * t + 2.45 * u * (0.82 + 0.18 * t), 0.34 * (1 - u) - 0.1 - 0.14 * t], b: 1 - u * 0.35, c: 1, s: 1.05, wave: t * 9 + u * 6 };
    }
    for (let k = 0; k < nNeck; k++) {
      const s = k % 2 ? 1 : -1, u = rnd();
      const x = s * (u < 0.55 ? lerp(0.3, 0.34, u / 0.55) : 0.34 + Math.pow((u - 0.55) / 0.45, 1.1) * 0.66);
      const y = u < 0.55 ? lerp(0.86, 1.34, u / 0.55) : 1.34 + Math.pow((u - 0.55) / 0.45, 0.6) * 0.24;
      pts[i++] = { p: [x, y, -0.02], b: 0.65 - u * 0.3, c: 0, s: 0.8 };
    }
    return pts.map((o) => ({ ...o, p: [o.p[0], o.p[1] - 0.14, o.p[2]] }));
  }

  /* lift: same face, hair particles become lifting threads */
  const THREADS = [];
  for (const s of [-1, 1]) {
    THREADS.push(
      [[0.2 * s, 0.6], [0.55 * s, 0.34], [0.8 * s, -0.1]],
      [[0.36 * s, 0.7], [0.66 * s, 0.4], [0.84 * s, 0.08]],
      [[0.2 * s, 0.3], [0.45 * s, 0.1], [0.78 * s, -0.3]],
      [[0.38 * s, -0.33], [0.55 * s, -0.5], [0.72 * s, -0.55]]
    );
  }
  function makeLift(face) {
    let k = 0;
    return face.map((o) => {
      if (o.wave === undefined) return { ...o, b: o.b * 0.8 };
      const th = THREADS[k % THREADS.length], u = rnd();
      k++;
      const q = (j) => (1 - u) ** 2 * th[0][j] + 2 * u * (1 - u) * th[1][j] + u * u * th[2][j];
      const x = q(0), y = q(1);
      return { p: [x, y - 0.14, Math.max(depth(x, y), 0.02) + 0.06], b: 0.55, c: 1, s: 0.8, flow: u };
    });
  }

  /* ---------- other shapes ---------- */
  function makeSyringe(N) {
    const out = [], ca = Math.cos(-0.62), sa = Math.sin(-0.62);
    const add = (x, r, a, b, c, s = 0.8, ex) => {
      const y = r * Math.sin(a), z = r * Math.cos(a);
      out.push({ p: [x * ca - y * sa + 0.05, x * sa + y * ca, z], b, c, s, ...ex });
    };
    for (let i = 0; i < N; i++) {
      const u = i / N, a = rnd() * TAU, v = rnd();
      if (u < 0.2) add(lerp(-0.5, 0.55, v), 0.22, (Math.floor(rnd() * 14) / 14) * TAU, 0.45, 0);
      else if (u < 0.34) add(-0.5 + (Math.floor(rnd() * 3) * 1.05) / 2, 0.222, a, 0.9, 0);
      else if (u < 0.41) add(-0.38 + Math.floor(rnd() * 11) * 0.075, 0.228, lerp(-0.55, 0.35, v), 1, 1);
      else if (u < 0.62) add(lerp(-0.49, 0.12, v), Math.sqrt(rnd()) * 0.19, a, 0.55 + rnd() * 0.45, 1, 0.9, { bubble: rnd() * TAU });
      else if (u < 0.69) add(0.55, v < 0.5 ? 0.36 : lerp(0.22, 0.36, rnd()), a, 0.8, 0);
      else if (u < 0.75) add(0.14, Math.sqrt(rnd()) * 0.205, a, 0.8, 0);
      else if (u < 0.81) add(lerp(0.14, 1.0, v), 0.055, a, 0.6, 0);
      else if (u < 0.86) add(1.02, Math.sqrt(rnd()) * 0.24, a, 0.85, 0);
      else if (u < 0.91) add(lerp(-0.68, -0.5, v), lerp(0.04, 0.14, v), a, 0.8, 0);
      else add(lerp(-1.4, -0.68, v), 0.012, a, 1, 0, 0.75);
    }
    return out;
  }
  function makeDrop(N) {
    const out = [];
    for (let i = 0; i < N; i++) {
      const u = i / N, a = rnd() * TAU;
      if (u < 0.66) {
        const meridian = i % 4 === 0;
        const th = meridian ? rnd() * Math.PI : Math.acos(1 - 2 * ((u / 0.66 + 0.001) % 1));
        const ph = meridian ? Math.floor(rnd() * 8) * (TAU / 8) : i * 2.399963;
        const rr = 0.76 * Math.sin(th) * Math.pow(Math.sin(th / 2), 1.5);
        out.push({ p: [rr * Math.sin(ph), -Math.cos(th) * 0.98 + 0.05, rr * Math.cos(ph)], b: meridian ? 0.9 : 0.5, c: 0, s: meridian ? 0.8 : 0.7 });
      } else if (u < 0.94) {
        const k = i % 3, tilt = [-0.45, 0.5, 0.05][k], R = [1.02, 1.14, 0.9][k];
        const node = i % 17 === 0;
        const ang = node ? Math.floor(rnd() * 6) * (TAU / 6) : a;
        const jitter = node ? 0.05 : 0.008;
        const x = R * Math.cos(ang), z = R * Math.sin(ang);
        out.push({ p: [x + (rnd() - 0.5) * jitter, x * tilt * 0.6 + z * 0.28 + 0.15 + (rnd() - 0.5) * jitter, z], b: node ? 1 : 0.5, c: 1, s: node ? 1.3 : 0.65, orbit: k });
      } else {
        const r = Math.sqrt(rnd()) * 0.34;
        out.push({ p: [r * Math.sin(a) * 0.5 - 0.14, 0.3 + r * Math.cos(a) * 0.8, 0.25], b: 0.9, c: 1, s: 0.8 });
      }
    }
    return out;
  }
  function makeHair(N) {
    const out = [], STR = 24;
    for (let i = 0; i < N; i++) {
      const k = i % STR, t = k / (STR - 1), u = rnd();
      const wave = 0.26 * Math.sin(u * 6.6 + t * 1.7) * Math.pow(u, 0.7);
      const x = (t - 0.5) * (0.85 + 0.75 * u) + wave;
      const y = -1.05 + (1.85 + 0.35 * Math.sin(t * 9) ** 2) * u + 0.55 * (t - 0.5) ** 2;
      const z = 0.4 * Math.sin(t * Math.PI) - 0.2 + 0.2 * Math.cos(u * 6.6 + t * 4);
      out.push({ p: [x + (rnd() - 0.5) * 0.012, y, z], b: u < 0.03 ? 1 : 0.95 - 0.4 * u, c: k % 3 === 0 ? 1 : 0, s: u < 0.03 ? 1.3 : 0.85, sway: u, phase: t * 3 });
    }
    return out;
  }
  function makeLotus(N) {
    const out = [], LAYERS = [[8, 1.12, 0.3, 0.2, 0], [8, 0.9, 0.26, 0.55, Math.PI / 8], [6, 0.62, 0.2, 0.98, 0]];
    const TILT = 0.85, ct = Math.cos(TILT), st = Math.sin(TILT);
    for (let i = 0; i < N; i++) {
      const L = i % 10 < 4 ? 0 : i % 10 < 7 ? 1 : i % 10 < 9 ? 2 : 3;
      let x, y, z, b, c;
      if (L === 3) {
        const a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.2;
        x = r * Math.cos(a); z = r * Math.sin(a); y = 0.12 + rnd() * 0.28; b = 1; c = 1;
      } else {
        const [n, len, wid, up, off] = LAYERS[L];
        const petal = Math.floor(rnd() * n), a = (petal / n) * TAU + off;
        const edge = rnd() < 0.55, mid = !edge && rnd() < 0.2;
        const u = rnd(), v = edge ? (rnd() < 0.5 ? -1 : 1) : mid ? 0 : rnd() * 2 - 1;
        const r = 0.1 + u * len * Math.cos(up * u);
        const w = wid * Math.sin(Math.PI * Math.pow(u, 0.8)) * v;
        x = r * Math.cos(a) - w * Math.sin(a); z = r * Math.sin(a) + w * Math.cos(a);
        y = u * u * len * Math.sin(up) + 0.06 * v * v;
        b = edge ? 0.85 : mid ? 0.7 : 0.25; c = L === 1 ? 1 : 0;
      }
      out.push({ p: [x, -(y * ct) + z * st * 0.8 + 0.28, z * ct + y * st], b, c, s: 0.75 });
    }
    return out;
  }

  /* ---------- needles ---------- */
  const NEEDLES = [[0.45, 0.12, 0], [-0.22, -0.56, 0.25], [0.12, 0.6, 0.5], [-0.46, 0.5, 0.75]].map(([x, y, off]) => {
    const e = 0.03;
    let n = [-(depth(x + e, y) - depth(x - e, y)) / (2 * e), -(depth(x, y + e) - depth(x, y - e)) / (2 * e), 1];
    // lean outwards so the syringe stays readable from the front
    n = [n[0] * 0.6 + Math.sign(x) * 0.95, n[1] * 0.6 + (y > 0.2 ? 0.45 : -0.45), n[2] * 0.7];
    const l = Math.hypot(...n);
    return { tip: [x, y - 0.14, depth(x, y)], n: n.map((v) => v / l), off };
  });

  /* all particles in one WebGL draw call (falls back to canvas 2D) */
  function glPoints(before) {
    const cv = document.createElement("canvas");
    cv.id = "points"; cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); };
    const prog = gl.createProgram();
    shader(gl.VERTEX_SHADER, `attribute vec2 p; attribute vec3 q; uniform vec2 res; uniform float dpr; uniform vec3 c0, c1; varying vec4 col;
      void main(){ gl_Position = vec4(p.x / res.x * 2.0 - 1.0, 1.0 - p.y / res.y * 2.0, 0.0, 1.0); gl_PointSize = q.x * dpr; col = vec4(q.z < 0.5 ? c0 : c1, q.y); }`);
    shader(gl.FRAGMENT_SHADER, `precision mediump float; varying vec4 col; uniform float glow;
      void main(){ float d = length(gl_PointCoord - 0.5) * 32.0; float core = 1.0 - smoothstep(3.0, 6.0, d);
        float halo = glow * clamp((16.0 - d) / 15.0, 0.0, 1.0); gl_FragColor = vec4(col.rgb, col.a * (core + halo * (1.0 - core))); }`);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const P = gl.getAttribLocation(prog, "p"), Q = gl.getAttribLocation(prog, "q");
    gl.enableVertexAttribArray(P); gl.enableVertexAttribArray(Q);
    gl.vertexAttribPointer(P, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(Q, 3, gl.FLOAT, false, 20, 8);
    const U = (n) => gl.getUniformLocation(prog, n);
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { probe.fillStyle = c; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
    const data = new Float32Array(5 * 8000);
    let n = 0;
    before.parentNode.insertBefore(cv, before);
    return {
      resize(w, h, dpr) { cv.width = w * dpr; cv.height = h * dpr; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U("res"), w, h); gl.uniform1f(U("dpr"), dpr); },
      theme(c) {
        gl.uniform3fv(U("c0"), rgb(c.p1)); gl.uniform3fv(U("c1"), rgb(c.p2)); gl.uniform1f(U("glow"), c.light ? 0.12 : 0.3);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, c.light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      },
      push(x, y, size, alpha, color) { data[n++] = x; data[n++] = y; data[n++] = size; data[n++] = alpha; data[n++] = color; },
      flush() {
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.POINTS, 0, n / 5);
        n = 0;
      }
    };
  }

  window.Scene = function (canvas) {
    const points = glPoints(canvas);
    const ctx = canvas.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W, H, mobile, N, shapes, parts, dust, colors, sprites, halo;
    let stage = 0, target = 0, mx = 0, my = 0, smx = 0, smy = 0, places = [], fade = 1, fadeTarget = 1;

    function build() {
      seed = 7;
      N = mobile ? 2500 : 3800;
      const face = makeFace(N);
      shapes = { face, lift: makeLift(face), syringe: makeSyringe(N), drop: makeDrop(N), hair: makeHair(N), lotus: makeLotus(N) };
      parts = Array.from({ length: N }, () => ({ d: rnd(), a: rnd() * TAU, r: rnd(), tw: rnd() * TAU }));
      dust = Array.from({ length: mobile ? 36 : 80 }, () => ({ x: rnd(), y: rnd(), r: rnd(), v: 0.2 + rnd() }));
    }

    function sprite(color) {
      const c = document.createElement("canvas");
      c.width = c.height = 32;
      const x = c.getContext("2d");
      const paint = (a0, a1, r) => {
        const gr = x.createRadialGradient(16, 16, 0, 16, 16, r);
        gr.addColorStop(0, color); gr.addColorStop(a0, color); gr.addColorStop(a1, "rgba(0,0,0,0)");
        x.fillStyle = gr; x.beginPath(); x.arc(16, 16, r, 0, TAU); x.fill();
      };
      x.globalAlpha = colors.light ? 0.12 : 0.3; paint(0.05, 1, 16);
      x.globalAlpha = 1; paint(0.55, 1, 6);
      return c;
    }

    function readTheme() {
      const s = getComputedStyle(document.documentElement);
      const v = (n) => s.getPropertyValue(n).trim();
      colors = { p1: v("--p1"), p2: v("--p2"), accent: v("--accent"), ink: v("--ink"), light: v("--light") === "1" };
      sprites = document.createElement("canvas"); // both glows in one texture so draws batch on the GPU
      sprites.width = 64; sprites.height = 32;
      [colors.p1, colors.p2].forEach((c, k) => sprites.getContext("2d").drawImage(sprite(c), k * 32, 0));
      if (points) points.theme(colors);
      halo = document.createElement("canvas");
      halo.width = halo.height = 128;
      const h = halo.getContext("2d"), gr = h.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, colors.p2); gr.addColorStop(1, "rgba(0,0,0,0)");
      h.fillStyle = gr; h.fillRect(0, 0, 128, 128);
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const wasMobile = mobile;
      W = w; H = h; mobile = w <= 820;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (points) { points.resize(w, h, dpr); if (colors) points.theme(colors); }
      if (mobile !== wasMobile) build();
    }

    const dot = (x, y, s, alpha, color) => {
      if (points) return points.push(x, y, s, alpha, color);
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprites, color * 32, 0, 32, 32, x - s / 2, y - s / 2, s, s);
    };

    let view;
    function project(x, y, z) {
      const X = x * view.cy_ + z * view.sy_, Z1 = -x * view.sy_ + z * view.cy_;
      const Y = y * view.cp - Z1 * view.sp, Z = y * view.sp + Z1 * view.cp;
      const k = 3.4 / (3.4 - Z);
      return [view.cx + X * view.R * k, view.cyy + Y * view.R * k, Z, k];
    }

    const add3 = (a, n, d) => [a[0] + n[0] * d, a[1] + n[1] * d, a[2] + n[2] * d];
    function seg(a, b, width, style) {
      const p = project(...a), q = project(...b);
      ctx.lineWidth = width; ctx.strokeStyle = style;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    }

    function needles(t, alpha, active) {
      if (alpha < 0.02) return;
      const R = view.R;
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
      NEEDLES.forEach((nd) => {
        const u = (t / 6 + nd.off) % 1;
        let d = null, push = 0;
        if (u < 0.3) d = lerp(0.55, 0.01, ease(u / 0.3));
        else if (u < 0.62) { d = -0.015; push = ease((u - 0.3) / 0.32); }
        else if (u < 0.85) { d = lerp(-0.015, 0.55, ease((u - 0.62) / 0.23)); push = 1; }
        if (u > 0.3 && u < 0.75) {
          const q = (u - 0.3) / 0.45;
          active.push({ p: nd.tip, q });
          const n = nd.n, l = Math.hypot(n[2], n[0]) || 1;
          const e1 = [n[2] / l, 0, -n[0] / l];
          const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
          for (const k of [1, 0.6]) {
            const r = q * 0.26 * k;
            ctx.beginPath();
            for (let i = 0; i <= 28; i++) {
              const a = (i / 28) * TAU;
              const p = project(...add3(add3(add3(nd.tip, e1, Math.cos(a) * r), e2, Math.sin(a) * r), n, 0.02));
              i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
            }
            ctx.globalAlpha = alpha * (1 - q); ctx.strokeStyle = colors.accent; ctx.lineWidth = 1.4; ctx.stroke();
          }
        }
        if (d === null) return;
        const fadeIn = clamp(u / 0.08) * clamp((0.85 - u) / 0.08);
        ctx.globalAlpha = alpha * fadeIn;
        const at = (k) => add3(nd.tip, nd.n, d + k);
        seg(at(0), at(0.2), Math.max(1, R * 0.006), colors.ink);
        seg(at(0.2), at(0.245), R * 0.028, colors.accent);
        ctx.lineCap = "butt";
        ctx.globalAlpha = alpha * fadeIn * 0.3;
        seg(at(0.245), at(0.5), R * 0.07, colors.ink);
        ctx.globalAlpha = alpha * fadeIn * 0.85;
        seg(at(0.245), at(0.45 - 0.14 * push), R * 0.045, colors.accent);
        seg(at(0.5), at(0.515), R * 0.12, colors.ink);
        seg(at(0.515), at(0.66 - 0.12 * push), R * 0.018, colors.ink);
        seg(at(0.66 - 0.12 * push), at(0.685 - 0.12 * push), R * 0.085, colors.ink);
        ctx.lineCap = "round";
      });
    }

    const tmpA = [0, 0, 0], tmpB = [0, 0, 0];
    function pos(o, t, out) {
      let [x, y, z] = o.p;
      if (o.sway !== undefined) x += 0.09 * Math.sin(o.sway * 6 - t * 1.4 + o.phase) * o.sway;
      else if (o.wave !== undefined) x += 0.016 * Math.sin(t * 1.3 + o.wave);
      else if (o.orbit !== undefined) {
        const a = t * (0.22 + o.orbit * 0.09), c = Math.cos(a), s = Math.sin(a);
        [x, z] = [x * c + z * s, -x * s + z * c];
      } else if (o.bubble !== undefined) y += 0.012 * Math.sin(t * 2 + o.bubble);
      out[0] = x; out[1] = y; out[2] = z;
    }

    function frame(ms) {
      const t = still ? 1.6 : ms / 1000;
      stage += (target - stage) * (still ? 1 : 0.075);
      smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
      fade += (fadeTarget - fade) * 0.08;
      ctx.clearRect(0, 0, W, H);
      const i0 = clamp(Math.floor(stage), 0, places.length - 1), i1 = Math.min(i0 + 1, places.length - 1);
      const f = clamp(stage - i0);
      const A = places[i0], B = places[i1];
      const side = lerp(A.side, B.side, ease(f));
      const baseR = mobile ? Math.min(W * 0.36, H * 0.165) : Math.min(W * 0.24, H * 0.34);
      const spin = (name) => (name === "syringe" ? 0.3 : name === "drop" ? 0.16 : name === "lotus" ? 0.34 : name === "hair" ? 0.22 : 0.42);
      const yaw = Math.sin(t * 0.45) * lerp(spin(A.shape), spin(B.shape), f) + smx * 0.45 - (mobile ? 0 : side * 0.12);
      const pitch = smy * 0.16 + Math.sin(t * 0.31) * 0.035;
      view = {
        R: baseR, cx: mobile ? W / 2 : W / 2 + side * Math.min(W * 0.23, 360), cyy: mobile ? H * 0.31 : H * 0.51,
        cy_: Math.cos(yaw), sy_: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch)
      };

      // soft halo behind the model
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = (colors.light ? 0.16 : 0.13) * fade;
      ctx.drawImage(halo, view.cx - baseR * 1.7, view.cyy - baseR * 1.7, baseR * 3.4, baseR * 3.4);

      ctx.globalCompositeOperation = colors.light ? "source-over" : "lighter";
      for (const d of dust) {
        const y = ((d.y - t * 0.006 * d.v) % 1 + 1) % 1, s = 3 + d.r * d.r * (mobile ? 14 : 24);
        dot(d.x * W + Math.sin(t * 0.2 * d.v + d.r * 9) * 14 - smx * 30 * d.r + s / 2, y * H + s / 2, s, 0.1 + 0.3 * (1 - d.r), d.r > 0.6 ? 1 : 0);
      }

      const faceness = (p) => (p.shape === "face" ? 1 : p.shape === "lift" ? 0.55 : 0);
      const needleAlpha = lerp(faceness(A), faceness(B), ease(clamp(f * 1.6))) * fade;
      const active = [];
      const ripples = [];
      NEEDLES.forEach((nd) => {
        const u = (t / 6 + nd.off) % 1;
        if (needleAlpha > 0.05 && u > 0.3 && u < 0.75) ripples.push({ p: nd.tip, r: ((u - 0.3) / 0.45) * 0.3, k: 1 - (u - 0.3) / 0.45 });
      });

      const SA = shapes[A.shape], SB = shapes[B.shape], unit = baseR * 0.0042 + 0.35;
      for (let i = 0; i < N; i++) {
        const P = parts[i], a = SA[i], b = SB[i];
        const q = ease(clamp((f * 1.45 - P.d * 0.45)));
        pos(a, t, tmpA); pos(b, t, tmpB);
        const burst = Math.sin(q * Math.PI) * (0.25 + P.r * 0.6);
        const x = lerp(tmpA[0], tmpB[0], q) + Math.cos(P.a + q * 3) * burst;
        const y = lerp(tmpA[1], tmpB[1], q) + Math.sin(P.a + q * 3) * burst * 0.7;
        const z = lerp(tmpA[2], tmpB[2], q) + Math.sin(P.a * 2) * burst;
        const o = q < 0.5 ? a : b;
        let bright = lerp(a.b, b.b, q), size = lerp(a.s, b.s, q);
        if (o.flow !== undefined) {
          const w = (o.flow - t * 0.42) % 1;
          const pulse = Math.pow(w < 0 ? w + 1 : w, 6);
          bright += pulse * 0.8; size += pulse * 0.6;
        }
        for (const rp of ripples) {
          const d = Math.hypot(x - rp.p[0], y - rp.p[1]);
          const hit = Math.max(0, 1 - Math.abs(d - rp.r) / 0.06) * rp.k;
          bright += hit * needleAlpha; size += hit * 0.7;
        }
        const pr = project(x, y, z);
        const shade = clamp(0.55 + pr[2] * 0.7, 0.18, 1);
        const alpha = clamp(bright * shade * (0.86 + 0.14 * Math.sin(t * 2 + P.tw)) * (colors.light ? 2.2 : 1)) * fade;
        const s = 9 * size * unit * pr[3] * (mobile ? 0.95 : 0.82) * (colors.light ? 1.2 : 1);
        dot(pr[0], pr[1], s, alpha, o.c);
      }
      if (points) points.flush();
      needles(t, needleAlpha, active);
      ctx.globalAlpha = 1;
      if (!still) requestAnimationFrame(frame);
    }

    resize();
    readTheme();
    const redraw = () => still && requestAnimationFrame(frame);
    addEventListener("resize", () => { resize(); redraw(); });
    addEventListener("themechange", () => { readTheme(); redraw(); });
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

    return {
      start(list) { places = list; requestAnimationFrame(frame); },
      set(s, alpha) { target = s; fadeTarget = alpha; redraw(); }
    };
  };
})();
