// template/motion.js — Smooth cinematic motion, Catmull-Rom 3D camera splines, idle life & blinks
// Ported from cartoon-short-kit/engine/motion.js (MIT) for classic global browser usage (seconds or frames)
// Exposes: window.MOTION

window.MOTION = (function () {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));

  const M = {
    smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },
    easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),
    easeIn: (t) => Math.pow(clamp(t), 3),
    back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },
    anticip: (t, s = 0.12) => {
      t = clamp(t);
      return t < 0.25 ? -s * Math.sin((t / 0.25) * Math.PI) : M.back((t - 0.25) / 0.75);
    },
    spring: (t, freq = 3, damp = 5) => {
      t = Math.max(0, t);
      return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t);
    },
  };

  /** Centripetal-style Catmull-Rom through 3D points; u in [0, 1]. */
  function spline(pts, u) {
    const n = pts.length - 1;
    const x = clamp(u) * n;
    const i = Math.min(n - 1, Math.floor(x));
    const t = x - i;
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n, i + 2)];
    return p1.map((_, k) =>
      0.5 * (
        2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t
      )
    );
  }

  /**
   * Keyframed camera with curved via-point splines, gentle push-in creep during holds, and impact kicks.
   * Keys use either { t, pos, look, fov, roll, ease?, path? } (seconds) or { f, ... } (frames @ 30fps).
   */
  function camFromKeys(K, timeOrFrame, opts = {}) {
    const creep = opts.creep ?? 0.0012;
    const kicks = opts.kicks || [];
    const useSeconds = K[0].t !== undefined;
    const val = (k) => (useSeconds ? k.t : k.f);
    const f = timeOrFrame;

    let c;
    if (f <= val(K[0])) {
      c = { ...K[0] };
    } else if (f >= val(K[K.length - 1])) {
      c = { ...K[K.length - 1] };
    } else {
      const i = K.findIndex((k, j) => j < K.length - 1 && f >= val(k) && f <= val(K[j + 1]));
      const a = K[i], b = K[i + 1];
      const easeFn = M[b.ease || "smooth"] || M.smooth;
      const u = easeFn((f - val(a)) / Math.max(1e-6, val(b) - val(a)));
      if (b.path) {
        const pts = [a.pos, ...b.path, b.pos];
        c = {
          pos: spline(pts, u),
          look: lerp3(a.look, b.look, u),
          fov: lerp(a.fov, b.fov, u),
          roll: lerp(a.roll || 0, b.roll || 0, u),
        };
      } else {
        c = {
          pos: lerp3(a.pos, b.pos, u),
          look: lerp3(a.look, b.look, u),
          fov: lerp(a.fov, b.fov, u),
          roll: lerp(a.roll || 0, b.roll || 0, u),
        };
      }
    }

    const elapsedFrames = useSeconds ? Math.max(0, (f - val(K[0])) * 30) : Math.max(0, f - val(K[0]));
    c.fov = (c.fov || 40) * (1 - creep * elapsedFrames * 0.15);

    for (const k of kicks) {
      const kf = useSeconds ? k.t : k.f;
      const d = useSeconds ? (f - kf) * 30 : (f - kf);
      if (d >= 0 && d < 7) {
        const s = (Math.floor(d) % 2 ? -1 : 1) * (k.a || 0.08) * (1 - d / 7);
        c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2];
        c.roll = (c.roll || 0) + s * 20;
      }
    }
    return c;
  }

  /** Idle breathing bob & gentle sway. Accepts seconds `t` (default) or frames if `isFrames=true`. */
  function idle(t, seed = 1, isFrames = false) {
    const f = isFrames ? t : t * 30;
    return {
      bob: 0.006 * Math.sin((f + seed * 11) * 0.11),
      tilt: 1.2 * Math.sin((f + seed * 7) * 0.05),
      headTilt: 1.5 * Math.sin((f + seed * 5) * 0.037 + 1),
    };
  }

  /** Natural 4-frame eye blink every 1.3-2.3s. Returns 0 (open), 0.5 (half), or 1 (closed). */
  function blinkAt(t, seed = 1, isFrames = false) {
    const f = Math.floor(isFrames ? t : t * 30);
    const per = 38 + (seed * 17) % 31;
    const ph = ((f + seed * 13) % per + per) % per;
    return ph < 2 ? 0.5 : ph < 4 ? 1 : 0;
  }

  /** Planted walk step cycle & travel distance. */
  function walk(t, t0 = 0, speed = 1.1, stride = 0.8) {
    const dt = Math.max(0, t - t0);
    return { dist: dt * speed, phase: ((dt * speed) / (2 * stride)) % 1 };
  }

  /** Quantize numbers for card redraw cache keys. */
  const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

  return { clamp, lerp, lerp3, ramp, M, spline, camFromKeys, idle, blinkAt, walk, q };
})();

