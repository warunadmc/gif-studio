// styles/cartoon-3d.js — Inked, Painted 3D World + 2D Bean-Head Cartoon Card Engine (Style #21)
// Distilled from cartoon-short-kit/engine/main.js (MIT) for classic global browser usage with window.seek(t)
// Depends on: template/three.min.js, template/paint-textures.js, template/toon.js, template/motion.js
// Exposes: window.CARTOON3D

window.CARTOON3D = (function () {
  const rx = (a) => (a * Math.PI) / 180;

  const LIGHTS = {
    day: {
      sky: "#c8e6ff", ground: "#6f8a52", hemi: 0.68,
      sun: "#fff7e2", sunI: 1.12, az: 38, el: 44,
      skyTop: "#3a84cc", skyMid: "#7cb4e4", skyHor: "#bfe0f7", sunDisc: "#fff7d6", sunSize: 0.0022,
      fog: "#bfe0f7", fogNear: 45, fogFar: 320,
      sat: 1.14, gain: "#ffffff", lift: "#000000", vig: 0.20,
      waterDeep: "#25678a", waterShal: "#5cb1c9", glint: "#f2fbff",
      shadowExt: 28,
    },
    golden: {
      sky: "#ffd29d", ground: "#6b4d38", hemi: 0.62,
      sun: "#ffb86c", sunI: 1.24, az: 24, el: 18,
      skyTop: "#3d5e91", skyMid: "#a68b86", skyHor: "#f7a462", sunDisc: "#ffe29a", sunSize: 0.0042,
      fog: "#f2a96b", fogNear: 35, fogFar: 280,
      sat: 1.18, gain: "#fff6eb", lift: "#0a0402", vig: 0.26,
      waterDeep: "#2a4365", waterShal: "#7a6875", glint: "#ffe6a8",
      shadowExt: 32,
    },
    night: {
      sky: "#3b5998", ground: "#182235", hemi: 0.62,
      sun: "#9ec5ff", sunI: 0.95, az: -45, el: 34,
      skyTop: "#0a132c", skyMid: "#13264d", skyHor: "#1e3a6b", sunDisc: "#dceeff", sunSize: 0.0028,
      fog: "#1a335e", fogNear: 30, fogFar: 260,
      sat: 1.10, gain: "#eaf2ff", lift: "#030612", vig: 0.30,
      waterDeep: "#0c1f3f", waterShal: "#1f4775", glint: "#b8dcff",
      shadowExt: 28,
    },
    drama: {
      sky: "#e8927c", ground: "#2c1e28", hemi: 0.62,
      sun: "#ff7e5f", sunI: 1.28, az: -25, el: 22,
      skyTop: "#1c1836", skyMid: "#6f3348", skyHor: "#c9534b", sunDisc: "#ffd2a6", sunSize: 0.0038,
      fog: "#8c3d46", fogNear: 28, fogFar: 240,
      sat: 1.22, gain: "#fff0ea", lift: "#0c0306", vig: 0.34,
      waterDeep: "#1d1a38", waterShal: "#5e364c", glint: "#ffc59e",
      shadowExt: 28,
    },
  };

  function createEngine(opts = {}) {
    if (typeof window.THREE === "undefined") return null;
    const W = opts.width || 1280;
    const H = opts.height || 720;
    const shadowSize = opts.shadowMapSize || 1024;
    const cardW = opts.cardW || 600;
    const cardH = opts.cardH || 1000;
    const cardMeters = opts.cardMeters || 2.25;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch (e) {
      return null;
    }
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);

    // 2-step cel/toon gradient texture
    const gradData = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]);
    const gradTex = new THREE.DataTexture(gradData, 2, 1);
    gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter;
    gradTex.needsUpdate = true;

    const toon = (o = {}) => new THREE.MeshToonMaterial({ gradientMap: gradTex, ...o });
    const texMat = (canvas, rx_ = 1, ry_ = 1, color = "#ffffff") =>
      toon({ map: PAINT.tex(canvas, rx_, ry_), color });

    // World-space triplanar painted toon with distant mip-fade (no UV stretching or tiled ground bands)
    const triToon = (canvasOrTex, scale = 8, color = "#ffffff", extra = {}) => {
      const tex = canvasOrTex && canvasOrTex.isTexture ? canvasOrTex : PAINT.tex(canvasOrTex, 1, 1);
      const m = toon({ color, ...extra });
      m.customProgramCacheKey = () => "triToon_v1";
      m.onBeforeCompile = (sh) => {
        sh.uniforms.tTri = { value: tex };
        sh.uniforms.triS = { value: 1 / Math.max(0.01, scale) };
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vTP; varying vec3 vTN;")
          .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvTP = (modelMatrix * vec4(transformed, 1.0)).xyz; vTN = normalize(mat3(modelMatrix) * objectNormal);");
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform sampler2D tTri; uniform float triS; varying vec3 vTP; varying vec3 vTN;")
          .replace("#include <map_fragment>", `{
            vec3 bw = pow(abs(vTN), vec3(4.0)); bw /= max(0.0001, bw.x + bw.y + bw.z);
            vec3 tc = texture2D(tTri, vTP.zy * triS).rgb * bw.x + texture2D(tTri, vTP.xz * triS).rgb * bw.y + texture2D(tTri, vTP.xy * triS).rgb * bw.z;
            vec3 ta = texture2D(tTri, vec2(0.5)).rgb;
            tc = mix(tc, ta, smoothstep(70.0, 320.0, distance(vTP, cameraPosition)) * 0.72);
            diffuseColor.rgb *= tc; }`);
      };
      return m;
    };

    // Animated dashed ink-bordered aerial map route ribbon (reveal: 0..1)
    function addRouteLine(pts, color = "#e8382e", width = 1.6, dash = 4.0) {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1] ?? 0.35, p[2] ?? p[1])));
      const L = Math.max(0.1, curve.getLength());
      const n = Math.max(12, Math.round(L / 0.8));
      const pos = [], uv = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, p = curve.getPointAt(u), d = curve.getTangentAt(u);
        const lenXZ = Math.hypot(d.x, d.z) || 1;
        const nx = -d.z / lenXZ, nz = d.x / lenXZ;
        for (const s of [-1, 1]) {
          pos.push(p.x + nx * s * (width / 2), p.y, p.z + nz * s * (width / 2));
          uv.push(s * 0.5, u * L);
        }
        if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { col: { value: new THREE.Color(color) }, reveal: { value: L }, alpha: { value: 1 }, dash: { value: dash } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: `uniform vec3 col; uniform float reveal, alpha, dash; varying vec2 vUv;
          void main(){ if (vUv.y > reveal) discard; if (fract(vUv.y / dash) > 0.62) discard;
            vec3 c = mix(col, vec3(0.03), step(0.36, abs(vUv.x))); gl_FragColor = vec4(c, alpha); }`,
      });
      const mesh = new THREE.Mesh(g, mat);
      mesh.userData.ndSkip = true;
      mesh.renderOrder = 3;
      scene.add(mesh);
      return {
        mesh, mat, length: L,
        setReveal(u, alpha = 1) {
          mesh.visible = u > 0.001 && alpha > 0.001;
          mat.uniforms.reveal.value = Math.max(0, Math.min(1, u)) * L;
          mat.uniforms.alpha.value = alpha;
        },
      };
    }

    // Normal+Depth shaders for world ink edge detection
    const ndMat = new THREE.ShaderMaterial({
      vertexShader: `varying vec3 vN; varying float vD;
        void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying float vD;
        void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n * .5 + .5, vD); }`,
      side: THREE.DoubleSide,
    });
    const cardNd = (map, pullU) =>
      new THREE.ShaderMaterial({
        uniforms: { map: { value: map }, uPull: pullU },
        vertexShader: `uniform float uPull; varying vec2 vUv; varying float vD;
          void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); float d = length(mv.xyz); mv.xyz *= max(0.15, (d - uPull) / max(d, 0.001)); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD;
          void main(){ if(texture2D(map, vUv).a < .5) discard; gl_FragColor = vec4(0., 0., 0., vD); }`,
        side: THREE.DoubleSide,
      });
    const waterNd = new THREE.ShaderMaterial({
      vertexShader: `varying float vD;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vD; void main(){ gl_FragColor = vec4(.5, 1., .5, vD); }`,
    });

    // 3-stop Sky dome (top / mid / horizon — eliminates purple bands on blue-to-peach sunsets)
    const skyU = {
      top: { value: new THREE.Color("#3a84cc") },
      mid: { value: new THREE.Color("#7cb4e4") },
      hor: { value: new THREE.Color("#bfe0f7") },
      sunDir: { value: new THREE.Vector3(0.5, 0.5, 0.5) },
      sunCol: { value: new THREE.Color("#fff7d6") },
      sunSize: { value: 0.0022 },
    };
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(900, 28, 14),
      new THREE.ShaderMaterial({
        uniforms: skyU,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: `uniform vec3 top, mid, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
          void main(){
            float h = clamp(vP.y, 0., 1.);
            vec3 c = mix(mix(hor, mid, smoothstep(0.0, 0.24, h)), top, smoothstep(0.20, 0.85, h));
            if(vP.y < 0.) c = hor;
            float s = dot(normalize(vP), normalize(sunDir));
            c += sunCol * (smoothstep(1. - sunSize, 1. - sunSize * .6, s) + .35 * pow(max(s, 0.), 24.) * step(.001, sunSize));
            gl_FragColor = vec4(c, 1.);
          }`,
      })
    );
    sky.userData.sky = true;
    scene.add(sky);

    // Lights & fog
    const hemi = new THREE.HemisphereLight("#c8e6ff", "#6f8a52", 1.0);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight("#fff7e2", 1.85);
    sun.castShadow = true;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 2;
    scene.add(sun);
    scene.add(sun.target);
    scene.fog = new THREE.Fog("#bfe0f7", 45, 320);

    // Water shader helper
    const waterU = {
      t: { value: 0 },
      deep: { value: new THREE.Color("#25678a") },
      shal: { value: new THREE.Color("#5cb1c9") },
      glint: { value: new THREE.Color("#f2fbff") },
    };
    function addWater(width = 60, length = 800, y = 0) {
      const waterMat = new THREE.ShaderMaterial({
        uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU },
        fog: true,
        vertexShader: `#include <fog_pars_vertex>
          varying vec3 vW;
          void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
          }`,
        fragmentShader: `#include <fog_pars_fragment>
          uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
          void main(){
            vec2 p = vW.xz * vec2(.35, .12) + vec2(0., -t * .35);
            float n = noise(p) * .6 + noise(p * 2.3 + 7.) * .4;
            float edge = smoothstep(8., 16., abs(vW.x));
            vec3 c = mix(deep, shal, .35 + .4 * n + .4 * edge);
            float streak = smoothstep(.72, .78, noise(vW.xz * vec2(.8, .09) + vec2(0., -t * .7))) * (1. - edge * .5);
            c = mix(c, glint, streak * .75);
            gl_FragColor = vec4(c, 1.);
            #include <fog_fragment>
          }`,
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(width, length), waterMat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      m.userData.nd = waterNd;
      m.receiveShadow = false;
      scene.add(m);
      return m;
    }

    // Painted cloud billboards
    const clouds = [];
    function addClouds(count = 10, seed = 90) {
      if (typeof window.TOON === "undefined") return clouds;
      const r = PAINT.rng(seed);
      for (let i = 0; i < count; i++) {
        const c = document.createElement("canvas");
        c.width = 600; c.height = 400;
        const pen = new TOON.Pen(c.getContext("2d"));
        pen.ol = 0;
        pen.g.translate(300, 200);
        pen.g.scale(1.35, 1.15);
        pen.g.translate(-300, -200);
        TOON.fxCloud(pen, i + 1);
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 0.667),
          new THREE.MeshBasicMaterial({ map: PAINT.tex(c), transparent: true, fog: false, depthWrite: false })
        );
        const a = r() * Math.PI * 2;
        const d = 320 + r() * 220;
        m.position.set(Math.cos(a) * d, 75 + r() * 110, Math.sin(a) * d);
        m.scale.setScalar(110 + r() * 110);
        m.userData.ndSkip = true;
        m.renderOrder = -1;
        scene.add(m);
        clouds.push(m);
      }
      return clouds;
    }

    // Mesh add helper
    function add(geo, mat, x = 0, y = 0, z = 0, parent = scene, o = {}) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = o.cast ?? true;
      m.receiveShadow = o.receive ?? true;
      if (o.noInk) m.userData.ndSkip = true;
      parent.add(m);
      return m;
    }

    // 2D-in-3D Billboard Character Cards
    const cardGeo = new THREE.PlaneGeometry(cardMeters * 0.6, cardMeters);
    cardGeo.translate(0, cardMeters / 2 - cardMeters * 0.025, 0);
    const blobTex = PAINT.tex(PAINT.radial("20,14,30", 0.58));
    const cards = [];

    class Card {
      constructor() {
        this.c = document.createElement("canvas");
        this.c.width = cardW;
        this.c.height = cardH;
        this.g = this.c.getContext("2d");
        this.t = new THREE.CanvasTexture(this.c);
        if ("colorSpace" in this.t && THREE.SRGBColorSpace) this.t.colorSpace = THREE.SRGBColorSpace;
        this.t.anisotropy = 4;
        this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
        this.pullU = { value: 0.0 };
        this.mat.customProgramCacheKey = () => "cardpull_v1";
        this.mat.onBeforeCompile = (sh) => {
          sh.uniforms.uPull = this.pullU;
          sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nuniform float uPull;")
            .replace("#include <project_vertex>", "#include <project_vertex>\n{ float d = length(mvPosition.xyz); mvPosition.xyz *= max(0.15, (d - uPull) / max(d, 0.001)); gl_Position = projectionMatrix * mvPosition; }");
        };
        this.mesh = new THREE.Mesh(cardGeo, this.mat);
        this.mesh.userData.nd = cardNd(this.t, this.pullU);
        this.mesh.castShadow = true;
        this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking,
          map: this.t,
          alphaTest: 0.5,
        });
        this.blob = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true })
        );
        this.blob.rotation.x = -Math.PI / 2;
        this.blob.userData.ndSkip = true;
        this.blob.renderOrder = 1;
        scene.add(this.mesh);
        scene.add(this.blob);
        this.key = "";
        this.mesh.visible = this.blob.visible = false;
      }
      draw(key, fn) {
        if (key === this.key) return;
        this.key = key;
        const g = this.g;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, cardW, cardH);
        g.setTransform(cardW / 600, 0, 0, cardH / 1000, 0, 0);
        const p = new TOON.Pen(g);
        fn(p);
        this.t.needsUpdate = true;
      }
    }
    const getCard = (i) => cards[i] || (cards[i] = new Card());

    function setActors(list) {
      cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
      list.forEach((a, i) => {
        const c = getCard(i);
        c.draw(a.key, a.draw);
        c.mesh.visible = true;
        c.mesh.position.set(a.x, a.y, a.z);
        const s = a.s || 1;
        c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
        c.mesh.rotation.set(0, Math.atan2(camera.position.x - a.x, camera.position.z - a.z) + (a.yaw || 0), a.roll || 0);
        c.mat.color.set(a.tint || "#ffffff");
        c.mat.opacity = a.alpha ?? 1;
        c.pullU.value = a.pull ?? 0.0;
        c.mesh.castShadow = a.shadow !== false;
        c.mesh.renderOrder = a.order || 2;
        if (a.blob !== false) {
          c.blob.visible = true;
          c.blob.position.set(a.x, (a.ground ?? a.y) + 0.025, a.z);
          c.blob.scale.set(0.95 * s, 0.6 * s, 1);
        }
      });
    }

    // Render targets & Ink + Grade + Optional Light DOF pass
    const rtColor = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
    const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const fsGeo = new THREE.PlaneGeometry(2, 2);

    const postU = {
      col: { value: rtColor.texture },
      nd: { value: rtNd.texture },
      res: { value: new THREE.Vector2(W, H) },
      px: { value: opts.inkPx ?? 2.2 },
      sat: { value: 1.12 },
      lift: { value: new THREE.Color(0, 0, 0) },
      gain: { value: new THREE.Color(1, 1, 1) },
      vig: { value: 0.22 },
      flash: { value: 0 },
    };
    const postMat = new THREE.ShaderMaterial({
      uniforms: postU,
      toneMapped: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
        float edgeAt(vec2 uv, float r){
          vec4 c = texture2D(nd, uv);
          if(dot(c.rgb, c.rgb) < .01) return 0.;
          float d = c.a; vec3 n = c.rgb * 2. - 1.;
          float e = 0.; float rr = r * clamp(7. / max(d, 0.5), .62, 1.25);
          for(int i = 0; i < 12; i++){
            float a = float(i) * 0.523599;
            vec2 o = vec2(cos(a), sin(a)) * rr / res;
            vec4 s = texture2D(nd, uv + o);
            float ds = s.a;
            bool isCard = dot(s.rgb, s.rgb) < .01;
            if(isCard && ds > 0.) continue;
            if(isCard) ds = 1e4;
            vec3 ns = s.rgb * 2. - 1.;
            e = max(e, smoothstep(.008, .024, (ds - d) / max(d, 0.1)));
            if(!isCard && abs(ds - d) / max(d, 0.1) < .06) e = max(e, smoothstep(.86, .70, dot(n, ns)) * .88);
          }
          return e * (1. - smoothstep(140., 480., d) * .8);
        }
        void main(){
          vec3 c = texture2D(col, vUv).rgb;
          float e = edgeAt(vUv, px);
          c = mix(c, vec3(.018, .010, .022), e);
          float l = dot(c, vec3(.299, .587, .114));
          c = mix(vec3(l), c, sat);
          c = c * gain + lift;
          vec2 q = vUv - .5;
          c *= 1. - vig * dot(q * vec2(1., .75), q * vec2(1., .75)) * 2.1;
          c = mix(c, vec3(1.), flash);
          gl_FragColor = linearToOutputTexel(vec4(c, 1.));
        }`,
    });
    const postScene = new THREE.Scene();
    postScene.add(new THREE.Mesh(fsGeo, postMat));

    const tmpV = new THREE.Vector3();
    function applyLight(presetOrObj, focusVec = [0, 0, 0]) {
      const L = typeof presetOrObj === "string" ? (LIGHTS[presetOrObj] || LIGHTS.day) : presetOrObj;
      hemi.color.set(L.sky);
      hemi.groundColor.set(L.ground);
      hemi.intensity = L.hemi;
      sun.color.set(L.sun);
      sun.intensity = L.sunI;
      scene.fog.color.set(L.fog);
      scene.fog.near = L.fogNear;
      scene.fog.far = L.fogFar;
      skyU.top.value.set(L.skyTop);
      if (L.skyMid) skyU.mid.value.set(L.skyMid);
      else skyU.mid.value.copy(skyU.top.value).lerp(new THREE.Color(L.skyHor), 0.55);
      skyU.hor.value.set(L.skyHor);
      skyU.sunCol.value.set(L.sunDisc || "#000000");
      skyU.sunSize.value = L.sunSize || 0;
      postU.sat.value = L.sat ?? 1.1;
      postU.gain.value.set(L.gain || "#ffffff");
      postU.lift.value.set(L.lift || "#000000");
      postU.vig.value = L.vig ?? 0.22;
      waterU.deep.value.set(L.waterDeep);
      waterU.shal.value.set(L.waterShal);
      waterU.glint.value.set(L.glint);

      const az = rx(L.az ?? 38), el = rx(L.el ?? 42);
      tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
      skyU.sunDir.value.copy(tmpV);
      const fv = Array.isArray(focusVec) ? new THREE.Vector3(...focusVec) : focusVec;
      sun.position.copy(fv).addScaledVector(tmpV, 80);
      sun.target.position.copy(fv);
      const ext = L.shadowExt || 28;
      const sc = sun.shadow.camera;
      sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext;
      sc.near = 1; sc.far = 200;
      sc.updateProjectionMatrix();
    }

    function swapForNd(on) {
      scene.traverse((o) => {
        if (!o.isMesh) return;
        if (on) {
          o.userData._mat0 = o.material;
          if (o.userData.ndSkip || o === sky || o.userData.sky) {
            o.userData._vis0 = o.visible;
            o.visible = false;
            return;
          }
          o.material = o.userData.nd || ndMat;
        } else {
          o.material = o.userData._mat0;
          if (o.userData._vis0 !== undefined) {
            o.visible = o.userData._vis0;
            delete o.userData._vis0;
          }
        }
      });
    }

    function render({ cam, light = "day", t = 0, actors = [], flash = 0, shadowAt = null, inkPx = null } = {}) {
      if (cam) {
        camera.position.set(...cam.pos);
        camera.up.set(0, 1, 0);
        camera.lookAt(...cam.look);
        if (cam.roll) camera.rotateZ(rx(cam.roll));
        camera.fov = cam.fov || 40;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
      }
      applyLight(light, shadowAt || (cam ? cam.look : [0, 0, 0]));
      waterU.t.value = t;
      sky.position.copy(camera.position);
      for (const cl of clouds) cl.quaternion.copy(camera.quaternion);
      setActors(actors);

      // Pass A: Color
      renderer.setRenderTarget(rtColor);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(scene, camera);

      // Pass B: Normal + Depth
      const savedFog = scene.fog;
      const savedSm = renderer.shadowMap.enabled;
      scene.fog = null;
      renderer.shadowMap.enabled = false;
      renderer.shadowMap.autoUpdate = false;
      swapForNd(true);
      renderer.setRenderTarget(rtNd);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(scene, camera);
      swapForNd(false);
      scene.fog = savedFog;
      renderer.shadowMap.enabled = savedSm;
      renderer.shadowMap.autoUpdate = true;

      // Pass C: Ink Outline + Grade + Vignette
      if (inkPx != null) postU.px.value = inkPx;
      postU.flash.value = flash;
      renderer.setRenderTarget(null);
      renderer.render(postScene, fsCam);
      return true;
    }

    function drawTo(ctx, x = 0, y = 0, w = W, h = H) {
      ctx.drawImage(renderer.domElement, x, y, w, h);
    }

    return {
      scene, camera, renderer,
      toon, texMat, triToon, add, addWater, addClouds, addRouteLine,
      tbox: PAINT.tbox,
      applyLight, setActors, render, drawTo,
      domElement: renderer.domElement,
      width: W, height: H,
    };
  }

  return { LIGHTS, createEngine };
})();

