// template/rocketbox.js — Offline Microsoft Rocketbox 3D Rigged Avatar & Mocap Engine
//
// Attribution & License:
//   Microsoft Rocketbox Avatar Library (https://github.com/microsoft/Microsoft-Rocketbox)
//   Copyright (c) 2020 Microsoft — Licensed under the MIT License (see assets/rocketbox/LICENSE.md).
//   Paper reference: Gonzalez-Franco et al., "The Rocketbox Library and the Utility of Freely
//   Available Rigged Avatars", Frontiers in Virtual Reality (2020), doi:10.3389/frvir.2020.561558.
//   Web-ready GLB conversions (meshopt + WebP, MIT) via codepawl/rocketbox-avatars-glb & rocketbox-motions-glb.
//
// Depends on: template/three.min.js, template/GLTFLoader.js, template/meshopt_decoder.js
// Exposes: window.ROCKETBOX

window.ROCKETBOX = (function () {
  const REPO_URL = "https://github.com/microsoft/Microsoft-Rocketbox";
  const LICENSE = "MIT License — Copyright (c) 2020 Microsoft";

  const STARTER_AVATARS = [
    "business-female-01",
    "business-male-01",
    "female-adult-01",
    "male-adult-01",
    "medical-male-01",
    "pilot-male-01",
  ];

  const STARTER_MOTIONS = [
    "f-idle-breathe-01",
    "f-gestic-talk-neutral-01",
    "f-gestic-talk-excited-01",
    "f-cell-phone-textmessage",
    "f-cheer-01",
  ];

  // Auto-resolve base URL relative to template/rocketbox.js so both root (gallery.html)
  // and episode folders (jobs/<ep>/<ep>.html) work seamlessly over http:// and file://.
  let baseDir = "assets/rocketbox";
  if (typeof document !== "undefined" && document.currentScript && document.currentScript.src) {
    baseDir = document.currentScript.src.replace(/\/template\/rocketbox\.js(\?.*)?$/i, "/assets/rocketbox");
  }

  let loader = null;
  const pendingPromises = [];
  const motionCache = new Map();
  const avatarTemplateCache = new Map();

  function track(p) {
    pendingPromises.push(p.catch(() => null));
    return p;
  }

  function getLoader() {
    if (loader) return loader;
    if (typeof window.THREE === "undefined" || typeof THREE.GLTFLoader !== "function") {
      throw new Error("ROCKETBOX requires template/three.min.js and template/GLTFLoader.js");
    }
    loader = new THREE.GLTFLoader();
    if (typeof window.MeshoptDecoder !== "undefined") {
      loader.setMeshoptDecoder(window.MeshoptDecoder);
    }
    return loader;
  }

  function resolveAvatarUrl(nameOrUrl) {
    if (/^(https?:|file:|\/|\.\.?\/)/.test(nameOrUrl) || nameOrUrl.endsWith(".glb")) {
      return nameOrUrl;
    }
    return `${baseDir}/avatars/${nameOrUrl}.glb`;
  }

  function resolveMotionUrl(nameOrUrl) {
    if (/^(https?:|file:|\/|\.\.?\/)/.test(nameOrUrl) || nameOrUrl.endsWith(".glb")) {
      return nameOrUrl;
    }
    return `${baseDir}/motions/${nameOrUrl}.glb`;
  }

  function waitMeshopt() {
    if (typeof window.MeshoptDecoder !== "undefined" && window.MeshoptDecoder.ready) {
      return window.MeshoptDecoder.ready;
    }
    return Promise.resolve();
  }

  /** Load a rigged Microsoft Rocketbox avatar GLB. Returns { scene, root, morphMeshes, height, url }. */
  function loadAvatar(nameOrUrl, opts = {}) {
    const url = resolveAvatarUrl(nameOrUrl);
    const p = waitMeshopt().then(() => new Promise((resolve, reject) => {
      getLoader().load(
        url,
        (gltf) => {
          const root = gltf.scene;
          const morphMeshes = [];
          root.traverse((o) => {
            if (o.isMesh || o.isSkinnedMesh) {
              o.castShadow = opts.castShadow ?? true;
              o.receiveShadow = opts.receiveShadow ?? true;
              o.frustumCulled = false;
              if (o.morphTargetDictionary && o.morphTargetInfluences) {
                morphMeshes.push(o);
              }
              if (o.material) {
                const mats = Array.isArray(o.material) ? o.material : [o.material];
                mats.forEach((m) => {
                  if (m.map && "encoding" in m.map && THREE.sRGBEncoding) {
                    m.map.encoding = THREE.sRGBEncoding;
                  }
                  if (opts.roughness != null && "roughness" in m) m.roughness = opts.roughness;
                  if (opts.metalness != null && "metalness" in m) m.metalness = opts.metalness;
                });
              }
            }
          });
          // Measure normalized standing height and plant soles at y = 0
          root.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          box.getSize(size);
          const height = size.y > 0.1 ? size.y : 1.72;
          if (opts.plantFeet !== false && isFinite(box.min.y)) {
            root.position.y -= box.min.y;
          }
          if (opts.targetHeight) {
            const s = opts.targetHeight / height;
            root.scale.setScalar(s);
          }
          resolve({ gltf, root, scene: root, morphMeshes, height, url, name: nameOrUrl });
        },
        undefined,
        reject
      );
    }));
    avatarTemplateCache.set(nameOrUrl, p);
    return track(p);
  }

  /** Load a shared Bip01 motion clip GLB. Optionally strips horizontal XZ root drift so avatar stays centered. */
  function loadMotion(nameOrUrl, opts = {}) {
    const lockRootXZ = opts.lockRootXZ !== false;
    const key = `${nameOrUrl}|${lockRootXZ ? 1 : 0}`;
    if (motionCache.has(key)) return motionCache.get(key);
    const url = resolveMotionUrl(nameOrUrl);
    const p = waitMeshopt().then(() => new Promise((resolve, reject) => {
      getLoader().load(
        url,
        (gltf) => {
          const raw = (gltf.animations && gltf.animations[0]) || null;
          if (!raw) return resolve(null);
          const clip = raw.clone();
          if (lockRootXZ) {
            clip.tracks = clip.tracks.map((tr) => {
              if (!/\.position$/i.test(tr.name)) return tr;
              if (!/(Bip01|Hips|Pelvis|Root)/i.test(tr.name)) return tr;
              const vals = new Float32Array(tr.values.length);
              const x0 = tr.values[0] || 0;
              const z0 = tr.values[2] || 0;
              for (let i = 0; i < tr.values.length; i += 3) {
                vals[i] = x0;
                vals[i + 1] = tr.values[i + 1];
                vals[i + 2] = z0;
              }
              return new THREE.VectorKeyframeTrack(tr.name, tr.times, vals);
            });
          }
          resolve(clip);
        },
        undefined,
        reject
      );
    }));
    motionCache.set(key, p);
    return track(p);
  }

  /** Apply deterministic facial blink + optional smile/talk morph targets if present on the avatar. */
  function applyFace(avatar, t = 0, opts = {}) {
    if (!avatar || !avatar.morphMeshes || !avatar.morphMeshes.length) return;
    const seed = opts.seed ?? 3;
    const per = 3.2 + (seed % 4) * 0.65;
    const ph = ((t + seed * 0.7) % per + per) % per;
    const blink = opts.blink ?? (ph < 0.08 ? 1.0 : ph < 0.14 ? 0.5 : 0.0);
    const smile = opts.smile ?? 0.25;
    const talk = opts.talk ? (0.15 + 0.35 * Math.abs(Math.sin(t * 11 + seed))) : 0;

    for (const m of avatar.morphMeshes) {
      const dict = m.morphTargetDictionary;
      const inf = m.morphTargetInfluences;
      for (const k of Object.keys(dict)) {
        const lk = k.toLowerCase();
        if (lk.includes("blink")) {
          inf[dict[k]] = blink;
        } else if (lk.includes("smile") || lk.includes("mouthsmile")) {
          inf[dict[k]] = smile;
        } else if (talk > 0 && (lk.includes("jawopen") || lk.includes("mouthopen") || lk.includes("viseme_aa"))) {
          inf[dict[k]] = talk;
        }
      }
    }
  }

  /**
   * Create a self-contained transparent 3D WebGL stage for compositing one or more
   * Microsoft Rocketbox rigged avatars cleanly onto any 2D Canvas explainer scene
   * (flat-vector, paper-cutout, whiteboard, watercolor, etc.) or gallery preview!
   */
  function createStage(opts = {}) {
    if (typeof window.THREE === "undefined") return null;
    const W = opts.width || 640;
    const H = opts.height || 640;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: opts.alpha !== false,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch (e) {
      return null;
    }
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    if ("outputEncoding" in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    if (opts.bg) {
      renderer.setClearColor(opts.bg, 1);
    } else {
      renderer.setClearColor(0x000000, 0);
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(opts.fov || 34, W / H, 0.1, 100);
    const camPos = opts.camPos || [0, 1.25, 3.25];
    const camLook = opts.camLook || [0, 0.98, 0];
    camera.position.set(...camPos);
    camera.lookAt(...camLook);

    // Warm studio 3-point lighting tailored for Rocketbox PBR materials
    const hemi = new THREE.HemisphereLight(0xf6f9ff, 0x5c524a, 1.05);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.25);
    keyLight.position.set(2.5, 4.2, 3.5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xbcd8ff, 0.55);
    rimLight.position.set(-2.8, 3.0, -2.5);
    scene.add(rimLight);

    const actors = [];

    /** Add a rigged Rocketbox avatar to the stage (returns a handle immediately; populates once loaded). */
    function addActor(avatarName, cfg = {}) {
      const holder = new THREE.Group();
      holder.position.set(...(cfg.pos || [0, 0, 0]));
      holder.rotation.y = cfg.rotY || 0;
      holder.scale.setScalar(cfg.scale || 1);
      scene.add(holder);

      const handle = {
        holder,
        avatar: null,
        mixer: null,
        action: null,
        clip: null,
        loaded: false,
        cfg,
        setMotion(motionName) {
          return loadMotion(motionName).then((clip) => {
            if (!clip || !handle.avatar) return;
            handle.clip = clip;
            handle.mixer = new THREE.AnimationMixer(handle.avatar.root);
            handle.action = handle.mixer.clipAction(clip);
            handle.action.play();
          });
        },
      };
      actors.push(handle);

      const loadP = Promise.all([
        loadAvatar(avatarName, cfg),
        cfg.motion ? loadMotion(cfg.motion) : Promise.resolve(null),
      ]).then(([av, clip]) => {
        if (!av) return handle;
        handle.avatar = av;
        holder.add(av.root);
        if (clip) {
          handle.clip = clip;
          handle.mixer = new THREE.AnimationMixer(av.root);
          handle.action = handle.mixer.clipAction(clip);
          handle.action.play();
        }
        handle.loaded = true;
        return handle;
      });
      handle.ready = track(loadP);
      return handle;
    }

    /** Deterministically seek all avatars & animations to time `t` (seconds) and render WebGL frame. */
    function render(t = 0, camOverride = null) {
      if (camOverride) {
        if (camOverride.pos) camera.position.set(...camOverride.pos);
        if (camOverride.look) camera.lookAt(...camOverride.look);
        if (camOverride.fov && camera.fov !== camOverride.fov) {
          camera.fov = camOverride.fov;
          camera.updateProjectionMatrix();
        }
      }
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        if (!a.loaded) continue;
        if (a.mixer && a.clip && a.clip.duration > 0.01) {
          const speed = a.cfg.speed ?? 1.0;
          const offset = a.cfg.timeOffset ?? 0;
          const lt = (((t * speed + offset) % a.clip.duration) + a.clip.duration) % a.clip.duration;
          a.mixer.setTime(lt);
        } else if (a.avatar) {
          // Gentle procedural breathing fallback if no motion clip attached
          a.avatar.root.rotation.y = Math.sin(t * 0.9 + i) * 0.06;
        }
        applyFace(a.avatar, t, {
          seed: a.cfg.seed ?? (i + 3),
          smile: a.cfg.smile ?? 0.28,
          talk: !!a.cfg.talk,
        });
      }
      renderer.render(scene, camera);
      return true;
    }

    function drawTo(ctx, x = 0, y = 0, w = W, h = H) {
      ctx.drawImage(renderer.domElement, x, y, w, h);
    }

    return {
      scene, camera, renderer, actors,
      addActor, render, drawTo,
      domElement: renderer.domElement,
      width: W, height: H,
    };
  }

  /** Wait until all queued Rocketbox avatars and motion clips have finished loading. */
  function ready() {
    return Promise.all(pendingPromises.slice()).then(() => true);
  }

  return {
    REPO_URL,
    LICENSE,
    STARTER_AVATARS,
    STARTER_MOTIONS,
    get baseDir() { return baseDir; },
    set baseDir(v) { baseDir = v; },
    loadAvatar,
    loadMotion,
    applyFace,
    createStage,
    ready,
  };
})();

