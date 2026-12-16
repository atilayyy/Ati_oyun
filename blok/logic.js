/* Blok Patlat odası — herkes kendi cihazında aynı tohumla oynar, puanını ve tahtasını ev sahibine bildirir.
   Herkesin oyunu bitince (ya da süre dolunca) en yüksek puan kazanır. */
const Blok = (() => {
  const DURS = [0, 120000, 180000, 300000], COUNT = 4000;
  const clone = s => JSON.parse(JSON.stringify(s));
  function create(hostId, hostName) { return { phase: 'lobby', hostId, players: [{ id: hostId, name: hostName, online: true, score: 0 }], dur: 0, game: 0 } }
  function finish(s) {
    if (s.phase !== 'play') return;
    s.phase = 'over';
    const ids = Object.keys(s.res), best = Math.max(...ids.map(id => s.res[id].score));
    s.winners = ids.filter(id => s.res[id].score === best);
    for (const p of s.players) if (s.winners.includes(p.id)) p.score += 1;
  }
  function allDone(s) { return s.players.every(p => !s.res[p.id] || s.res[p.id].over || !p.online) }
  function act(s0, pid, a) {
    const s = clone(s0);
    if (typeof Ati !== 'undefined' && Ati.handleMeta(s, pid, a, null, 8)) return s;
    if (!a || typeof a !== 'object') return s;
    const isHost = pid === s.hostId;
    if (isHost && (s.phase === 'lobby' || s.phase === 'over')) {
      if (a.type === 'opts' && DURS.includes(a.dur)) { s.dur = a.dur; return s }
      if (a.type === 'start') {
        if (s.watchers) { for (const x of s.watchers) if (!s.players.find(p => p.id === x.id) && s.players.length < 8) s.players.push({ id: x.id, name: x.name, online: true, score: 0 }); s.watchers = [] }
        s.seed = Math.floor(Math.random() * 4294967296); s.game++;
        s.startAt = Date.now() + COUNT; s.res = {}; s.winners = null;
        for (const p of s.players) s.res[p.id] = { score: 0, over: false, b: '', n: 0, combo: 0 };
        s.phase = 'play'; return s;
      }
    }
    if (a.type === 'report' && s.phase === 'play' && s.res[pid] && a.game === s.game) {
      const r = s.res[pid];
      if (Number.isFinite(a.score) && a.score >= r.score) r.score = Math.floor(a.score);
      if (typeof a.b === 'string' && a.b.length === 64) r.b = a.b.replace(/[^0-7]/g, '0');
      if (Number.isFinite(a.n)) r.n = a.n | 0;
      if (Number.isFinite(a.combo)) r.combo = Math.max(r.combo, a.combo | 0);
      if (a.over) r.over = true;
      if (allDone(s)) finish(s);
      return s;
    }
    if (a.type === 'timeup' && isHost && s.phase === 'play' && s.dur && Date.now() >= s.startAt + s.dur + 1500) { finish(s); return s }
    if (a.type === 'end' && isHost && s.phase === 'play') { finish(s); return s }
    return s;
  }
  function view(s, pid) {
    const v = clone(s);
    if (v.phase === 'play') { v.wait = s.startAt - Date.now(); v.left = s.dur ? s.startAt + s.dur - Date.now() : null }
    delete v.startAt;
    return v;
  }
  /* Bilgisayar: aynı tohumla kendi tahtasını oynar; satır/sütun patlatmayı ve boşluk bırakmamayı sever */
  const ENG = () => (typeof BlokEngine !== 'undefined' ? BlokEngine : require('./engine.js'));
  function holes(b) {
    let h = 0;
    for (let i = 0; i < 64; i++) if (!b[i]) { const r = i >> 3, c = i & 7; let n = 0, f = 0; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const R = r + dr, C = c + dc; if (R < 0 || C < 0 || R > 7 || C > 7) continue; n++; if (b[R * 8 + C]) f++ } if (f === n) h++ }
    return h;
  }
  let BIG = null;
  function roomy(E, g) {
    if (!BIG) { const key = cs => JSON.stringify(cs); const want = [[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]], [[0,0],[0,1],[0,2],[0,3],[0,4]], [[0,0],[1,0],[2,0],[3,0],[4,0]]].map(key); BIG = E.SHAPES.map((cs, i) => want.includes(key(cs)) ? i : -1).filter(i => i >= 0) }
    let n = 0; for (const sh of BIG) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (E.fits(g, sh, r, c)) n++;
    return Math.min(n, 30) * 1.5;
  }
  function bot(v, id, mem) {
    if (v.phase !== 'play' || !v.res[id] || v.res[id].over) return null;
    const E = ENG();
    if (mem.game !== v.game) { mem.game = v.game; mem.g = E.create(v.seed); mem.next = null }
    const r = v.res[id], g = mem.g;
    if (mem.next && r.n < mem.next.n) return mem.out;
    const rep = (over, wait) => { mem.next = { n: over ? 1e9 : g.moves }; mem.out = { a: { type: 'report', game: v.game, score: g.score, b: g.board.join(''), n: g.moves, combo: g.best, over }, wait, key: 'n' + g.moves + over }; return mem.out };
    if (v.wait > 0) return { a: { type: 'noop' }, wait: v.wait + 300, key: 'bekle' + v.game };
    if (v.left != null && v.left <= 0) return rep(true, 200);
    let best = null, bs = -1e9;
    g.tray.forEach((p, slot) => {
      if (!p) return;
      for (let rr = 0; rr < 8; rr++) for (let cc = 0; cc < 8; cc++) {
        if (!E.fits(g, p.s, rr, cc)) continue;
        const t = JSON.parse(JSON.stringify(g)), res = E.place(t, slot, rr, cc);
        let sc = res.gain * 3 - holes(t.board) * 8 + roomy(E, t) + Math.random() * 2;
        for (const q of t.tray) if (q && !E.anyFit(t, q.s)) sc -= 300;
        if (t.over) sc -= 1000;
        if (sc > bs) { bs = sc; best = [slot, rr, cc] }
      }
    });
    if (!best) return rep(true, 300);
    E.place(g, ...best);
    return rep(g.over, 1400 + Math.random() * 1600);
  }
  return { create, act, view, bot, maxPlayers: 8, DURS, COUNT };
})();
if (typeof module !== 'undefined') module.exports = Blok;
