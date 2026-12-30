// template/gsap-motion.js — Deterministic GSAP 3.15 Timeline & iart.ai Motion Principles Engine
//
// Combines:
//   - GSAP 3.15 (GreenSock Animation Platform + free plugins in template/gsap/)
//   - Open-Source Motion Principles by iart.ai (MIT License — https://github.com/iart-ai/motion-skills
//     & https://github.com/iart-ai/web-animation-skills, installed locally in skills/iart-motion/)
//
// Designed for 100% deterministic window.seek(t) rendering on Canvas 2D, 3D WebGL, and HTML/SVG scenes.
// Depends on: template/gsap.min.js (plus optional template/gsap/*.min.js plugins)
// Exposes: window.GSAP_MOTION

window.GSAP_MOTION = (function () {
  const ATTRIBUTION = {
    iartRepo: "https://github.com/iart-ai/motion-skills",
    iartWebRepo: "https://github.com/iart-ai/web-animation-skills",
    iartLicense: "MIT License — Copyright (c) 2026 iart.ai",
    gsapVersion: (typeof window !== "undefined" && window.gsap && window.gsap.version) || "3.15.1",
  };

  // Auto-register any vendored GSAP plugins present on window
  const registered = [];
  if (typeof window !== "undefined" && window.gsap) {
    const pluginNames = [
      "CustomEase", "CustomBounce", "CustomWiggle",
      "MotionPathPlugin", "DrawSVGPlugin", "MorphSVGPlugin",
      "SplitText", "ScrambleTextPlugin", "TextPlugin", "Flip",
    ];
    const toReg = [];
    for (const name of pluginNames) {
      if (window[name]) {
        toReg.push(window[name]);
        registered.push(name);
      }
    }
    if (toReg.length) {
      try { window.gsap.registerPlugin(...toReg); } catch (e) {}
    }
    // Register iart.ai calibrated cubic-bezier CustomEases when CustomEase is loaded
    if (window.CustomEase) {
      try {
        window.CustomEase.create("iart.enter", "M0,0 C0.16,1 0.3,1 1,1");
        window.CustomEase.create("iart.exit", "M0,0 C0.7,0 0.84,0 1,1");
        window.CustomEase.create("iart.move", "M0,0 C0.65,0 0.35,1 1,1");
        window.CustomEase.create("iart.pop", "M0,0 C0.34,1.56 0.64,1 1,1");
      } catch (e) {}
    }
  }

  const hasCustom = registered.includes("CustomEase");

  // iart.ai Animation Principles calibrated easing curves
  const EASE = {
    enter: hasCustom ? "iart.enter" : "power3.out",
    exit: hasCustom ? "iart.exit" : "power3.in",
    move: hasCustom ? "iart.move" : "power2.inOut",
    pop: hasCustom ? "iart.pop" : "back.out(1.7)",
    snap: "expo.out",
    elastic: "elastic.out(1, 0.35)",
    bounce: "bounce.out",
    linear: "none",
  };

  // iart.ai weight-scaled duration presets (seconds)
  const DUR = {
    micro: 0.16,    // icon tap, toggle, dot pop (100-200ms)
    ui: 0.32,       // card, badge, panel (200-400ms)
    hero: 0.58,     // large focal subject, full banner (400-800ms)
    camera: 1.15,   // cinematic pan/zoom (800-2000ms)
  };

  /**
   * iart.ai Stagger Rule: 40–80ms per item, capped so total group reveal stays <= ~700ms.
   */
  function staggerDelay(count, opts = {}) {
    const base = opts.base ?? 0.065;
    const maxTotal = opts.maxTotal ?? 0.70;
    if (count <= 1) return 0;
    return Math.min(base, maxTotal / (count - 1));
  }

  /**
   * Create a paused, seekable GSAP timeline bound to a mutable state object for deterministic Canvas/3D drawing.
   * Usage:
   *   const anim = GSAP_MOTION.createTimeline({ x: 0, scale: 0, alpha: 0 }, (tl, s) => {
   *     tl.to(s, { scale: 1, alpha: 1, duration: 0.5, ease: GSAP_MOTION.EASE.pop }, 0.2);
   *   });
   *   // inside explainer(ctx, W, H, t):
   *   const state = anim.at(t);
   */
  function createTimeline(initialState, buildFn, defaults = {}) {
    if (typeof window.gsap === "undefined") {
      throw new Error("GSAP_MOTION requires template/gsap.min.js");
    }
    const state = initialState;
    const tl = window.gsap.timeline({
      paused: true,
      defaults: { ease: EASE.enter, duration: DUR.ui, ...defaults },
    });
    if (typeof buildFn === "function") buildFn(tl, state);
    tl.progress(1).progress(0); // pre-warm all from/to tweens deterministically

    return {
      tl,
      state,
      at(t) {
        const clamped = Math.max(0, Math.min(tl.duration() || 0.0001, t));
        tl.time(clamped, true);
        return state;
      },
      loop(t, period) {
        const d = period || tl.duration() || 1;
        const lt = ((t % d) + d) % d;
        tl.time(lt, true);
        return state;
      },
    };
  }

  /**
   * iart.ai Anticipation + Overshoot Pop choreography:
   * 80ms counter-dip (scale 0.88) -> back.out pop -> clean settle.
   */
  function anticipationPop(tl, target, at = 0, opts = {}) {
    const endScale = opts.scale ?? 1;
    const dip = opts.dip ?? 0.86;
    const dur = opts.duration ?? DUR.hero;
    tl.fromTo(
      target,
      { scale: 0, alpha: 0 },
      { scale: endScale * dip, alpha: 1, duration: 0.11, ease: "power2.out" },
      at
    ).to(
      target,
      { scale: endScale, duration: dur, ease: EASE.pop },
      ">"
    );
    return tl;
  }

  /**
   * iart.ai Curved Arc Move: translates (x, y) along a natural parabolic arc (never stiff straight lines).
   */
  function arcMove(tl, target, toX, toY, opts = {}) {
    const arcY = opts.arcY ?? -65;
    const dur = opts.duration ?? DUR.hero;
    const at = opts.at ?? ">";
    const ease = opts.ease || EASE.move;
    const proxy = { u: 0 };
    let sx = target.x || 0, sy = target.y || 0;
    tl.fromTo(
      proxy,
      { u: 0 },
      {
        u: 1,
        duration: dur,
        ease,
        onStart() { sx = target.x || 0; sy = target.y || 0; },
        onUpdate() {
          const u = proxy.u;
          target.x = sx + (toX - sx) * u;
          target.y = sy + (toY - sy) * u + Math.sin(u * Math.PI) * arcY;
        },
      },
      at
    );
    return tl;
  }

  /**
   * Deterministic Canvas2D kinetic scramble-text reveal (inspired by GSAP ScrambleTextPlugin).
   * Pure function of (text, progress 0..1, seed) — safe for frame-accurate MP4 rendering!
   */
  function scrambleText(text, progress, seed = 11, charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*") {
    const p = Math.max(0, Math.min(1, progress));
    if (p <= 0) return "";
    if (p >= 1) return text;
    const revealCount = Math.floor(text.length * p);
    let out = text.slice(0, revealCount);
    const tailLen = Math.min(text.length - revealCount, 4);
    for (let i = 0; i < tailLen; i++) {
      const ch = text[revealCount + i];
      if (ch === " ") {
        out += " ";
      } else {
        const h = Math.abs(Math.floor(Math.sin((revealCount + i + 1) * 127.1 + Math.floor(p * 36) * 311.7 + seed) * 43758.5453));
        out += charset[h % charset.length];
      }
    }
    return out;
  }

  return {
    ATTRIBUTION,
    EASE,
    DUR,
    registered,
    staggerDelay,
    createTimeline,
    anticipationPop,
    arcMove,
    scrambleText,
  };
})();

