/* Harita Tahmini — Google Earth benzeri 3D dünya (CesiumJS + Esri uydu görüntüsü, yazısız).
   Cesium sadece bu görünüm seçilince yüklenir. Yüklenemezse oyun düz haritayla devam eder. */
const HaritaGlobe = (() => {
  const VER = '1.124.0', BASE = `https://cdn.jsdelivr.net/npm/cesium@${VER}/Build/Cesium/`;
  let loading = null;
  function load() {
    if (window.Cesium) return Promise.resolve(window.Cesium);
    if (loading) return loading;
    window.CESIUM_BASE_URL = BASE;
    loading = new Promise((res, rej) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = BASE + 'Widgets/widgets.css'; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = BASE + 'Cesium.js';
      s.onload = () => window.Cesium ? res(window.Cesium) : rej(new Error('Cesium yok'));
      s.onerror = () => { loading = null; rej(new Error('Cesium yüklenemedi')) };
      document.head.appendChild(s);
    });
    return loading;
  }
  const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch (e) { return false } })();

  // svg yollarını (veri.js) enlem/boylam çizgilerine çevir
  function pathToLines(d, m) {
    const out = []; let cur = null;
    const re = /([MLZ])\s*(-?[\d.]+)?[ ,]?(-?[\d.]+)?/g; let t;
    while ((t = re.exec(d))) {
      if (t[1] === 'Z') { if (cur && cur.length > 2) cur.push(cur[0], cur[1]); continue }
      const x = +t[2], y = +t[3]; if (isNaN(x)) continue;
      const lon = x / (m.k * m.cosf) + m.box[0], lat = m.box[3] - y / m.k;
      if (t[1] === 'M') { if (cur && cur.length >= 4) out.push(cur); cur = [] }
      if (cur && cur.length >= 2 && Math.abs(cur[cur.length - 2] - lon) > 180) { out.push(cur); cur = [] }
      cur.push(lon, lat);
    }
    if (cur && cur.length >= 4) out.push(cur);
    return out;
  }
  const pinImg = {};
  function pin(color, big) {
    const k = color + big; if (pinImg[k]) return pinImg[k];
    const r = big ? 15 : 12, W = r * 2 + 6, H = r * 3 + 8, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
    const c = cv.getContext('2d'); c.scale(2, 2);
    c.beginPath(); c.moveTo(W / 2, H - 2); c.bezierCurveTo(W / 2 - r * 0.4, H - r * 0.9, 3, r * 1.6, 3, r + 3); c.arc(W / 2, r + 3, r, Math.PI, 0); c.bezierCurveTo(W - 3, r * 1.6, W / 2 + r * 0.4, H - r * 0.9, W / 2, H - 2);
    c.fillStyle = color; c.strokeStyle = '#0d1126'; c.lineWidth = 2; c.fill(); c.stroke();
    c.beginPath(); c.arc(W / 2, r + 3, r * 0.38, 0, 7); c.fillStyle = '#0d1126'; c.fill();
    return pinImg[k] = cv;
  }

  async function create(el, opts) {
    const C = await load();
    const viewer = new C.Viewer(el, {
      baseLayer: false, baseLayerPicker: false, geocoder: false, homeButton: false, sceneModePicker: false, navigationHelpButton: false,
      animation: false, timeline: false, fullscreenButton: false, infoBox: false, selectionIndicator: false, scene3DOnly: true,
      requestRenderMode: true, maximumRenderTimeChange: Infinity, msaaSamples: 4
    });
    const imagery = new C.UrlTemplateImageryProvider({
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      maximumLevel: 18, credit: new C.Credit('Uydu görüntüsü: Esri, Maxar, Earthstar Geographics, GIS User Community')
    });
    viewer.imageryLayers.addImageryProvider(imagery);
    const sc = viewer.scene, g = sc.globe;
    g.enableLighting = false; g.showGroundAtmosphere = true; g.baseColor = C.Color.fromCssColorString('#0b2440');
    sc.skyAtmosphere.show = true; sc.fog.enabled = true; sc.highDynamicRange = false;
    g.maximumScreenSpaceError = 1.6; g.tileCacheSize = 200;
    const ctl = sc.screenSpaceCameraController; ctl.minimumZoomDistance = 1500; ctl.maximumZoomDistance = 2.6e7;
    viewer.cesiumWidget.creditContainer.style.cssText += ';font-size:10px;opacity:.75';

    // sınırlar
    const lines = sc.primitives.add(new C.PolylineCollection());
    let bordersFor = null;
    function borders(mode) {
      if (bordersFor === mode) return; bordersFor = mode; lines.removeAll();
      const m = HARITA[mode];
      const add = (d, col, w) => { for (const l of pathToLines(d, m)) lines.add({ positions: C.Cartesian3.fromDegreesArray(l), width: w, material: C.Material.fromType('Color', { color: col }) }) };
      add(m.others, C.Color.WHITE.withAlpha(0.45), 1);
      add(m.turkey, C.Color.fromCssColorString('#ffd54a').withAlpha(0.95), 2);
      sc.requestRender();
    }
    // dokunma: işaret koy
    const h = new C.ScreenSpaceEventHandler(sc.canvas);
    h.setInputAction(e => {
      if (!opts.canPick || !opts.canPick()) return;
      const p = viewer.camera.pickEllipsoid(e.position, g.ellipsoid); if (!p) return;
      const cg = C.Cartographic.fromCartesian(p);
      opts.onPick({ lat: C.Math.toDegrees(cg.latitude), lon: C.Math.toDegrees(cg.longitude) });
    }, C.ScreenSpaceEventType.LEFT_CLICK);

    function home(mode, fly) {
      const dest = mode === 'tr' ? C.Rectangle.fromDegrees(25.5, 35.2, 45, 42.6) : C.Cartesian3.fromDegrees(25, 25, 1.9e7);
      if (fly) viewer.camera.flyTo({ destination: dest, duration: 1.2 }); else viewer.camera.setView({ destination: dest });
      sc.requestRender();
    }
    function marks(list, segs) {
      viewer.entities.removeAll();
      for (const m of list) viewer.entities.add({
        position: C.Cartesian3.fromDegrees(m.lon, m.lat),
        billboard: { image: pin(m.color, m.big), verticalOrigin: C.VerticalOrigin.BOTTOM, scale: 0.5, disableDepthTestDistance: Number.POSITIVE_INFINITY },
        label: m.label ? { text: m.label, font: `800 ${m.big ? 15 : 13}px Nunito, sans-serif`, fillColor: C.Color.WHITE, outlineColor: C.Color.fromCssColorString('#0d1126'), outlineWidth: 4,
          style: C.LabelStyle.FILL_AND_OUTLINE, verticalOrigin: C.VerticalOrigin.BOTTOM, pixelOffset: new C.Cartesian2(0, m.big ? -30 : -25), disableDepthTestDistance: Number.POSITIVE_INFINITY } : undefined
      });
      for (const s of segs || []) viewer.entities.add({ polyline: { positions: C.Cartesian3.fromDegreesArray([s.a.lon, s.a.lat, s.b.lon, s.b.lat]), width: 2.5, arcType: C.ArcType.GEODESIC,
        material: new C.PolylineDashMaterialProperty({ color: C.Color.fromCssColorString(s.color), dashLength: 14 }) } });
      sc.requestRender();
    }
    function fit(points) {
      if (!points.length) return;
      if (points.length === 1) { viewer.camera.flyTo({ destination: C.Cartesian3.fromDegrees(points[0].lon, points[0].lat, 9e5), duration: 1.4 }); return }
      const r = C.Rectangle.fromCartographicArray(points.map(p => C.Cartographic.fromDegrees(p.lon, p.lat)));
      const pad = Math.max(0.025, (r.east - r.west) * 0.3, (r.north - r.south) * 0.3);
      r.west -= pad; r.east += pad; r.south = Math.max(-1.5, r.south - pad); r.north = Math.min(1.5, r.north + pad);
      viewer.camera.flyTo({ destination: r, duration: 1.6 });
    }
    return { el, viewer, borders, home, marks, fit, destroy() { h.destroy(); viewer.destroy() } };
  }
  return { create, load, ok: webgl };
})();
