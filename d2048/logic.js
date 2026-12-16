/* 2048 Düellosu odası — herkes kendi cihazında aynı tohumla (aynı rastgele taş dizisiyle) oynar,
   puanını, en büyük taşını ve tahtasını ev sahibine bildirir. Herkes bitince ya da süre dolunca en yüksek puan kazanır. */
const D2048 = (() => {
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
        for (const p of s.players) s.res[p.id] = { score: 0, over: false, b: [], n: 0, max: 2 };
        s.phase = 'play'; return s;
      }
    }
    if (a.type === 'report' && s.phase === 'play' && s.res[pid] && a.game === s.game) {
      const r = s.res[pid];
      if (Number.isFinite(a.score) && a.score >= r.score) r.score = Math.floor(a.score);
      if (Array.isArray(a.b) && a.b.length === 16 && a.b.every(x => Number.isInteger(x) && x >= 0 && x <= 131072)) r.b = a.b;
      if (Number.isFinite(a.n)) r.n = a.n | 0;
      if (Number.isFinite(a.max)) r.max = Math.max(r.max, a.max | 0);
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
  /* Bilgisayar: aynı tohumla kendi oyununu oynar; her hamlede 4 yönü dener, boş kare ve köşe düzenine bakar */
  const ENG = () => (typeof E2048 !== 'undefined' ? E2048 : require('./engine.js'));
  function grade(E, g) {
    const b = E.grid(g); let sc = b.filter(x => !x).length * 12;
    const mx = Math.max(...b); if ([0, 3, 12, 15].some(i => b[i] === mx)) sc += mx / 4;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const a = b[r * 4 + c], d = b[r * 4 + c + 1]; if (a && d) sc -= Math.abs(Math.log2(a) - Math.log2(d)) * 3 }
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) { const a = b[r * 4 + c], d = b[r * 4 + c + 4]; if (a && d) sc -= Math.abs(Math.log2(a) - Math.log2(d)) * 3 }
    return sc;
  }
  function bot(v, id, mem) {
    if (v.phase !== 'play' || !v.res[id] || v.res[id].over) return null;
    const E = ENG();
    if (mem.game !== v.game) { mem.game = v.game; mem.g = E.create(v.seed); mem.next = null }
    const r = v.res[id], g = mem.g;
    if (mem.next && r.n < mem.next.n) return mem.out;
    const rep = (over, wait) => { mem.next = { n: over ? 1e9 : g.moves }; mem.out = { a: { type: 'report', game: v.game, score: g.score, b: E.grid(g), n: g.moves, max: g.max, over }, wait, key: 'n' + g.moves + over }; return mem.out };
    if (v.wait > 0) return { a: { type: 'noop' }, wait: v.wait + 300, key: 'bekle' + v.game };
    if (v.left != null && v.left <= 0) return rep(true, 200);
    let best = null, bs = -1e9;
    for (const d of ['L', 'U', 'R', 'D']) {
      const t = JSON.parse(JSON.stringify(g)); const m = E.move(t, d); if (!m) continue;
      const sc = m.gain + grade(E, t) + Math.random() * 25;
      if (sc > bs) { bs = sc; best = d }
    }
    if (!best) return rep(true, 300);
    E.move(g, best);
    return rep(g.over, 350 + Math.random() * 400);
  }
  return { create, act, view, bot, maxPlayers: 8, DURS, COUNT };
})();
if (typeof module !== 'undefined') module.exports = D2048;
