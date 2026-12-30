// template/three-layer.js — Deterministic offscreen Three.js 3D layer composited onto 2D canvas
// Depends on: template/three.min.js (window.THREE)
// Exposes: window.THREELAYER

window.THREELAYER = (function () {
  let renderer = null;
  let initFailed = false;
  let lastW = 0;
  let lastH = 0;

  const cache = {};

  function getRenderer(w, h) {
    if (initFailed || typeof window.THREE === "undefined") return null;
    if (!renderer) {
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(1);
        renderer.setClearColor(0x000000, 0);
      } catch (e) {
        initFailed = true;
        return null;
      }
    }
    const iw = Math.max(64, Math.round(w));
    const ih = Math.max(64, Math.round(h));
    if (iw !== lastW || ih !== lastH) {
      renderer.setSize(iw, ih, false);
      lastW = iw;
      lastH = ih;
    }
    return renderer;
  }

  function isAvailable() {
    return !!getRenderer(128, 128);
  }

  function makeBaseScene(aspect) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, aspect || 1, 0.1, 100);
    camera.position.set(0, 0.3, 4.4);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfff6e8, 0.95);
    key.position.set(3.5, 4.5, 5.0);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x88c0ff, 0.45);
    rim.position.set(-4.0, -2.0, 2.5);
    scene.add(rim);

    return { scene, camera };
  }

  function renderToCanvas(ctx, x, y, w, h, key, buildFn, updateFn) {
    const r = getRenderer(w, h);
    if (!r) return false;

    let entry = cache[key];
    if (!entry) {
      const base = makeBaseScene(w / h);
      const state = buildFn(base.scene, base.camera);
      entry = { scene: base.scene, camera: base.camera, state };
      cache[key] = entry;
    } else if (Math.abs(entry.camera.aspect - w / h) > 0.01) {
      entry.camera.aspect = w / h;
      entry.camera.updateProjectionMatrix();
    }

    if (updateFn) updateFn(entry.state, entry.camera, entry.scene);
    r.render(entry.scene, entry.camera);

    ctx.save();
    ctx.drawImage(r.domElement, x - w / 2, y - h / 2, w, h);
    ctx.restore();
    return true;
  }

  function drawCube(ctx, x, y, size, t, opts = {}) {
    const color = opts.color || "#ee6b2d";
    const wireColor = opts.wireColor || "#f5f0e4";
    const speed = opts.speed ?? 0.9;
    const key = `cube_${color}_${wireColor}`;

    return renderToCanvas(
      ctx,
      x,
      y,
      size,
      size,
      key,
      (scene) => {
        const group = new THREE.Group();
        const geo = new THREE.BoxGeometry(1.45, 1.45, 1.45);
        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.42,
          metalness: 0.08,
        });
        const mesh = new THREE.Mesh(geo, mat);
        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({ color: wireColor, transparent: true, opacity: 0.65 })
        );
        group.add(mesh);
        group.add(wire);
        scene.add(group);
        return { group };
      },
      (state) => {
        state.group.rotation.y = (opts.rotY || 0) + t * speed;
        state.group.rotation.x = (opts.rotX || 0.45) + Math.sin(t * 0.7) * 0.22;
      }
    );
  }

  function drawByteCluster(ctx, x, y, size, t, opts = {}) {
    const colorA = opts.colorA || "#2f6db3";
    const colorB = opts.colorB || "#ee6b2d";
    const assemble = opts.assemble ?? 1;
    const key = `cluster_${colorA}_${colorB}`;

    return renderToCanvas(
      ctx,
      x,
      y,
      size,
      size,
      key,
      (scene) => {
        const group = new THREE.Group();
        const geo = new THREE.BoxGeometry(0.54, 0.54, 0.54);
        const matA = new THREE.MeshStandardMaterial({ color: colorA, roughness: 0.4, metalness: 0.1 });
        const matB = new THREE.MeshStandardMaterial({ color: colorB, roughness: 0.4, metalness: 0.1 });
        const cubes = [];
        for (let i = 0; i < 8; i++) {
          const ix = (i & 1) ? 1 : -1;
          const iy = (i & 2) ? 1 : -1;
          const iz = (i & 4) ? 1 : -1;
          const mesh = new THREE.Mesh(geo, (i % 3 === 0 || i === 1) ? matB : matA);
          mesh.userData.base = new THREE.Vector3(ix * 0.42, iy * 0.42, iz * 0.42);
          group.add(mesh);
          cubes.push(mesh);
        }
        scene.add(group);
        return { group, cubes };
      },
      (state) => {
        const spread = 1 + (1 - Math.max(0, Math.min(1, assemble))) * 1.8;
        state.cubes.forEach((c, idx) => {
          const b = c.userData.base;
          c.position.set(b.x * spread, b.y * spread, b.z * spread);
          c.rotation.x = (1 - assemble) * (idx + 1) * 0.6;
          c.rotation.y = (1 - assemble) * (idx + 2) * 0.5;
        });
        state.group.rotation.y = t * 0.75;
        state.group.rotation.x = 0.42 + Math.sin(t * 0.6) * 0.18;
      }
    );
  }

  function drawGlobe(ctx, x, y, size, t, opts = {}) {
    const color = opts.color || "#2f6db3";
    const ringColor = opts.ringColor || "#f4b630";
    const key = `globe_${color}_${ringColor}`;

    return renderToCanvas(
      ctx,
      x,
      y,
      size,
      size,
      key,
      (scene) => {
        const group = new THREE.Group();
        const sphere = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.05, 1),
          new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.12, flatShading: true })
        );
        const wire = new THREE.LineSegments(
          new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.08, 1)),
          new THREE.LineBasicMaterial({ color: "#f5f0e4", transparent: true, opacity: 0.55 })
        );
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.48, 0.055, 10, 48),
          new THREE.MeshStandardMaterial({ color: ringColor, roughness: 0.35, metalness: 0.2 })
        );
        ring.rotation.x = Math.PI * 0.38;
        ring.rotation.y = 0.3;
        group.add(sphere, wire, ring);
        scene.add(group);
        return { group, sphere, wire, ring };
      },
      (state) => {
        state.sphere.rotation.y = t * 0.65;
        state.wire.rotation.y = t * 0.65;
        state.ring.rotation.z = t * 0.9;
      }
    );
  }

  function drawTorusKnot(ctx, x, y, size, t, opts = {}) {
    const color = opts.color || "#ee6b2d";
    const key = `knot_${color}`;

    return renderToCanvas(
      ctx,
      x,
      y,
      size,
      size,
      key,
      (scene) => {
        const mesh = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.75, 0.24, 64, 12),
          new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.22 })
        );
        scene.add(mesh);
        return { mesh };
      },
      (state) => {
        state.mesh.rotation.y = t * 0.8;
        state.mesh.rotation.x = t * 0.45;
      }
    );
  }

  return {
    isAvailable,
    renderToCanvas,
    drawCube,
    drawByteCluster,
    drawGlobe,
    drawTorusKnot,
  };
})();

