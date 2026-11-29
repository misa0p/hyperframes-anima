/* noche3d.js — motor low-poly compartido de "Historias de las 3 de la mañana".
 * Todo lo visible es función del tiempo t (segundos de la película): sin relojes,
 * sin Math.random sin semilla. Requiere window.THREE (r149, build clásico). */
(function () {
  const T = window.THREE;

  // ---------- utilidades deterministas ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);
  const EASE = {
    lin: (k) => k,
    inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    out: (k) => 1 - Math.pow(1 - k, 3),
    outExpo: (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)),
    in: (k) => k * k * k,
    sine: (k) => -(Math.cos(Math.PI * k) - 1) / 2,
  };
  // ruido 1D suave y determinista (para temblores de cámara y de vela)
  function noise1(x, seed) {
    const i = Math.floor(x);
    const f = x - i;
    const h = (n) => {
      const s = Math.sin((n + (seed || 0) * 57.13) * 127.1) * 43758.5453;
      return s - Math.floor(s);
    };
    return lerp(h(i), h(i + 1), smooth(f)) * 2 - 1;
  }

  // ---------- materiales ----------
  const matCache = new Map();
  function mat(color, o) {
    o = o || {};
    const key = color + JSON.stringify(o);
    if (matCache.has(key)) return matCache.get(key);
    const m = new T.MeshStandardMaterial({
      color: new T.Color(color),
      roughness: o.rough != null ? o.rough : 0.92,
      metalness: o.metal || 0,
      flatShading: o.flat !== false,
      emissive: new T.Color(o.emissive || "#000000"),
      emissiveIntensity: o.ei != null ? o.ei : 1,
      transparent: !!o.opacity,
      opacity: o.opacity || 1,
      side: o.double ? T.DoubleSide : o.back ? T.BackSide : T.FrontSide,
    });
    matCache.set(key, m);
    return m;
  }

  function add(parent, mesh, x, y, z, shadow) {
    mesh.position.set(x || 0, y || 0, z || 0);
    if (shadow !== false) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    parent.add(mesh);
    return mesh;
  }
  function box(parent, w, h, d, color, x, y, z, o) {
    return add(
      parent,
      new T.Mesh(new T.BoxGeometry(w, h, d), mat(color, o)),
      x,
      y,
      z,
      o && o.shadow,
    );
  }
  function cyl(parent, rt, rb, h, seg, color, x, y, z, o) {
    return add(
      parent,
      new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 8), mat(color, o)),
      x,
      y,
      z,
      o && o.shadow,
    );
  }
  function cone(parent, r, h, seg, color, x, y, z, o) {
    return add(
      parent,
      new T.Mesh(new T.ConeGeometry(r, h, seg || 6), mat(color, o)),
      x,
      y,
      z,
      o && o.shadow,
    );
  }
  function ico(parent, r, detail, color, x, y, z, o) {
    return add(
      parent,
      new T.Mesh(new T.IcosahedronGeometry(r, detail || 0), mat(color, o)),
      x,
      y,
      z,
      o && o.shadow,
    );
  }
  function group(parent, x, y, z) {
    const g = new T.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (parent) parent.add(g);
    return g;
  }

  // textura de brillo radial (luna, ventanas, llamas)
  function glowTexture(inner, outer) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, inner || "rgba(255,255,255,1)");
    grd.addColorStop(0.25, inner || "rgba(255,255,255,0.6)");
    grd.addColorStop(1, outer || "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const tex = new T.CanvasTexture(c);
    tex.encoding = T.sRGBEncoding;
    return tex;
  }
  function glow(parent, size, color, x, y, z, opacity) {
    const sm = new T.SpriteMaterial({
      map: glowTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)"),
      color: new T.Color(color),
      transparent: true,
      opacity: opacity != null ? opacity : 1,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    const s = new T.Sprite(sm);
    s.scale.set(size, size, 1);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  }

  // ---------- personaje de bloques ----------
  // frente = +z; altura ~1.75; origen en el suelo entre los pies
  function person(parent, o) {
    o = o || {};
    const skin = o.skin || "#c9946b";
    const shirt = o.shirt || "#3d4f66";
    const pants = o.pants || "#2a2a33";
    const root = group(parent);
    const hips = group(root, 0, 0.92, 0);
    const legL = group(hips, -0.11, 0, 0);
    const legR = group(hips, 0.11, 0, 0);
    box(legL, 0.17, 0.9, 0.19, pants, 0, -0.45, 0);
    box(legR, 0.17, 0.9, 0.19, pants, 0, -0.45, 0);
    box(legL, 0.19, 0.08, 0.28, o.shoes || "#1a1410", 0, -0.88, 0.04);
    box(legR, 0.19, 0.08, 0.28, o.shoes || "#1a1410", 0, -0.88, 0.04);
    const torso = group(hips, 0, 0, 0);
    box(torso, 0.5, 0.66, 0.28, shirt, 0, 0.33, 0);
    const neck = group(torso, 0, 0.68, 0);
    box(neck, 0.12, 0.08, 0.12, skin, 0, 0.02, 0);
    const head = group(neck, 0, 0.06, 0);
    box(head, 0.32, 0.34, 0.3, skin, 0, 0.17, 0);
    // ojos y cejas
    const eyeM = o.eyes || "#120c08";
    box(head, 0.055, 0.05, 0.02, eyeM, -0.075, 0.2, 0.151, { shadow: false });
    box(head, 0.055, 0.05, 0.02, eyeM, 0.075, 0.2, 0.151, { shadow: false });
    box(head, 0.08, 0.02, 0.02, o.hair || "#2a1d14", -0.075, 0.25, 0.152, { shadow: false });
    box(head, 0.08, 0.02, 0.02, o.hair || "#2a1d14", 0.075, 0.25, 0.152, { shadow: false });
    box(head, 0.1, 0.02, 0.02, o.mouth || "#7a4a38", 0, 0.08, 0.152, { shadow: false });
    if (o.hair !== null) box(head, 0.34, 0.09, 0.32, o.hair || "#2a1d14", 0, 0.36, -0.01);
    if (o.hair !== null) box(head, 0.33, 0.26, 0.06, o.hair || "#2a1d14", 0, 0.22, -0.14);
    if (o.mustache) box(head, 0.16, 0.035, 0.025, o.mustache, 0, 0.115, 0.155, { shadow: false });
    const armL = group(torso, -0.32, 0.62, 0);
    const armR = group(torso, 0.32, 0.62, 0);
    const foreL = group(armL, 0, -0.32, 0);
    const foreR = group(armR, 0, -0.32, 0);
    box(armL, 0.14, 0.34, 0.15, shirt, 0, -0.16, 0);
    box(armR, 0.14, 0.34, 0.15, shirt, 0, -0.16, 0);
    box(foreL, 0.13, 0.3, 0.14, shirt, 0, -0.15, 0);
    box(foreR, 0.13, 0.3, 0.14, shirt, 0, -0.15, 0);
    const handL = group(foreL, 0, -0.33, 0);
    const handR = group(foreR, 0, -0.33, 0);
    box(handL, 0.12, 0.12, 0.12, skin, 0, -0.03, 0);
    box(handR, 0.12, 0.12, 0.12, skin, 0, -0.03, 0);
    const P = { root, hips, torso, neck, head, legL, legR, armL, armR, foreL, foreR, handL, handR };
    // pose: valores en radianes; walk = fase (ciclos), amt = 0..1
    P.pose = function (p) {
      p = p || {};
      const ph = (p.walk || 0) * Math.PI * 2;
      const a = p.amt != null ? p.amt : 0;
      legL.rotation.x = Math.sin(ph) * 0.5 * a;
      legR.rotation.x = -Math.sin(ph) * 0.5 * a;
      hips.position.y = 0.92 + Math.abs(Math.cos(ph)) * 0.035 * a;
      armL.rotation.x = p.armL != null ? p.armL : -Math.sin(ph) * 0.4 * a;
      armR.rotation.x = p.armR != null ? p.armR : Math.sin(ph) * 0.4 * a;
      armL.rotation.z = p.armLz || 0.06;
      armR.rotation.z = p.armRz || -0.06;
      foreL.rotation.x = p.foreL != null ? p.foreL : -0.15 - 0.15 * a;
      foreR.rotation.x = p.foreR != null ? p.foreR : -0.15 - 0.15 * a;
      torso.rotation.x = p.lean || 0;
      torso.rotation.y = p.twist || 0;
      head.rotation.y = p.yaw || 0;
      head.rotation.x = p.pitch || 0;
      head.rotation.z = p.roll || 0;
    };
    P.pose({});
    return P;
  }

  // sombrero: ala ancha + copa
  function sombrero(parent, color, band, scale, y) {
    const g = group(parent, 0, y || 0.36, 0);
    g.scale.setScalar(scale || 1);
    cyl(g, 0.42, 0.44, 0.03, 14, color, 0, 0, 0);
    cyl(g, 0.44, 0.47, 0.06, 14, color, 0, 0.03, 0); // borde levantado
    cone(g, 0.2, 0.34, 10, color, 0, 0.2, 0);
    if (band)
      cyl(g, 0.165, 0.175, 0.04, 10, band, 0, 0.08, 0, {
        metal: 0.9,
        rough: 0.35,
        emissive: band,
        ei: 0.08,
      });
    return g;
  }

  // ---------- caballo de bloques ----------
  function horse(parent, o) {
    o = o || {};
    const c = o.color || "#0b0b0e";
    const root = group(parent);
    const body = group(root, 0, 1.45, 0);
    box(body, 0.62, 0.72, 1.7, c, 0, 0, 0, { rough: 0.7 });
    box(body, 0.58, 0.6, 0.4, c, 0, 0.05, -0.95, { rough: 0.7 }); // grupa
    const neck = group(body, 0, 0.25, 0.75);
    neck.rotation.x = -0.75;
    box(neck, 0.34, 0.9, 0.42, c, 0, 0.42, 0, { rough: 0.7 });
    box(neck, 0.08, 0.85, 0.2, "#050506", 0, 0.42, -0.24); // crin
    const head = group(neck, 0, 0.85, 0.05);
    head.rotation.x = 1.15;
    box(head, 0.3, 0.7, 0.36, c, 0, 0.3, 0.06, { rough: 0.7 });
    box(head, 0.26, 0.2, 0.32, "#141418", 0, 0.62, 0.08, { rough: 0.7 }); // hocico
    box(head, 0.07, 0.16, 0.06, c, -0.1, -0.08, -0.05);
    box(head, 0.07, 0.16, 0.06, c, 0.1, -0.08, -0.05);
    const eyeC = o.eyes || "#b0180e";
    const eyeL = box(head, 0.035, 0.035, 0.04, "#000000", -0.155, 0.12, 0.1, {
      emissive: eyeC,
      ei: 0.9,
      shadow: false,
    });
    const eyeR = box(head, 0.035, 0.035, 0.04, "#000000", 0.155, 0.12, 0.1, {
      emissive: eyeC,
      ei: 0.9,
      shadow: false,
    });
    const tail = group(body, 0, 0.15, -1.1);
    tail.rotation.x = 0.5;
    box(tail, 0.12, 0.8, 0.12, "#050506", 0, -0.4, 0);
    const legs = [];
    [
      [-0.2, 0.7],
      [0.2, 0.7],
      [-0.2, -0.7],
      [0.2, -0.7],
    ].forEach(([x, z]) => {
      const L = group(body, x, -0.3, z);
      box(L, 0.16, 0.78, 0.18, c, 0, -0.39, 0, { rough: 0.7 });
      const low = group(L, 0, -0.76, 0);
      box(low, 0.13, 0.42, 0.14, c, 0, -0.2, 0, { rough: 0.7 });
      box(low, 0.17, 0.1, 0.2, "#7c7f88", 0, -0.42, 0.01, { metal: 0.8, rough: 0.4 }); // herradura
      legs.push({ L, low });
    });
    const H = { root, body, neck, head, tail, legs, eyeL, eyeR };
    H.pose = function (p) {
      p = p || {};
      const ph = (p.walk || 0) * Math.PI * 2;
      const a = p.amt != null ? p.amt : 0;
      const off = [0, 0.5, 0.75, 0.25];
      legs.forEach((lg, i) => {
        const s = Math.sin(ph + off[i] * Math.PI * 2);
        lg.L.rotation.x = s * 0.38 * a;
        lg.low.rotation.x = Math.max(0, -Math.cos(ph + off[i] * Math.PI * 2)) * 0.6 * a;
      });
      body.position.y = 1.45 + Math.sin(ph * 2) * 0.03 * a;
      neck.rotation.x = -0.75 + Math.sin(ph * 2 + 1) * 0.06 * a + (p.neck || 0);
      head.rotation.x = 1.15 + (p.head || 0);
      tail.rotation.z = Math.sin(ph) * 0.15 * a;
    };
    H.pose({});
    return H;
  }

  // jinete charro negro y plata, sentado (para montar en caballo.body)
  function charro(parent) {
    const P = person(parent, {
      skin: "#050506",
      shirt: "#0c0c10",
      pants: "#0c0c10",
      hair: null,
      eyes: "#050506",
      mouth: "#050506",
      shoes: "#050506",
    });
    // botonadura de plata en pierna y chaqueta
    const silver = "#c9ccd6";
    const so = { metal: 1, rough: 0.3, emissive: "#9aa0b4", ei: 0.25, shadow: false };
    for (let i = 0; i < 5; i++) {
      box(P.legL, 0.035, 0.035, 0.035, silver, -0.09, -0.12 - i * 0.16, 0.0, so);
      box(P.legR, 0.035, 0.035, 0.035, silver, 0.09, -0.12 - i * 0.16, 0.0, so);
    }
    for (let i = 0; i < 4; i++) {
      box(P.torso, 0.04, 0.04, 0.03, silver, -0.1, 0.18 + i * 0.12, 0.15, so);
      box(P.torso, 0.04, 0.04, 0.03, silver, 0.1, 0.18 + i * 0.12, 0.15, so);
    }
    box(P.torso, 0.52, 0.05, 0.3, silver, 0, 0.02, 0, so); // cinto
    box(P.torso, 0.12, 0.2, 0.03, "#5a0f12", 0, 0.52, 0.15, { shadow: false }); // moño rojo oscuro
    const hat = sombrero(P.head, "#08080a", silver, 1.25, 0.34);
    // ojos apenas visibles bajo el ala
    const eyeC = "#d0301f";
    const e1 = box(P.head, 0.03, 0.012, 0.02, "#000000", -0.075, 0.2, 0.152, {
      emissive: eyeC,
      ei: 0.0,
      shadow: false,
    });
    const e2 = box(P.head, 0.03, 0.012, 0.02, "#000000", 0.075, 0.2, 0.152, {
      emissive: eyeC,
      ei: 0.0,
      shadow: false,
    });
    P.eyeGlow = function (v) {
      e1.material = e2.material = mat("#000000", { emissive: eyeC, ei: v, shadow: false });
    };
    P.hat = hat;
    // pose sentado
    P.seat = function (extra) {
      P.pose(
        Object.assign({ amt: 0, armL: -0.5, armR: -0.5, foreL: -0.6, foreR: -0.6 }, extra || {}),
      );
      P.legL.rotation.x = -1.35;
      P.legR.rotation.x = -1.35;
      P.legL.rotation.z = -0.35;
      P.legR.rotation.z = 0.35;
    };
    P.seat();
    return P;
  }

  // bolsa de cuero cerrada con cordón
  function bolsa(parent, x, y, z, s) {
    const g = group(parent, x, y, z);
    g.scale.setScalar(s || 1);
    const m = ico(g, 0.16, 1, "#5b3a22", 0, 0, 0, { rough: 0.85 });
    m.scale.set(1, 0.85, 1);
    cyl(g, 0.05, 0.09, 0.08, 8, "#4a2e1a", 0, 0.14, 0);
    cyl(g, 0.06, 0.06, 0.025, 8, "#2b1a0e", 0, 0.12, 0);
    return g;
  }

  // moneda de plata con grabado (textura de canvas determinista)
  function monedaTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(110, 100, 10, 128, 128, 128);
    grd.addColorStop(0, "#e9eaee");
    grd.addColorStop(0.7, "#a9acb6");
    grd.addColorStop(1, "#6c6f78");
    g.fillStyle = grd;
    g.beginPath();
    g.arc(128, 128, 128, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(40,40,48,0.7)";
    g.lineWidth = 6;
    g.beginPath();
    g.arc(128, 128, 112, 0, Math.PI * 2);
    g.stroke();
    // perfil de jinete con sombrero (silueta simple)
    g.fillStyle = "rgba(45,45,55,0.75)";
    g.beginPath();
    g.ellipse(128, 100, 70, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(98, 98);
    g.quadraticCurveTo(128, 40, 158, 98);
    g.fill();
    g.fillRect(112, 104, 32, 40);
    g.beginPath();
    g.moveTo(90, 190);
    g.quadraticCurveTo(128, 130, 166, 190);
    g.fill();
    g.font = "700 26px serif";
    g.textAlign = "center";
    g.fillText("· 1888 ·", 128, 222);
    const tex = new T.CanvasTexture(c);
    tex.encoding = T.sRGBEncoding;
    return tex;
  }
  function moneda(parent, x, y, z, s) {
    const g = group(parent, x, y, z);
    g.scale.setScalar(s || 1);
    const tex = monedaTexture();
    const face = new T.MeshStandardMaterial({
      map: tex,
      metalness: 0.85,
      roughness: 0.38,
      color: "#ffffff",
    });
    const edge = mat("#9a9da6", { metal: 0.9, rough: 0.4, flat: false });
    const m = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.018, 32), [edge, face, face]);
    m.castShadow = true;
    g.add(m);
    return g;
  }

  // ---------- grano + viñeta (pase final) ----------
  function makePost() {
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const sc = new T.Scene();
    const m = new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uFrame: { value: 0 },
        uVig: { value: 0.75 },
        uGrain: { value: 0.075 },
        uFade: { value: 0 },
      },
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: `
        varying vec2 vUv; uniform float uFrame; uniform float uVig; uniform float uGrain; uniform float uFade;
        float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        void main(){
          vec2 q=vUv-0.5; q.x*=0.5625;
          float v=smoothstep(0.18,0.78,length(q*vec2(1.0,0.9)));
          float g=h(vUv*vec2(1080.,1920.)+fract(uFrame*0.618)*vec2(97.,61.))-0.5;
          float dark=clamp(v*uVig+uFade,0.,1.);
          float d2=clamp(dark+max(0.,-g)*uGrain,0.,1.);
          float wht=max(0.,g)*uGrain*(1.-dark)*0.55;
          gl_FragColor=vec4(vec3(wht), d2);
        }`,
    });
    m.blending = T.CustomBlending;
    m.blendSrc = T.OneFactor;
    m.blendDst = T.OneMinusSrcAlphaFactor;
    m.blendSrcAlpha = T.ZeroFactor;
    m.blendDstAlpha = T.OneFactor;
    sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), m));
    return { cam, sc, m };
  }

  // ---------- mundo y planos ----------
  /* shots: [{t, set, a:[px,py,pz, lx,ly,lz, fov], b:[...], ease, shake, roll}] — cada plano dura hasta el siguiente */
  function world(o) {
    const canvas = o.canvas;
    const W = o.W || 1080,
      H = o.H || 1920;
    const renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = o.exposure || 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.autoClear = false;
    const scene = new T.Scene();
    scene.background = new T.Color(o.bg || "#05070c");
    scene.fog = new T.FogExp2(new T.Color(o.fog || o.bg || "#05070c"), o.fogDensity || 0.03);
    const camera = new T.PerspectiveCamera(40, W / H, 0.03, 900);
    const post = makePost();
    const sets = {};
    const S = { renderer, scene, camera, sets, shots: [], post, fps: o.fps || 30, extra: [] };

    S.addSet = function (name, build) {
      const g = new T.Group();
      g.name = name;
      g.visible = false;
      scene.add(g);
      const api = build(g) || {};
      sets[name] = {
        g,
        update: api.update || null,
        fog: api.fog,
        bg: api.bg,
        exposure: api.exposure,
      };
      return sets[name];
    };

    function shotAt(t) {
      let i = 0;
      for (let k = 0; k < S.shots.length; k++) if (S.shots[k].t <= t) i = k;
      return i;
    }
    S.shotAt = shotAt;

    const va = new T.Vector3(),
      vb = new T.Vector3(),
      la = new T.Vector3(),
      lb = new T.Vector3();
    S.render = function (t) {
      const i = shotAt(t);
      const sh = S.shots[i];
      const t1 = i + 1 < S.shots.length ? S.shots[i + 1].t : o.duration;
      const k0 = clamp((t - sh.t) / Math.max(0.001, t1 - sh.t), 0, 1);
      const k = (EASE[sh.ease || "inOut"] || EASE.inOut)(k0);
      const A = sh.a,
        B = sh.b || sh.a;
      va.set(A[0], A[1], A[2]);
      vb.set(B[0], B[1], B[2]);
      la.set(A[3], A[4], A[5]);
      lb.set(B[3], B[4], B[5]);
      camera.position.lerpVectors(va, vb, k);
      const look = la.lerp(lb, k);
      if (sh.shake) {
        const s = sh.shake;
        camera.position.x += noise1(t * 2.3, 1) * s;
        camera.position.y += noise1(t * 2.1, 2) * s;
        look.x += noise1(t * 1.7, 3) * s * 0.6;
        look.y += noise1(t * 1.9, 4) * s * 0.6;
      }
      // micro-respiración de cámara en mano (siempre leve, cámara viva)
      const hand = sh.hand != null ? sh.hand : 0.012;
      camera.position.x += noise1(t * 0.6, 11) * hand;
      camera.position.y += noise1(t * 0.5, 12) * hand;
      camera.lookAt(look);
      camera.rotation.z += (sh.roll || 0) * (1 - k * 0.3);
      const fovA = A[6] || 40,
        fovB = B[6] || fovA;
      camera.fov = lerp(fovA, fovB, k);
      camera.updateProjectionMatrix();

      for (const n in sets)
        sets[n].g.visible = n === sh.set || !!(sh.also && sh.also.indexOf(n) >= 0);
      const st = sets[sh.set];
      if (st.fog != null) scene.fog.density = st.fog;
      if (st.bg) {
        scene.background.set(st.bg);
        scene.fog.color.set(st.bg);
      }
      renderer.toneMappingExposure = (st.exposure || o.exposure || 1.15) * (sh.expo || 1);
      for (const n in sets)
        if (sets[n].g.visible && sets[n].update) sets[n].update(t, t - sh.t, sh, k0);
      for (const f of S.extra) f(t);

      renderer.clear();
      renderer.render(scene, camera);
      const fr = Math.round(t * S.fps);
      post.m.uniforms.uFrame.value = fr;
      post.m.uniforms.uFade.value = o.fade ? o.fade(t) : 0;
      renderer.render(post.sc, post.cam);
    };

    S.warm = function () {
      // compila cada set una vez para que ningún frame pague la compilación
      const names = Object.keys(sets);
      for (const n of names) {
        const first = S.shots.find((s) => s.set === n);
        if (first) S.render(first.t + 0.01);
      }
      S.render(0);
    };
    return S;
  }

  window.N3 = {
    T,
    rng,
    clamp,
    lerp,
    smooth,
    EASE,
    noise1,
    mat,
    box,
    cyl,
    cone,
    ico,
    group,
    glow,
    glowTexture,
    person,
    sombrero,
    horse,
    charro,
    bolsa,
    moneda,
    world,
  };
})();
