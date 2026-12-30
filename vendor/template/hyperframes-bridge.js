// template/hyperframes-bridge.js — Offline bidirectional bridge between our explainer workflow (window.seek)
// and HeyGen HyperFrames compositions (data-composition-id, data-start, data-duration, window.__timelines, GSAP).
//
// 1. Offline HyperFrames Playback in render.js / preview.html / send-render.sh:
//    Calling HF_BRIDGE.bindComposition("my-id", totalDuration) (or letting it auto-bind on DOMContentLoaded)
//    defines window.DURATION and window.seek(t), stepping GSAP timelines in window.__timelines[id],
//    toggling .clip[data-start][data-duration], and seeking <video data-start> clips deterministically.
// 2. Running existing Canvas/3D episodes inside HyperFrames CLI (`./render-hf.sh` / `npx hyperframes`):
//    Calling HF_BRIDGE.exposeToHyperFrames("ep-id", duration) attaches a paused timeline-compatible driver
//    on window.__timelines[id] that calls window.seek(t) deterministically.

window.HF_BRIDGE = (function () {
  function parseTimeExpr(raw, anchors) {
    if (raw == null || raw === "") return 0;
    const s = String(raw).trim();
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    const m = /^([a-zA-Z_][\w-]*)\s*([+-])\s*(\d+(\.\d+)?)$/.exec(s);
    if (m && anchors[m[1]] != null) {
      const base = anchors[m[1]];
      const delta = Number(m[3]);
      return m[2] === "+" ? base + delta : base - delta;
    }
    return anchors[s] != null ? anchors[s] : 0;
  }

  function applyResponsiveRoot(root) {
    const params = new URLSearchParams(window.location.search);
    const isMobile = params.get("output") === "mobile";
    const w = isMobile ? 1080 : Number(root.getAttribute("data-width")) || 1920;
    const h = isMobile ? 1920 : Number(root.getAttribute("data-height")) || 1080;
    root.setAttribute("data-width", String(w));
    root.setAttribute("data-height", String(h));
    root.style.width = `${w}px`;
    root.style.height = `${h}px`;
    root.classList.toggle("hf-mobile", isMobile);
    root.classList.toggle("hf-wide", !isMobile);
    return { w, h, isMobile };
  }

  function bindComposition(compId, durationOverride) {
    const root =
      (compId && document.querySelector(`[data-composition-id="${compId}"]`)) ||
      document.querySelector("[data-composition-id]");
    if (!root) return false;

    applyResponsiveRoot(root);
    const id = compId || root.getAttribute("data-composition-id") || "main";
    const clips = Array.from(root.querySelectorAll(".clip, [data-start]")).filter((el) => el !== root);
    const anchors = {};

    const parsed = clips.map((el) => {
      const name = el.getAttribute("data-label") || el.id || "";
      const start = parseTimeExpr(el.getAttribute("data-start"), anchors);
      const dur = Number(el.getAttribute("data-duration")) || 0;
      if (name) anchors[name] = start;
      return {
        el,
        start,
        end: dur > 0 ? start + dur : Infinity,
        isVideo: el.tagName === "VIDEO",
      };
    });

    const attrDur = Number(root.getAttribute("data-duration")) || 0;
    const maxEnd = parsed.reduce((mx, c) => (isFinite(c.end) ? Math.max(mx, c.end) : mx), 0);
    const totalDur = durationOverride || attrDur || maxEnd || 10;

    window.DURATION = totalDur;
    window.seek = function (t) {
      const time = Math.max(0, Math.min(totalDur, Number(t) || 0));
      for (const c of parsed) {
        const active = time >= c.start && time < c.end;
        c.el.style.visibility = active ? "visible" : "hidden";
        c.el.setAttribute("data-active", active ? "true" : "false");
        if (c.isVideo && active) {
          const vt = Math.max(0, time - c.start);
          if (Math.abs((c.el.currentTime || 0) - vt) > 0.015) {
            try { c.el.currentTime = vt; } catch (e) {}
          }
        }
      }
      const tls = window.__timelines || {};
      const tl = tls[id] || tls.main;
      if (tl && typeof tl.time === "function") {
        tl.time(time, false);
      } else if (tl && typeof tl.seek === "function") {
        tl.seek(time);
      }
      if (typeof window.onHyperFramesSeek === "function") {
        window.onHyperFramesSeek(time, totalDur);
      }
    };

    window.seek(0);
    return true;
  }

  function exposeToHyperFrames(compId, duration) {
    const id = compId || "main";
    const dur = duration || window.DURATION || 10;
    let cur = 0;

    const shim = {
      _dur: dur,
      duration: () => dur,
      totalDuration: () => dur,
      time(v) {
        if (arguments.length === 0) return cur;
        cur = Number(v) || 0;
        if (typeof window.seek === "function") window.seek(cur);
        return shim;
      },
      seek(v) {
        return shim.time(v);
      },
      progress(p) {
        if (arguments.length === 0) return dur > 0 ? cur / dur : 0;
        return shim.time((Number(p) || 0) * dur);
      },
      pause() { return shim; },
      paused() { return true; },
    };

    window.__timelines = window.__timelines || {};
    window.__timelines[id] = shim;

    const root = document.querySelector("[data-composition-id]") || document.body;
    if (root && !root.getAttribute("data-composition-id")) {
      root.setAttribute("data-composition-id", id);
      root.setAttribute("data-start", "0");
      root.setAttribute("data-duration", String(dur));
    }
    return shim;
  }

  // Auto-bind declarative HyperFrames pages if window.seek was not manually registered
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      if (typeof window.seek !== "function" && document.querySelector("[data-composition-id]")) {
        bindComposition();
      }
    });
  }

  return { bindComposition, exposeToHyperFrames, applyResponsiveRoot };
})();
