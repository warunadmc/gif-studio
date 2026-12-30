// template/assets.js — Offline curated SVG-path character & scene illustration pack
// Synchronous Path2D + optional Rough.js rendering (zero async image load or CORS issues)
// Exposes: window.ASSETS

window.ASSETS = (function () {
  // Each asset is defined in a 200x200 viewBox centered at (0, 0) using SVG path layers
  // Roles: 'ink', 'primary', 'accent', 'skin', 'bg', 'white'
  const DEFS = {
    deskWorker: [
      { role: "bg", d: "M-82,36 L82,36 L82,48 L-82,48 Z" }, // Desk top
      { role: "ink", d: "M-70,48 L-70,84 M70,48 L70,84", stroke: true, lw: 5 }, // Desk legs
      { role: "primary", d: "M-32,36 C-32,4 -16,-6 0,-6 C16,-6 32,4 32,36 Z" }, // Torso
      { role: "skin", d: "M0,-44 A18,18 0 1,0 0,-8 A18,18 0 1,0 0,-44 Z" }, // Head
      { role: "ink", d: "M-18,-30 C-18,-48 18,-48 18,-30 C12,-38 -12,-38 -18,-30 Z" }, // Hair
      { role: "accent", d: "M-6,12 L42,12 L52,36 L-12,36 Z" }, // Laptop screen + base
      { role: "white", d: "M2,16 L36,16 L41,30 L-1,30 Z" }, // Laptop glow
      { role: "accent", d: "M-64,20 L-48,20 L-48,36 L-64,36 Z" }, // Coffee mug
    ],
    presenter: [
      { role: "primary", d: "M-24,-10 L24,-10 L30,44 L-30,44 Z" }, // Jacket/torso
      { role: "ink", d: "M-16,44 L-18,86 M16,44 L18,86", stroke: true, lw: 9 }, // Legs
      { role: "skin", d: "M0,-54 A19,19 0 1,0 0,-16 A19,19 0 1,0 0,-54 Z" }, // Head
      { role: "ink", d: "M-19,-38 C-20,-58 20,-58 19,-38 C10,-46 -10,-46 -19,-38 Z" }, // Hair
      { role: "skin", d: "M24,-4 L66,-28", stroke: true, lw: 8 }, // Gesturing arm
      { role: "skin", d: "M-24,-4 L-44,24", stroke: true, lw: 8 }, // Relaxed arm
      { role: "accent", d: "M68,-34 A7,7 0 1,0 68,-20 A7,7 0 1,0 68,-34 Z" }, // Pointer highlight
    ],
    confusedUser: [
      { role: "primary", d: "M-26,-6 C-26,-16 26,-16 26,-6 L30,48 L-30,48 Z" }, // Shirt
      { role: "skin", d: "M0,-52 A19,19 0 1,0 0,-14 A19,19 0 1,0 0,-52 Z" }, // Head
      { role: "ink", d: "M-18,-36 C-16,-56 18,-56 18,-36 Z" }, // Hair
      { role: "skin", d: "M-24,4 L-44,22 L-30,30", stroke: true, lw: 8 }, // Holding phone arm
      { role: "ink", d: "M-44,12 L-24,12 L-24,42 L-44,42 Z" }, // Phone
      { role: "white", d: "M-41,16 L-27,16 L-27,36 L-41,36 Z" }, // Phone screen
      { role: "accent", d: "M34,-64 C34,-76 52,-76 52,-64 C52,-56 43,-54 43,-46 M43,-38 L43,-35", stroke: true, lw: 6 }, // Question mark
    ],
    engineer: [
      { role: "primary", d: "M-28,-8 L28,-8 L34,48 L-34,48 Z" }, // Hoodie/shirt
      { role: "skin", d: "M0,-52 A19,19 0 1,0 0,-14 A19,19 0 1,0 0,-52 Z" }, // Head
      { role: "ink", d: "M-22,-36 C-22,-58 22,-58 22,-36", stroke: true, lw: 5 }, // Headset band
      { role: "accent", d: "M-24,-40 L-18,-40 L-18,-26 L-24,-26 Z M18,-40 L24,-40 L24,-26 L18,-26 Z" }, // Earcups
      { role: "ink", d: "M-14,-34 L-2,-34 L-2,-26 L-14,-26 Z M2,-34 L14,-34 L14,-26 L2,-26 Z", stroke: true, lw: 2.5 }, // Glasses
      { role: "bg", d: "M42,-30 L82,-30 L82,52 L42,52 Z" }, // Server rack
      { role: "accent", d: "M50,-18 L74,-18 M50,-2 L74,-2 M50,14 L74,14", stroke: true, lw: 4 }, // Server LEDs
    ],
    crowd: [
      { role: "bg", d: "M-60,-18 L0,-54 L60,-18", stroke: true, lw: 3 }, // Network lines
      { role: "primary", d: "M-78,44 C-78,16 -42,16 -42,44 Z" }, // Left person body
      { role: "skin", d: "M-60,-4 A14,14 0 1,0 -60,24 A14,14 0 1,0 -60,-4 Z" }, // Left head
      { role: "accent", d: "M42,44 C42,16 78,16 78,44 Z" }, // Right person body
      { role: "skin", d: "M60,-4 A14,14 0 1,0 60,24 A14,14 0 1,0 60,-4 Z" }, // Right head
      { role: "primary", d: "M-24,52 C-24,18 24,18 24,52 Z" }, // Center person body
      { role: "skin", d: "M0,-44 A17,17 0 1,0 0,-10 A17,17 0 1,0 0,-44 Z" }, // Center head
    ],
    lightbulbIdea: [
      { role: "accent", d: "M0,-78 A24,24 0 1,0 0,-30 C10,-30 12,-20 12,-14 L-12,-14 C-12,-20 -10,-30 0,-30 Z" }, // Bulb
      { role: "ink", d: "M-10,-8 L10,-8 M-8,-2 L8,-2", stroke: true, lw: 4 }, // Bulb base
      { role: "accent", d: "M0,-92 L0,-84 M-34,-68 L-26,-62 M34,-68 L26,-62 M-40,-42 L-30,-42 M40,-42 L30,-42", stroke: true, lw: 4 }, // Rays
      { role: "primary", d: "M-26,64 C-26,28 26,28 26,64 Z" }, // Person shoulders
      { role: "skin", d: "M0,2 A16,16 0 1,0 0,34 A16,16 0 1,0 0,2 Z" }, // Person head
    ],
    rocketLaunch: [
      { role: "accent", d: "M-16,32 L0,74 L16,32 Z" }, // Exhaust flame
      { role: "primary", d: "M-22,28 L-40,46 L-20,42 Z M22,28 L40,46 L20,42 Z" }, // Fins
      { role: "white", d: "M0,-74 C22,-46 24,4 20,34 L-20,34 C-24,4 -22,-46 0,-74 Z" }, // Body
      { role: "ink", d: "M0,-74 C22,-46 24,4 20,34 L-20,34 C-24,4 -22,-46 0,-74 Z", stroke: true, lw: 4 }, // Body outline
      { role: "primary", d: "M0,-32 A12,12 0 1,0 0,-8 A12,12 0 1,0 0,-32 Z" }, // Window
    ],
    shieldGuard: [
      { role: "primary", d: "M0,-74 L60,-48 L60,4 C60,42 32,68 0,80 C-32,68 -60,42 -60,4 L-60,-48 Z" }, // Shield
      { role: "white", d: "M-24,2 L-6,22 L28,-16", stroke: true, lw: 10 }, // Checkmark
    ],
    car: [
      { role: "primary", d: "M-78,10 L-64,-24 C-60,-34 -50,-38 -36,-38 L24,-38 C40,-38 50,-32 58,-18 L78,-4 L82,26 L-82,26 Z" },
      { role: "sky", d: "M-52,-12 L-42,-30 L-6,-30 L-6,-12 Z M4,-30 L32,-30 L48,-12 L4,-12 Z" },
      { role: "ink", d: "M-48,28 A16,16 0 1,0 -48,60 A16,16 0 1,0 -48,28 Z M46,28 A16,16 0 1,0 46,60 A16,16 0 1,0 46,28 Z" },
      { role: "white", d: "M-48,37 A7,7 0 1,0 -48,51 A7,7 0 1,0 -48,37 Z M46,37 A7,7 0 1,0 46,51 A7,7 0 1,0 46,37 Z" },
      { role: "accent", d: "M72,2 L82,2 L82,14 L72,14 Z" },
    ],
    deliveryTruck: [
      { role: "primary", d: "M-82,-42 L18,-42 L18,30 L-82,30 Z" },
      { role: "accent", d: "M18,-18 L58,-18 L78,4 L78,30 L18,30 Z" },
      { role: "sky", d: "M28,-10 L54,-10 L66,4 L28,4 Z" },
      { role: "ink", d: "M-50,24 A16,16 0 1,0 -50,56 A16,16 0 1,0 -50,24 Z M48,24 A16,16 0 1,0 48,56 A16,16 0 1,0 48,24 Z" },
      { role: "white", d: "M-50,33 A7,7 0 1,0 -50,47 A7,7 0 1,0 -50,33 Z M48,33 A7,7 0 1,0 48,47 A7,7 0 1,0 48,33 Z" },
    ],
    airplane: [
      { role: "primary", d: "M-84,4 C-84,-8 -54,-16 0,-16 C56,-16 86,-6 86,4 C86,14 54,20 0,20 C-54,20 -84,14 -84,4 Z" },
      { role: "accent", d: "M-12,-10 L-36,-62 L-8,-62 L24,-10 Z M-12,14 L-34,58 L-8,58 L22,14 Z" },
      { role: "accent", d: "M-62,-8 L-84,-38 L-66,-38 L-44,-8 Z" },
      { role: "sky", d: "M52,-6 L70,-2 L52,2 Z" },
    ],
    train: [
      { role: "primary", d: "M-84,-24 L60,-24 C78,-24 88,-6 88,18 L88,36 L-84,36 Z" },
      { role: "accent", d: "M-84,18 L88,18 L88,28 L-84,28 Z" },
      { role: "sky", d: "M-68,-12 L-40,-12 L-40,8 L-68,8 Z M-26,-12 L4,-12 L4,8 L-26,8 Z M18,-12 L52,-12 L68,8 L18,8 Z" },
      { role: "ink", d: "M-58,34 A12,12 0 1,0 -58,58 A12,12 0 1,0 -58,34 Z M-14,34 A12,12 0 1,0 -14,58 A12,12 0 1,0 -14,34 Z M48,34 A12,12 0 1,0 48,58 A12,12 0 1,0 48,34 Z" },
    ],
    ship: [
      { role: "sky", d: "M-88,48 Q-44,36 0,48 T88,48 L88,68 L-88,68 Z" },
      { role: "primary", d: "M-78,16 L78,16 L62,50 L-62,50 Z" },
      { role: "white", d: "M-44,-14 L38,-14 L46,16 L-44,16 Z" },
      { role: "accent", d: "M-26,-42 L-8,-42 L-8,-14 L-26,-14 Z M4,-36 L20,-36 L20,-14 L4,-14 Z" },
    ],
    house: [
      { role: "white", d: "M-56,-8 L56,-8 L56,64 L-56,64 Z" },
      { role: "accent", d: "M-72,-4 L0,-68 L72,-4 Z" },
      { role: "primary", d: "M-16,18 L16,18 L16,64 L-16,64 Z" },
      { role: "sky", d: "M-44,8 L-24,8 L-24,30 L-44,30 Z M24,8 L44,8 L44,30 L24,30 Z" },
      { role: "green", d: "M-84,64 L84,64 L84,74 L-84,74 Z" },
    ],
    citySkyline: [
      { role: "bg", d: "M-84,-22 L-44,-22 L-44,68 L-84,68 Z M42,-34 L84,-34 L84,68 L42,68 Z" },
      { role: "primary", d: "M-48,-66 L6,-66 L6,68 L-48,68 Z M2,-44 L48,-44 L48,68 L2,68 Z" },
      { role: "sky", d: "M-36,-50 L-22,-50 L-22,-36 L-36,-36 Z M-14,-50 L0,-50 L0,-36 L-14,-36 Z M-36,-24 L-22,-24 L-22,-10 L-36,-10 Z M-14,-24 L0,-24 L0,-10 L-14,-10 Z M14,-28 L34,-28 L34,-12 L14,-12 Z M14,0 L34,0 L34,16 L14,16 Z" },
    ],
    factory: [
      { role: "bg", d: "M-66,-68 L-48,-68 L-44,-14 L-68,-14 Z M-32,-56 L-14,-56 L-10,-14 L-34,-14 Z" },
      { role: "primary", d: "M-78,-14 L-26,-34 L-26,-14 L26,-34 L26,-14 L78,-34 L78,64 L-78,64 Z" },
      { role: "accent", d: "M-58,18 L-34,18 L-34,40 L-58,40 Z M-12,18 L12,18 L12,40 L-12,40 Z M34,18 L58,18 L58,40 L34,40 Z" },
    ],
    school: [
      { role: "white", d: "M-76,-12 L76,-12 L76,64 L-76,64 Z" },
      { role: "accent", d: "M-84,-12 L0,-56 L84,-12 Z" },
      { role: "primary", d: "M-18,18 L18,18 L18,64 L-18,64 Z" },
      { role: "sky", d: "M-60,8 L-34,8 L-34,34 L-60,34 Z M34,8 L60,8 L60,34 L34,34 Z" },
      { role: "ink", d: "M0,-44 A10,10 0 1,0 0,-24 A10,10 0 1,0 0,-44 Z" },
    ],
    hillsLandscape: [
      { role: "sky", d: "M-92,-76 L92,-76 L92,28 L-92,28 Z" },
      { role: "accent", d: "M48,-56 A18,18 0 1,0 48,-20 A18,18 0 1,0 48,-56 Z" },
      { role: "green", d: "M-92,36 Q-36,-18 24,30 T92,20 L92,72 L-92,72 Z" },
      { role: "primary", d: "M-92,48 Q-10,12 92,50 L92,72 L-92,72 Z" },
    ],
    pineTree: [
      { role: "ink", d: "M-8,26 L8,26 L8,74 L-8,74 Z" },
      { role: "green", d: "M0,-76 L-44,-14 L44,-14 Z M0,-44 L-54,14 L54,14 Z M0,-12 L-64,42 L64,42 Z" },
    ],
    deciduousTree: [
      { role: "ink", d: "M-10,14 L10,14 L10,74 L-10,74 Z" },
      { role: "green", d: "M0,-68 A44,44 0 1,0 0,20 A44,44 0 1,0 0,-68 Z M-34,-34 A32,32 0 1,0 -34,30 A32,32 0 1,0 -34,-34 Z M34,-34 A32,32 0 1,0 34,30 A32,32 0 1,0 34,-34 Z" },
    ],
    sunCloud: [
      { role: "accent", d: "M-26,-52 A26,26 0 1,0 -26,0 A26,26 0 1,0 -26,-52 Z" },
      { role: "white", d: "M-42,36 L44,36 A22,22 0 0,0 44,-8 A30,30 0 0,0 -14,-12 A24,24 0 0,0 -42,36 Z" },
      { role: "ink", d: "M-42,36 L44,36 A22,22 0 0,0 44,-8 A30,30 0 0,0 -14,-12 A24,24 0 0,0 -42,36 Z", stroke: true, lw: 3 },
    ],
    windTurbine: [
      { role: "bg", d: "M-6,-18 L6,-18 L10,74 L-10,74 Z" },
      { role: "primary", d: "M0,-24 L-8,-82 L8,-82 Z M0,-24 L54,8 L46,20 Z M0,-24 L-54,8 L-46,20 Z" },
      { role: "accent", d: "M0,-32 A8,8 0 1,0 0,-16 A8,8 0 1,0 0,-32 Z" },
    ],
  };

  function resolvePalette(opts = {}) {
    return {
      ink: opts.ink || "#22252d",
      primary: opts.primary || "#2f6db3",
      accent: opts.accent || "#ee6b2d",
      skin: opts.skin || "#f4c7a1",
      bg: opts.bg || "#d8cfb8",
      white: opts.white || "#fdfaf3",
      green: opts.green || "#2e9a57",
      sky: opts.sky || "#8ecae6",
    };
  }

  function draw(ctx, name, x, y, size = 180, opts = {}) {
    const layers = DEFS[name];
    if (!layers) return false;
    const pal = resolvePalette(opts);
    const scale = size / 200;
    const bob = opts.t != null ? Math.sin(opts.t * (opts.bobSpeed || 2.2)) * (opts.bobAmp || 4) : 0;

    ctx.save();
    ctx.translate(x, y + bob);
    if (opts.rot) ctx.rotate(opts.rot);
    ctx.scale(scale, scale);

    if (opts.sketch && typeof window.rough !== "undefined") {
      const rc = rough.canvas(ctx.canvas);
      for (const layer of layers) {
        const col = pal[layer.role] || pal.primary;
        if (layer.stroke) {
          rc.path(layer.d, {
            stroke: col,
            strokeWidth: layer.lw || 4,
            roughness: opts.roughness ?? 1.2,
          });
        } else {
          rc.path(layer.d, {
            fill: col,
            fillStyle: opts.fillStyle || "hachure",
            stroke: pal.ink,
            strokeWidth: 2,
            roughness: opts.roughness ?? 1.2,
          });
        }
      }
    } else {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const layer of layers) {
        const col = pal[layer.role] || pal.primary;
        const p2d = new Path2D(layer.d);
        if (layer.stroke) {
          ctx.strokeStyle = col;
          ctx.lineWidth = layer.lw || 5;
          ctx.stroke(p2d);
        } else {
          ctx.fillStyle = col;
          ctx.fill(p2d);
        }
      }
    }

    ctx.restore();
    return true;
  }

  function list() {
    return Object.keys(DEFS);
  }

  return { draw, list };
})();

