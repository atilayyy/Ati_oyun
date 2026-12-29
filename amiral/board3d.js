/* Amiral Battı — 3D deniz tahtası (Three.js r128). Bir tahta = bir canvas.
   Gerçekçi mod: PBR malzemeler (kodla üretilen renk/pürüzlülük/normal dokular), gökyüzünden çevre haritası,
   düzlemsel su yansıması, hacimsel ışık huzmeleri, ACES ton eşleme. 'orta' kalitede yansıma ve huzmeler kapalı.
   update({ ships:[{name,cells,sunk}], recv:{'r,c':0|1}, clickable, ghost:{len,vertical,valid(r,c)}, last:{r,c} }) */
const Board3D = (() => {
  const N = 10;
  const ok = (() => { try { const c = document.createElement('canvas'); return !!(window.THREE && window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))) } catch (e) { return false } })();
  const live = new Set(); let raf = 0;
  function tick(now) { const t = now / 1000; for (const b of live) b._frame(t); raf = live.size ? requestAnimationFrame(tick) : 0 }
  const X = c => c - 4.5, Z = r => r - 4.5;
  const lin = m => { if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); return m };
  const SRGB = c => new THREE.Color(c).convertSRGBToLinear();
  const B = o => lin(new THREE.MeshBasicMaterial(o)), S = o => lin(new THREE.MeshStandardMaterial(o));
  const std = (color, o) => S(Object.assign({ color, roughness: 0.55, metalness: 0.25 }, o));
  /* PBR malzemeler: dokular TEX içinde (renk + pürüzlülük + normal) */
  const pbr = (color, tex, o) => { const t = TEX()[tex]; return S(Object.assign({ color, map: t.map, roughnessMap: t.rough, normalMap: t.normal, normalScale: new THREE.Vector2(t.ns, t.ns), roughness: 1, metalness: 0.3 }, o)) };

  /* ---------- kodla üretilen PBR dokular (bir kez üretilir, iki tahta paylaşır) ---------- */
  let _tex = null;
  function TEX() {
    if (_tex) return _tex;
    const Z = 256;
    // döşenebilir değer gürültüsü
    function noise(seed, cells) {
      const g = []; let x = seed * 9301 + 49297;
      for (let i = 0; i < cells * cells; i++) { x = (x * 9301 + 49297) % 233280; g.push(x / 233280) }
      const at = (i, j) => g[((j % cells + cells) % cells) * cells + ((i % cells + cells) % cells)];
      return (u, v) => { const x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        return (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy };
    }
    function fbm(seed, base, oct) { const ns = []; for (let o = 0; o < oct; o++) ns.push(noise(seed + o * 17, base << o)); return (x, y) => { let v = 0, a = 0.5, t = 0; for (let o = 0; o < oct; o++) { v += ns[o](x * (base << o) / Z, y * (base << o) / Z) * a; t += a; a *= 0.5 } return v / t } }
    function mk(fn, enc) {
      const cv = document.createElement('canvas'); cv.width = cv.height = Z; const c = cv.getContext('2d'), im = c.createImageData(Z, Z);
      for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) { const p = fn(x, y), i = (y * Z + x) * 4; im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = 255 }
      c.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (enc) t.encoding = THREE.sRGBEncoding; return t;
    }
    function normalFrom(h, str) {
      return mk((x, y) => { const dx = (h((x + 1) % Z, y) - h((x + Z - 1) % Z, y)) * str, dy = (h(x, (y + 1) % Z) - h(x, (y + Z - 1) % Z)) * str, l = Math.hypot(dx, dy, 1);
        return [(-dx / l * 0.5 + 0.5) * 255, (-dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255] });
    }
    const cache = f => { const a = new Float32Array(Z * Z); for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) a[y * Z + x] = f(x, y); return (x, y) => a[y * Z + x] };
    const set = (map, rough, h, str, ns) => ({ map: mk(map, true), rough: mk(rough), normal: normalFrom(h, str), ns });
    const g = v => [v, v, v];
    // 1) boyalı çelik gövde: yatay sac levhalar, perçinler, pas akıntıları
    const n1 = fbm(3, 4, 4), rust = cache((x, y) => { const s = noise(11, 16)(x / 16, 0); return Math.max(0, n1(x, y) * 1.6 - 0.75) * (0.4 + s) * Math.min(1, (y % 64) / 50) });
    const seam = (x, y) => { const sy = y % 64, sx = (x + (Math.floor(y / 64) % 2) * 64) % 128; let h = 1; if (sy < 2) h = 0.3; if (sx < 2) h = 0.4;
      if ((sy === 6 || sy === 58) && x % 8 < 2) h = 1.6; return h };
    const hullH = cache((x, y) => seam(x, y) + n1(x, y) * 0.15);
    const steel = set((x, y) => { const r = rust(x, y), v = 225 + n1(x, y) * 30 - (seam(x, y) < 1 ? 50 : 0); return [v - r * 40 + r * 60, v - r * 90, v - r * 150] },
      (x, y) => g(110 + n1(x, y) * 60 + rust(x, y) * 120), hullH, 3, 0.6);
    // 2) tik güverte: tahtalar, damar, aralardaki zift
    const grain = fbm(7, 2, 4), wn = noise(5, 8);
    const plank = (x, y) => { const row = Math.floor(y / 21), off = (row * 53) % 256, px = (x + off) % 256; return { row, gap: y % 21 < 2 || px % 128 < 1 } };
    const teak = set((x, y) => { const p = plank(x, y); if (p.gap) return [40, 30, 22]; const t = wn(p.row * 3.7, 0.5) * 0.25, gr = Math.sin((x * 0.07 + grain(x, y) * 9)) * 0.08 + grain(x * 3, y) * 0.15; const v = 0.75 + t + gr; return [205 * v, 160 * v, 112 * v] },
      (x, y) => g(plank(x, y).gap ? 230 : 160 + grain(x, y) * 60), cache((x, y) => plank(x, y).gap ? 0 : 1 + grain(x, y) * 0.2), 2.5, 0.8);
    // 3) uçak gemisi pisti: kaymaz asfalt
    const as = fbm(13, 32, 3);
    const asphalt = set((x, y) => g(150 + as(x, y) * 90), (x, y) => g(200 + as(x, y) * 50), cache((x, y) => as(x, y)), 6, 0.7);
    // 4) beton rıhtım: lekeler, çatlaklar
    const cn = fbm(21, 4, 5), ck = fbm(29, 8, 3);
    const crack = (x, y) => Math.abs(ck(x, y) - 0.5) < 0.012 ? 1 : 0;
    const concrete = set((x, y) => { const v = 170 + cn(x, y) * 70 - crack(x, y) * 80 - Math.max(0, 0.45 - cn(x * 2 % Z, y)) * 120; return [v * 0.95, v * 0.97, v] },
      (x, y) => g(200 + cn(x, y) * 50), cache((x, y) => cn(x, y) * 0.8 - crack(x, y) * 0.6), 4, 1);
    // 5) su normali: tamsayı frekanslı dalgalar (döşenebilir)
    const waves = []; let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 18; i++) waves.push([1 + Math.floor(rnd() * 7), Math.floor(rnd() * 9) - 4, rnd() * 6.28, 1 / (1 + i * 0.35)]);
    const wh = cache((x, y) => { let h = 0; for (const [a, b, p, w] of waves) h += Math.sin((a * x + b * y) / Z * 6.283 + p) * w; return h });
    const waterN = normalFrom(wh, 1.2);
    return _tex = { steel, teak, asphalt, concrete, waterN };
  }
  let _mats = null;
  function mats() {
    if (_mats) return _mats;
    return _mats = {
      hull: pbr('#a3adc8', 'steel', { metalness: 0.35 }), red: pbr('#9b2f3a', 'steel', { metalness: 0.2 }), deck: pbr('#6d7797', 'asphalt', { metalness: 0.1 }),
      sup: pbr('#e2e6f1', 'steel', { metalness: 0.25 }), dark: pbr('#3a4260', 'steel', { metalness: 0.6 }), teak: pbr('#ffffff', 'teak', { metalness: 0 }),
      sub: pbr('#2d3550', 'steel', { metalness: 0.7 }), flight: pbr('#4a5168', 'asphalt', { metalness: 0.05 }), jet: pbr('#9aa4c0', 'steel', { metalness: 0.7 })
    };
  }

  /* ---------- gökyüzü (çevre haritası ve yansıma için) ---------- */
  const SUN = window.THREE ? new THREE.Vector3(-8, 9, -6).normalize() : null;
  function skyMesh() {
    return new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: SUN } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uSun;
        void main(){ vec3 d = normalize(vD); float h = clamp(d.y, -1., 1.);
          vec3 zen = vec3(0.05,0.13,0.34), hor = vec3(0.85,0.62,0.42), low = vec3(0.04,0.08,0.14);
          vec3 up = mix(hor, zen, pow(max(h, 0.0001), 0.45)), dn = mix(hor*0.5, low, pow(max(-h, 0.0001), 0.4)); vec3 c = mix(dn, up, step(0., h));
          float s = clamp(dot(d, uSun), 0., 1.);
          c += vec3(1.0,0.75,0.45) * (pow(s, 8.) * 0.5 + pow(s, 64.) * 1.2) + vec3(1.,0.95,0.85) * smoothstep(0.9993, 0.9997, s) * 6.;
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`
    }));
  }

  /* ---------- hacimsel ışık huzmeleri (bulut arasından süzülen güneş) ---------- */
  function beamMat() {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { uTime: { value: 0 }, uStr: { value: 0.12 }, uSeed: { value: Math.random() * 10 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime, uStr, uSeed;
        float n(vec2 p){ return sin(p.x*3.1+sin(p.y*1.7+uSeed)*2.)*0.5+0.5; }
        void main(){
          float edge = smoothstep(0.,0.4,vUv.x)*smoothstep(1.,0.6,vUv.x);
          float fall = pow(1.-vUv.y, 1.6)*0.85 + 0.15*smoothstep(0.,0.05,vUv.y);
          float streak = 0.55 + 0.45*n(vec2(vUv.x*4.+uSeed, vUv.y*1.5 - uTime*0.06));
          float a = edge * fall * streak * uStr * smoothstep(0.,0.03,vUv.y);
          gl_FragColor = vec4(vec3(1.,0.8,0.55)*a, 1.);
          #include <encodings_fragment>
        }`
    });
  }

  /* ---------- gemi modelleri: +x boyunca, pruva -x tarafında ---------- */
  function hullGeo(len, w, h) {
    const L = len - 0.14, a = -L / 2, b = L / 2, bow = Math.min(0.95, L * 0.4);
    const s = new THREE.Shape();
    s.moveTo(a, 0); s.quadraticCurveTo(a + bow * 0.45, w, a + bow, w); s.lineTo(b - 0.18, w);
    s.quadraticCurveTo(b, w, b, w - 0.14); s.lineTo(b, -w + 0.14); s.quadraticCurveTo(b, -w, b - 0.18, -w);
    s.lineTo(a + bow, -w); s.quadraticCurveTo(a + bow * 0.45, -w, a, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); return g;
  }
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o };
  const cyl = (rt, rb, h, m, x, y, z, seg) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 14), m); o.position.set(x, y, z); return o };
  function turret(g, m, mDark, x, y, dir) {
    const t = new THREE.Group(); t.position.set(x, y, 0);
    t.add(cyl(0.15, 0.17, 0.1, m, 0, 0.05, 0));
    for (const z of [-0.05, 0.05]) { const bar = cyl(0.022, 0.022, 0.42, mDark, dir * 0.24, 0.07, z, 8); bar.rotation.z = Math.PI / 2; t.add(bar) }
    g.add(t);
  }
  function mast(g, m, x, y, z, h) {
    g.add(cyl(0.02, 0.025, h, m, x, y + h / 2, z, 6));
    const r = box(0.04, 0.03, 0.22, m, x, y + h * 0.82, z); g.add(r);
  }
  function buildShip(name, len) {
    const g = new THREE.Group();
    const M = mats(), hullM = M.hull, redM = M.red, deckM = M.deck, supM = M.sup, darkM = M.dark, teakM = M.teak;
    if (name === 'Sandal') return buildBoat();
    if (name === 'Denizaltı') {
      const bodyM = M.sub;
      const body = cyl(0.23, 0.23, len - 0.7, bodyM, 0, 0.12, 0, 20); body.rotation.z = Math.PI / 2; g.add(body);
      for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 14), bodyM); e.scale.set(1.5, 1, 1); e.position.set(s * (len - 0.7) / 2, 0.12, 0); g.add(e) }
      g.add(box(0.5, 0.32, 0.16, bodyM, -0.15, 0.42, 0));
      const fin = box(0.08, 0.03, 0.5, bodyM, -0.15, 0.48, 0); g.add(fin);
      g.add(cyl(0.015, 0.015, 0.3, darkM, -0.25, 0.7, 0, 6));
      g.add(box(0.18, 0.03, 0.5, bodyM, (len - 0.7) / 2 + 0.15, 0.12, 0));
      g.userData.base = -0.07; g.traverse(m => { if (m.isMesh) m.castShadow = true }); return g;
    }
    const w = name === 'Uçak gemisi' ? 0.36 : name === 'Muhrip' ? 0.24 : 0.3;
    const hull = new THREE.Mesh(hullGeo(len, w, 0.3), hullM); g.add(hull);
    const keel = new THREE.Mesh(hullGeo(len - 0.04, w - 0.02, 0.1), redM); keel.position.y = -0.06; g.add(keel);
    const deck = new THREE.Mesh(hullGeo(len - 0.2, w - 0.06, 0.03), name === 'Savaş gemisi' ? teakM : deckM); deck.position.y = 0.31; g.add(deck);
    const L = len - 0.14;
    if (name === 'Uçak gemisi') {
      const fd = box(L * 0.98, 0.07, 0.84, M.flight, 0.05, 0.42, 0); g.add(fd);
      const lineM = B({ color: '#f2f3fb' });
      for (let x = -L / 2 + 0.3; x < L / 2 - 0.3; x += 0.32) g.add(box(0.16, 0.005, 0.03, lineM, x, 0.46, 0.08));
      g.add(box(L * 0.9, 0.005, 0.015, std('#ffc83d'), 0, 0.46, -0.12));
      g.add(box(0.7, 0.42, 0.2, supM, 0.7, 0.67, -0.3)); g.add(box(0.4, 0.15, 0.2, darkM, 0.75, 0.95, -0.3));
      mast(g, darkM, 0.8, 1.0, -0.3, 0.35);
      const jetM = M.jet;
      for (const [x, z, r] of [[-1.3, 0.12, 0.2], [-0.6, 0.18, -0.15], [0.05, 0.15, 0.1], [1.5, 0.2, 0]]) {
        const j = new THREE.Group(); j.position.set(x, 0.47, z); j.rotation.y = r;
        j.add(box(0.36, 0.05, 0.07, jetM, 0, 0.02, 0)); j.add(box(0.12, 0.02, 0.36, jetM, 0.02, 0.02, 0)); j.add(box(0.06, 0.02, 0.16, jetM, 0.15, 0.03, 0)); g.add(j);
      }
    } else if (name === 'Savaş gemisi') {
      g.add(box(0.9, 0.22, 0.4, supM, 0.15, 0.44, 0)); g.add(box(0.55, 0.2, 0.32, supM, 0.05, 0.63, 0)); g.add(box(0.28, 0.16, 0.24, darkM, -0.05, 0.8, 0));
      g.add(cyl(0.09, 0.11, 0.32, darkM, 0.42, 0.66, 0)); mast(g, darkM, -0.1, 0.86, 0, 0.4);
      turret(g, supM, darkM, -1.05, 0.33, -1); turret(g, supM, darkM, -0.6, 0.4, -1); turret(g, supM, darkM, 1.1, 0.33, 1);
    } else if (name === 'Kruvazör') {
      g.add(box(0.6, 0.2, 0.34, supM, 0.05, 0.43, 0)); g.add(box(0.32, 0.18, 0.26, supM, -0.05, 0.6, 0));
      g.add(cyl(0.08, 0.09, 0.28, darkM, 0.32, 0.6, 0)); mast(g, darkM, -0.08, 0.7, 0, 0.35);
      turret(g, supM, darkM, -0.8, 0.33, -1); turret(g, supM, darkM, 0.82, 0.33, 1);
    } else {
      g.add(box(0.42, 0.2, 0.26, supM, 0.1, 0.42, 0)); mast(g, darkM, 0.05, 0.52, 0, 0.32);
      g.add(cyl(0.06, 0.07, 0.2, darkM, 0.4, 0.45, 0)); turret(g, supM, darkM, -0.5, 0.33, -1);
    }
    g.userData.base = -0.12;
    g.traverse(m => { if (m.isMesh) m.castShadow = true });
    return g;
  }

  /* Sandal: ahşap kayık, küreklerin başında kırmızı kazaklı genç bir kadın (pruva -x, kadın +x'e bakıp kürek çekiyor) */
  const skinM = () => std('#f0c4a0', { roughness: 0.6, metalness: 0 });
  function woman(rowing) {
    const g = new THREE.Group(), sw = std('#d1202e', { roughness: 0.95, metalness: 0 }), jeans = std('#2c3d62', { roughness: 0.85, metalness: 0 }),
      skin = skinM(), hair = std('#4a2a18', { roughness: 0.7, metalness: 0 });
    const torso = cyl(0.048, 0.06, 0.14, sw, 0, 0.3, 0, 14); g.add(torso);
    g.add(cyl(0.03, 0.034, 0.035, sw, 0, 0.385, 0, 12));                          // balıkçı yaka
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 12), skin); head.position.set(0.004, 0.44, 0); g.add(head);
    const hr = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hair); hr.position.set(-0.006, 0.447, 0); hr.rotation.z = 0.35; g.add(hr);
    g.add(box(0.026, 0.12, 0.074, hair, -0.04, 0.38, 0));                          // omuza dökülen saç
    for (const z of [-1, 1]) {
      const arm = cyl(0.017, 0.017, 0.14, sw, 0.05, 0.31, z * 0.058, 8); arm.rotation.z = rowing ? -1.05 : -0.3; arm.rotation.x = z * 0.25; g.add(arm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), skin); hand.position.set(rowing ? 0.115 : 0.07, rowing ? 0.27 : 0.24, z * 0.075); g.add(hand);
      if (rowing) {
        g.add(box(0.12, 0.034, 0.038, jeans, 0.07, 0.235, z * 0.03));              // uyluk
        g.add(box(0.036, 0.1, 0.036, jeans, 0.13, 0.185, z * 0.03));               // baldır
        g.add(box(0.05, 0.02, 0.034, std('#f2f3fb', { roughness: 0.6 }), 0.142, 0.13, z * 0.03)); // beyaz ayakkabı
      }
    }
    return g;
  }
  function buildBoat() {
    const g = new THREE.Group(), wood = pbr('#c9925a', 'teak', { metalness: 0 }), inner = pbr('#7a5232', 'teak', { metalness: 0 }), darkW = std('#5a3a22', { roughness: 0.8, metalness: 0 });
    const hull = new THREE.Mesh(hullGeo(1.0, 0.17, 0.14), wood); g.add(hull);
    const floor = new THREE.Mesh(hullGeo(0.9, 0.13, 0.02), inner); floor.position.y = 0.155; g.add(floor);
    g.add(box(0.06, 0.03, 0.3, darkW, 0.02, 0.2, 0));                              // oturak
    g.add(box(0.05, 0.03, 0.22, darkW, 0.3, 0.19, 0));                             // kıç oturağı
    for (const z of [-1, 1]) {                                                     // kürekler
      const oar = new THREE.Group(); oar.position.set(0.1, 0.23, z * 0.16);
      const shaft = cyl(0.011, 0.011, 0.62, darkW, 0, 0, 0, 6); shaft.rotation.x = Math.PI / 2; oar.add(shaft);
      const blade = box(0.07, 0.008, 0.14, wood, 0, 0, z * 0.33); oar.add(blade);
      oar.rotation.y = z * -0.35; oar.rotation.x = z * 0.28; g.add(oar);
    }
    const w = woman(true); w.position.x = -0.02; w.scale.setScalar(1.25); w.position.y = -0.07; g.add(w);
    g.userData.crew = w; g.userData.base = -0.06;
    g.traverse(m => { if (m.isMesh) m.castShadow = true });
    return g;
  }
  /* sandal batınca kadın can simidine tutunup suyun üstünde kalır */
  function survivor() {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.042, 10, 24), std('#ff6a1a', { roughness: 0.6, metalness: 0 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; g.add(ring);
    for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.044, 6, 4, 0.35), std('#f2f3fb', { roughness: 0.6 })); st.rotation.x = Math.PI / 2; st.rotation.z = i * Math.PI / 2; st.position.y = 0.04; g.add(st) }
    const w = woman(false); w.scale.setScalar(1.25); w.position.y = -0.33; g.add(w);
    g.traverse(m => { if (m.isMesh) m.castShadow = true });
    return g;
  }

  /* ---------- tahta ---------- */
  function labelTex(vertical) {
    const cv = document.createElement('canvas'); cv.width = vertical ? 64 : 1000; cv.height = vertical ? 1000 : 64;
    const c = cv.getContext('2d'); c.fillStyle = '#1b2236'; c.font = '900 46px Nunito, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < N; i++) vertical ? c.fillText(String(i + 1), 32, i * 100 + 50) : c.fillText('ABCDEFGHIJ'[i], i * 100 + 50, 32);
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding; return t;
  }

  function create(el, opts) {
    opts = opts || {};
    const HQ = opts.quality !== 'orta';
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, HQ ? 2 : 1.5));
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:manipulation;border-radius:12px';
    const scene = new THREE.Scene();
    const fogC = SRGB('#8a8f9e'); scene.background = SRGB('#1a2a44'); scene.fog = new THREE.FogExp2(fogC, 0.022);
    const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
    // gökyüzünden çevre haritası: metal ve su gökyüzünü yansıtsın
    const sky = skyMesh(); scene.add(sky);
    const pm = new THREE.PMREMGenerator(renderer), skyScene = new THREE.Scene(); skyScene.add(skyMesh());
    const envRT = pm.fromScene(skyScene, 0.02); scene.environment = envRT.texture; pm.dispose();
    scene.add(new THREE.HemisphereLight(SRGB('#bcd2ff'), SRGB('#0b1a33'), 0.25));
    const sun = new THREE.DirectionalLight(SRGB('#ffd9a8'), 2.6); sun.position.copy(SUN).multiplyScalar(14); scene.add(sun);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    sun.castShadow = true; sun.shadow.mapSize.set(HQ ? 2048 : 1024, HQ ? 2048 : 1024); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
    const rim = new THREE.DirectionalLight(SRGB('#7aa2ff'), 0.5); rim.position.set(6, 4, 6); scene.add(rim);

    // su: PBR + kayan iki katman normal + düzlemsel yansıma (gemiler, gökyüzü)
    const waterG = new THREE.PlaneGeometry(90, 90, 1, 1); waterG.rotateX(-Math.PI / 2);
    const T0 = TEX();
    const waterM = S({ color: '#0d3550', roughness: 0.2, metalness: 0, normalMap: T0.waterN, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: HQ ? 0.35 : 1 });
    const rt = HQ ? new THREE.WebGLRenderTarget(512, 512) : null;
    const wU = { uTime: { value: 0 }, tReflect: { value: rt ? rt.texture : null }, uTexMat: { value: new THREE.Matrix4() } };
    waterM.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, wU);
      if (HQ) sh.defines = Object.assign(sh.defines || {}, { USE_REFL: '' });
      sh.vertexShader = 'uniform mat4 uTexMat; varying vec4 vRefl; varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vec4 wpW = modelMatrix * vec4(transformed, 1.0); vWPos = wpW.xyz; vRefl = uTexMat * wpW;');
      sh.fragmentShader = 'uniform float uTime; uniform sampler2D tReflect; varying vec4 vRefl; varying vec3 vWPos;\n' + sh.fragmentShader
        .replace('#include <normal_fragment_maps>', `
          vec3 nA = texture2D(normalMap, vWPos.xz * 0.11 + uTime * vec2(0.012, 0.008)).xyz * 2.0 - 1.0;
          vec3 nB = texture2D(normalMap, vWPos.xz * 0.23 + uTime * vec2(-0.010, 0.014)).xyz * 2.0 - 1.0;
          vec3 nC = texture2D(normalMap, vWPos.xz * 0.05 - uTime * vec2(0.004, 0.003)).xyz * 2.0 - 1.0;
          vec3 mapN = normalize(vec3(nA.xy + nB.xy * 0.7 + nC.xy * 0.8, 1.0));
          mapN.xy *= normalScale;
          normal = perturbNormal2Arb(-vViewPosition, normal, mapN, faceDirection);`)
        .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;', `
          vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
          float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 5.0);
          #ifdef USE_REFL
            vec4 rc = vRefl; rc.xy += mapN.xy * 0.06 * rc.w;
            vec3 refl = texture2DProj(tReflect, rc).rgb;
            outgoingLight += refl * (0.1 + fres * 0.85);
          #endif
          // dalga tepelerinde ince köpük ve derinlik rengi
          float crest = smoothstep(0.62, 0.95, mapN.x * 0.5 + 0.5 + mapN.y * 0.3);
          outgoingLight += vec3(0.5, 0.6, 0.65) * crest * 0.04;`);
    };
    const water = new THREE.Mesh(waterG, waterM); water.receiveShadow = true; scene.add(water);
    // yansıma kamerası (Three.js Reflector yöntemi), su altını kırp
    const mirrorCam = new THREE.PerspectiveCamera(), clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02)];
    const _v = new THREE.Vector3(), _t = new THREE.Vector3(), _r = new THREE.Matrix4(), _cw = new THREE.Vector3(), Nn = new THREE.Vector3(0, 1, 0);
    function renderReflection() {
      _cw.setFromMatrixPosition(cam.matrixWorld);
      _v.copy(_cw).negate().reflect(Nn).negate();
      _r.extractRotation(cam.matrixWorld);
      _t.set(0, 0, -1).applyMatrix4(_r).add(_cw); _t.negate().reflect(Nn).negate();
      mirrorCam.position.copy(_v); mirrorCam.up.set(0, 1, 0).applyMatrix4(_r).reflect(Nn); mirrorCam.lookAt(_t);
      mirrorCam.far = cam.far; mirrorCam.updateMatrixWorld(); mirrorCam.projectionMatrix.copy(cam.projectionMatrix);
      wU.uTexMat.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
      water.visible = false; beams.visible = false;
      renderer.clippingPlanes = clip; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, mirrorCam);
      renderer.setRenderTarget(null); renderer.clippingPlanes = [];
      water.visible = true; beams.visible = true;
    }
    // beton rıhtım (PBR), boyalı kenar
    const frameM = pbr('#9aa0ad', 'concrete', { metalness: 0 }), edgeM = std('#ffc83d', { roughness: 0.45, metalness: 0.1 });
    for (const [w, d, x, z] of [[11.4, 0.7, 0, -5.35], [11.4, 0.7, 0, 5.35], [0.7, 10, -5.35, 0], [0.7, 10, 5.35, 0]]) { const m = box(w, 0.6, d, frameM, x, -0.1, z); m.castShadow = m.receiveShadow = true; scene.add(m) }
    for (const [w, d, x, z] of [[10.04, 0.04, 0, -5.02], [10.04, 0.04, 0, 5.02], [0.04, 10.04, -5.02, 0], [0.04, 10.04, 5.02, 0]]) scene.add(box(w, 0.1, d, edgeM, x, 0.2, z));
    // rıhtım babaları ve şamandıralar
    const bolM = std('#22252e', { roughness: 0.4, metalness: 0.8 });
    for (const [x, z] of [[-5.35, -2], [-5.35, 2], [5.35, -2], [5.35, 2], [-2, 5.35], [2, 5.35], [-2, -5.35], [2, -5.35]]) { const b = cyl(0.09, 0.12, 0.22, bolM, x, 0.31, z, 12); b.castShadow = true; scene.add(b) }
    const buoys = [];
    for (const [x, z, c] of [[-7.2, -6.6, '#e5484d'], [7.4, -6.2, '#2fbf71'], [-7.6, 6.8, '#e5484d'], [7.1, 7.0, '#2fbf71']]) {
      const g0 = new THREE.Group(); g0.position.set(x, 0, z);
      g0.add(cyl(0.28, 0.34, 0.5, std(c, { roughness: 0.5 }), 0, 0.1, 0));
      g0.add(cyl(0.05, 0.05, 0.5, bolM, 0, 0.55, 0, 8));
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), B({ color: c })); lamp.position.y = 0.85; g0.add(lamp);
      g0.traverse(m => { if (m.isMesh) m.castShadow = true }); scene.add(g0); buoys.push({ g: g0, lamp, ph: Math.random() * 6 });
    }
    // hacimsel ışık huzmeleri
    const beams = new THREE.Group(); scene.add(beams);
    const bq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), SUN);
    const beamList = [];
    if (HQ) for (const [x, z, w] of [[-2.8, 1.8, 2.4], [2.2, -1.6, 1.6], [3.6, 3.6, 2.0]]) {
      for (const rot of [0, Math.PI / 2]) {
        const g0 = new THREE.PlaneGeometry(w, 22); g0.translate(0, 11, 0); g0.rotateY(rot);
        const m = new THREE.Mesh(g0, beamMat()); m.quaternion.copy(bq); m.position.set(x, 0, z); m.renderOrder = 5; beams.add(m); beamList.push(m);
      }
    }
    // ızgara
    const gp = [];
    for (let i = 1; i < N; i++) { gp.push(-5, 0.06, i - 5, 5, 0.06, i - 5, i - 5, 0.06, -5, i - 5, 0.06, 5) }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
    scene.add(new THREE.LineSegments(gg, lin(new THREE.LineBasicMaterial({ color: '#dfeeff', transparent: true, opacity: 0.32 }))));
    const lt = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.64), B({ map: labelTex(false), transparent: true })); lt.rotation.x = -Math.PI / 2; lt.position.set(0, 0.215, -5.36); scene.add(lt);
    const ll = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 10), B({ map: labelTex(true), transparent: true })); ll.rotation.x = -Math.PI / 2; ll.position.set(-5.36, 0.215, 0); scene.add(ll);
    // tıklama düzlemi, hover
    const pick = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), B({ visible: false })); pick.rotation.x = -Math.PI / 2; pick.position.y = 0.06; scene.add(pick);
    const hov = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), B({ color: '#ffc83d', transparent: true, opacity: 0.45, depthWrite: false })); hov.rotation.x = -Math.PI / 2; hov.position.y = 0.08; hov.visible = false; scene.add(hov);
    const lastRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.47, 32), B({ color: '#ffffff', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })); lastRing.rotation.x = -Math.PI / 2; lastRing.position.y = 0.09; lastRing.visible = false; scene.add(lastRing);

    const shipLayer = new THREE.Group(), markLayer = new THREE.Group(), fxLayer = new THREE.Group(); scene.add(shipLayer, markLayer, fxLayer);
    let ghost = null, ghostKey = '';
    const shipObjs = new Map(), marks = new Map(), fires = [], smokes = [], fx = [];
    let first = true, state = {}, hover = null, sz = [0, 0], shake = 0;
    const camBase = new THREE.Vector3();

    // kamerayı tahtanın tamamı (çerçeve dahil) ekrana sığacak kadar uzaklaştır
    const corners = [[-5.8, 0, -5.8], [5.8, 0, -5.8], [-5.8, 0, 5.8], [5.8, 0, 5.8], [-5.8, 0.3, -5.8], [5.8, 0.3, -5.8]].map(p => new THREE.Vector3(...p));
    const dir = new THREE.Vector3(0, 1, 0.58).normalize(), look = new THREE.Vector3(0, 0, 0.35);
    function frame() {
      let lo = 6, hi = 60;
      for (let i = 0; i < 22; i++) {
        const d = (lo + hi) / 2; cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const fits = corners.every(p => { const v = p.clone().project(cam); return Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.88 });
        fits ? hi = d : lo = d;
      }
      cam.position.copy(look).addScaledVector(dir, hi); cam.lookAt(look); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); camBase.copy(cam.position);
    }
    function resize() {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h || (w === sz[0] && h === sz[1])) return;
      sz = [w, h]; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = 38;
      dir.set(0, 1, 0.58).normalize(); frame(); if (rt) rt.setSize(Math.round(w * renderer.getPixelRatio() / 2), Math.round(h * renderer.getPixelRatio() / 2));
    }
    const ro = window.ResizeObserver ? new ResizeObserver(resize) : null; ro && ro.observe(el); resize();
    // ekranda görünmeyen tahta çizilmesin (telefonda pil ve ısı için)
    let onScreen = true; const io = window.IntersectionObserver ? new IntersectionObserver(e => { onScreen = e[e.length - 1].isIntersecting }) : null; io && io.observe(el);

    function shipKey(s) { return s.name + JSON.stringify(s.cells) + (s.sunk ? 'x' : '') }
    function placeShip(obj, cells) {
      const vert = cells.length > 1 && cells[0][1] === cells[1][1];
      let r = 0, c = 0; cells.forEach(([a, b]) => { r += a; c += b }); r /= cells.length; c /= cells.length;
      obj.position.set(X(c), obj.userData.base || 0, Z(r)); obj.rotation.y = vert ? -Math.PI / 2 : 0;
    }
    function setShips(ships) {
      const keep = new Set();
      for (const s of ships || []) {
        const key = shipKey(s); keep.add(key);
        if (shipObjs.has(key)) continue;
        const o = buildShip(s.name, s.cells.length); placeShip(o, s.cells);
        o.userData.phase = Math.random() * 6;
        if (s.sunk) {
          if (o.userData.crew) { o.remove(o.userData.crew); o.userData.crew = null }
          o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.42) } });
          if (s.name === 'Sandal') { const sv = survivor(); sv.position.set(0.36, 0, 0.2); o.add(sv); o.userData.surv = sv }
          o.userData.base = (o.userData.base || 0) - 0.26; o.position.y = o.userData.base; o.userData.sunk = true; o.userData.tilt = 0.2;
          if (!first) {
            // batmadan önceki hali (kendi tahtanda görünen gemi) patlamaya kadar kalsın
            const liveKey = shipKey(Object.assign({}, s, { sunk: false })), old = shipObjs.get(liveKey);
            if (old) shipObjs.delete(liveKey);
            sinkFx(o, old, s.cells);
          }
        }
        shipLayer.add(o); shipObjs.set(key, o);
      }
      for (const [k, o] of shipObjs) if (!keep.has(k)) { shipLayer.remove(o); shipObjs.delete(k) }
    }
    /* gemi tamamen bulununca: 1 saniye bekle, sonra her karede sırayla büyük patlama, gemi kararıp batar */
    function sinkFx(o, old, cells) {
      const base1 = o.userData.base, base0 = base1 + 0.26, parts = [];
      o.visible = false; o.userData.base = base0; o.userData.tilt = 0;
      fx.push({ t0: performance.now() / 1000 + 1.0, dur: 2.6,
        start() {
          if (old) shipLayer.remove(old);
          o.visible = true; shake = 0.45;
          opts.onBoom && opts.onBoom('sink');
          cells.forEach(([r, c], i) => parts.push(...blast(X(c), Z(r), i * 0.13)));
        },
        step(f, dt, el) {
          const k = Math.min(1, Math.max(0, (el - 0.25) / 1.8));
          o.userData.base = base0 - 0.26 * k * k; o.userData.tilt = 0.2 * k;
          for (const p of parts) p(el, dt);
        },
        end() { o.userData.base = base1; o.userData.tilt = 0.2; for (const p of parts) p(99, 0) }
      });
    }
    function blast(x, z, delay) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12), B({ color: '#ffe08a', transparent: true, depthWrite: false }));
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), B({ color: '#ffffff', transparent: true, depthWrite: false }));
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.4, 40), B({ color: '#ffd7a0', transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.1, z); ball.position.set(x, 0.35, z); core.position.set(x, 0.4, z);
      const debris = [];
      for (let i = 0; i < 9; i++) {
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.1), B({ color: i % 3 ? '#3a3f55' : '#ff8a3d' }));
        const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 2.5;
        d.userData.v = [Math.cos(a) * sp, 3 + Math.random() * 3, Math.sin(a) * sp]; d.position.set(x, 0.35, z); debris.push(d);
      }
      const all = [ball, core, ring, ...debris]; all.forEach(m => { m.visible = false; fxLayer.add(m) });
      const col = new THREE.Color(), hot = SRGB('#ffe08a'), mid = SRGB('#ff6a1a'), cold = SRGB('#3a2a2a');
      return [(el, dt) => {
        const t = el - delay;
        if (t >= 1.6 || el >= 99) { all.forEach(m => fxLayer.remove(m)); return }
        if (t < 0) return;
        all.forEach(m => m.visible = true);
        const q = Math.min(1, t / 0.7), e = 1 - Math.pow(1 - q, 3);
        ball.scale.setScalar(0.4 + e * 2.6);
        col.copy(hot).lerp(mid, Math.min(1, t / 0.35)); if (t > 0.35) col.lerp(cold, Math.min(1, (t - 0.35) / 0.6));
        ball.material.color.copy(col); ball.material.opacity = Math.max(0, 1 - t / 1.1);
        core.scale.setScalar(0.5 + t * 4); core.material.opacity = Math.max(0, 1 - t / 0.25);
        ring.scale.setScalar(1 + t * 11); ring.material.opacity = Math.max(0, 0.9 - t / 0.6);
        for (const d of debris) {
          const v = d.userData.v; if (d.position.y <= 0.02 && v[1] < 0) { d.visible = false; continue }
          v[1] -= 9.8 * dt; d.position.x += v[0] * dt; d.position.y += v[1] * dt; d.position.z += v[2] * dt; d.rotation.x += 8 * dt; d.rotation.z += 6 * dt;
        }
      }];
    }
    function addFire(x, z) {
      const g = new THREE.Group(); g.position.set(x, 0.2, z);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), B({ color: '#ff6a2a', transparent: true, opacity: 0.55, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = -0.1; g.add(glow);
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 10), B({ color: '#ff7a1a' }));
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 10), B({ color: '#ffd23f' }));
      f1.position.y = 0.2; f2.position.y = 0.17; g.add(f1, f2);
      fires.push({ f1, f2, glow, ph: Math.random() * 6 });
      for (let i = 0; i < 3; i++) {
        const sm = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), B({ color: '#5b6378', transparent: true, opacity: 0.4, depthWrite: false }));
        g.add(sm); smokes.push({ m: sm, ph: i / 3 + Math.random() * 0.2 });
      }
      return g;
    }
    function setShots(recv) {
      for (const k in recv || {}) {
        if (marks.has(k)) continue;
        const [r, c] = k.split(',').map(Number), x = X(c), z = Z(r), hit = recv[k] === 1;
        const g = new THREE.Group();
        if (hit) {
          g.add(cyl(0.07, 0.07, 0.5, S({ color: '#ff5a4f', emissive: '#b3221a', emissiveIntensity: 0.6 }), x, 0.25, z));
          g.add(addFire(x, z));
          if (!first) { splash(r, c, '#ff8a3d', 1.6); opts.onBoom && opts.onBoom(true) }
        } else {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), S({ color: '#f2f3fb' })); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.08, z); g.add(ring);
          g.add(cyl(0.05, 0.05, 0.22, S({ color: '#f2f3fb' }), x, 0.13, z));
          if (!first) { splash(r, c, '#cfe3ff', 1); opts.onBoom && opts.onBoom(false) }
        }
        markLayer.add(g); marks.set(k, g);
      }
      for (const [k, g] of marks) if (!(recv && k in recv)) { markLayer.remove(g); marks.delete(k) }
    }
    function splash(r, c, color, size) {
      const x = X(c), z = Z(r), t0 = performance.now() / 1000;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), B({ color, transparent: true, opacity: 0.9, depthWrite: false })); ball.position.set(x, 0.2, z);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.32, 32), B({ color: '#ffffff', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.07, z);
      fxLayer.add(ball, ring);
      const drops = [];
      for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), B({ color })); d.position.set(x, 0.2, z); d.userData.v = [(Math.random() - 0.5) * 2.4, 2 + Math.random() * 2, (Math.random() - 0.5) * 2.4]; fxLayer.add(d); drops.push(d) }
      fx.push({ t0, dur: 0.9, step(f, dt) {
        ball.scale.setScalar(0.3 + f * size * 1.6); ball.material.opacity = 0.9 * (1 - f);
        ring.scale.setScalar(1 + f * size * 4); ring.material.opacity = 0.8 * (1 - f);
        for (const d of drops) { const v = d.userData.v; v[1] -= 9 * dt; d.position.x += v[0] * dt; d.position.y = Math.max(0.05, d.position.y + v[1] * dt); d.position.z += v[2] * dt }
      }, end() { fxLayer.remove(ball, ring, ...drops) } });
    }
    function setGhost(gh) {
      const k = gh ? gh.len + (gh.vertical ? 'v' : 'h') : '';
      if (k !== ghostKey) {
        if (ghost) scene.remove(ghost);
        ghost = null; ghostKey = k;
        if (gh) {
          ghost = new THREE.Group();
          const m = B({ color: '#5fd38a', transparent: true, opacity: 0.55, depthWrite: false });
          const hull = new THREE.Mesh(hullGeo(gh.len, 0.3, 0.3), m); ghost.add(hull); ghost.userData.mat = m; ghost.visible = false; scene.add(ghost);
        }
      }
      updateHover();
    }
    function updateHover() {
      const gh = state.ghost;
      if (ghost) {
        if (!hover) { ghost.visible = false; return }
        const cells = Array.from({ length: gh.len }, (_, i) => gh.vertical ? [hover[0] + i, hover[1]] : [hover[0], hover[1] + i]);
        ghost.visible = true; ghost.userData.base = -0.1; placeShip(ghost, cells);
        ghost.userData.mat.color.copy(SRGB(gh.valid(hover[0], hover[1]) ? '#5fd38a' : '#ff6b6b'));
        hov.visible = false; return;
      }
      if (state.clickable && hover && !(state.recv && (hover[0] + ',' + hover[1]) in state.recv)) { hov.visible = true; hov.position.x = X(hover[1]); hov.position.z = Z(hover[0]) }
      else hov.visible = false;
    }

    // işaretçi
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function cellAt(e) {
      const rc = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ndc, cam); const hit = ray.intersectObject(pick)[0]; if (!hit) return null;
      const c = Math.floor(hit.point.x + 5), r = Math.floor(hit.point.z + 5);
      return r >= 0 && r < N && c >= 0 && c < N ? [r, c] : null;
    }
    let down = null;
    const cv = renderer.domElement;
    cv.addEventListener('pointermove', e => { const h = cellAt(e); if (String(h) !== String(hover)) { hover = h; updateHover(); opts.onHover && opts.onHover(h) } });
    cv.addEventListener('pointerleave', () => { hover = null; updateHover() });
    cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; hover = cellAt(e); updateHover() });
    cv.addEventListener('pointerup', e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return; down = null;
      const h = cellAt(e); if (h && opts.onCell) opts.onCell(h[0], h[1]);
    });

    const self = {
      update(s) {
        state = s || {};
        setShips(state.ships); setShots(state.recv);
        if (state.last) { lastRing.visible = true; lastRing.position.x = X(state.last.c); lastRing.position.z = Z(state.last.r) } else lastRing.visible = false;
        setGhost(state.ghost || null);
        cv.style.cursor = state.clickable || state.ghost ? 'crosshair' : 'default';
        first = false;
      },
      _scene: () => scene, _dbg() { return { t0: Math.max(0, ...fx.map(e => e.t0)), fx: fx.length, started: fx.filter(e => e.started).length, fxObjs: fxLayer.children.filter(m => m.visible).length, shake: +shake.toFixed(3) } },
      project(r, c) { const v = new THREE.Vector3(X(c), 0.06, Z(r)).project(cam), rc = cv.getBoundingClientRect(); return [rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height] },
      dispose() { live.delete(self); ro && ro.disconnect(); io && io.disconnect(); rt && rt.dispose(); envRT.dispose(); renderer.dispose(); try { renderer.forceContextLoss() } catch (e) {} cv.remove() },
      _frame(t) {
        if (!el.isConnected) { self.dispose(); return }
        if (!el.offsetParent || !onScreen) return;
        resize();
        wU.uTime.value = t;
        beamList.forEach((m, i) => { m.material.uniforms.uTime.value = t; m.material.uniforms.uStr.value = 0.028 + 0.02 * Math.sin(t * 0.35 + i * 1.7) });
        for (const b of buoys) { b.g.position.y = Math.sin(t * 1.3 + b.ph) * 0.06; b.g.rotation.z = Math.sin(t * 0.9 + b.ph) * 0.08; b.lamp.visible = (t + b.ph) % 2 < 0.5 }
        for (const o of shipLayer.children) {
          const p = o.userData.phase; o.position.y = o.userData.base + Math.sin(t * 1.6 + p) * 0.025; o.rotation.x = (o.userData.tilt || 0) + Math.sin(t * 1.2 + p) * 0.025;
          const sv = o.userData.surv; if (sv) { sv.position.y = -o.position.y + Math.sin(t * 1.9 + p) * 0.02; sv.rotation.x = -o.rotation.x }
          const cr = o.userData.crew; if (cr && !o.userData.sunk) cr.rotation.z = Math.sin(t * 1.8 + p) * 0.12;   // kürek çekerken öne arkaya
        }
        if (shake > 0.003) { cam.position.set(camBase.x + (Math.random() - 0.5) * shake, camBase.y, camBase.z + (Math.random() - 0.5) * shake); shake *= 0.9 } else if (shake) { shake = 0; cam.position.copy(camBase) }
        if (ghost) ghost.position.y = -0.1 + Math.sin(t * 3) * 0.03;
        for (const f of fires) { const k = 1 + Math.sin(t * 13 + f.ph) * 0.25; f.f1.scale.set(1, k, 1); f.f2.scale.set(1, 2 - k, 1); f.glow.material.opacity = 0.4 + (k - 1) * 0.8 }
        for (const s of smokes) { const q = (t * 0.45 + s.ph) % 1; s.m.position.set(Math.sin(t + s.ph * 6) * 0.08, 0.45 + q * 1.1, -q * 0.3); s.m.scale.setScalar(0.6 + q * 1.6); s.m.material.opacity = 0.45 * (1 - q) }
        lastRing.material.opacity = 0.5 + Math.sin(t * 5) * 0.4;
        hov.material.opacity = 0.35 + Math.sin(t * 6) * 0.12;
        const now = performance.now() / 1000;
        for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; if (now < e.t0) continue; if (!e.started) { e.started = true; e.start && e.start() } const el = now - e.t0, f = el / e.dur; if (f >= 1) { e.end(); fx.splice(i, 1) } else e.step(f, 1 / 60, el) }
        if (rt) renderReflection();
        renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, cam);
      }
    };
    live.add(self); if (!raf) raf = requestAnimationFrame(tick);
    return self;
  }
  return { ok, create };
})();
