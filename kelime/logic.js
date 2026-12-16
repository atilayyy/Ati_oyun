/* Kelime Bulmaca oyun mantığı. Herkes aynı gizli kelimeyi bulmaya çalışır; ev sahibinde çalışır. */
const Kelime = (() => {
  const ALPHA = 'abcçdefgğhıijklmnoöprsştuüvyz';
  const maxFor = n => n <= 6 ? 6 : n <= 8 ? 7 : 8;
  const clone = s => JSON.parse(JSON.stringify(s));
  const cache = {};
  let loader = async n => { const r = await fetch('kelimeler/' + n + '.json'); if (!r.ok) throw new Error('liste'); return r.json() };
  async function list(n) {
    if (!cache[n]) { const d = await loader(n); cache[n] = { a: d.a, v: new Set(d.v) } }
    return cache[n];
  }
  function evaluate(g, sec) {
    g = Array.from(g); sec = Array.from(sec);
    const r = Array(sec.length).fill(0), cnt = {};
    sec.forEach((c, i) => { if (g[i] === c) r[i] = 2; else cnt[c] = (cnt[c] || 0) + 1 });
    g.forEach((c, i) => { if (r[i] !== 2 && cnt[c] > 0) { r[i] = 1; cnt[c]-- } });
    return r.join('');
  }
  function create(hostId, hostName) {
    return { phase: 'lobby', hostId, players: [{ id: hostId, name: hostName, online: true, score: 0 }], round: 0, len: 5, log: [] };
  }
  function pointsFor(k, max) { return max + 1 - k }
  /* Düello: tek ortak tahta, oyuncular sırayla tahmin eder, kelimeyi bilen turu alır */
  const duelMax = n => maxFor(n) + 2;
  function duelNext(s) {
    const n = s.players.length;
    for (let k = 1; k <= n; k++) { const p = s.players[(s.turnIdx + k) % n]; if (p.online) { s.turnIdx = (s.turnIdx + k) % n; return } }
  }
  function checkEnd(s) {
    const on = s.players.filter(p => s.boards[p.id]);
    if (on.every(p => s.boards[p.id].done)) finish(s);
  }
  function finish(s) {
    if (s.phase !== 'play') return;
    s.phase = 'roundEnd';
    if (s.setterId) { // sırayla modda bulamayan her oyuncu için seçen +2
      const miss = Object.values(s.boards).filter(b => b.done !== 'solved').length;
      s.setterPts = miss * 2;
      const sp = s.players.find(p => p.id === s.setterId); if (sp) sp.score += s.setterPts;
    }
    s.history = (s.history || []).concat([{ round: s.round, word: s.secret }]).slice(-20);
  }
  function promote(s) {
    if (s.watchers) { for (const x of s.watchers) if (!s.players.find(p => p.id === x.id)) s.players.push({ id: x.id, name: x.name, online: true, score: 0 }); s.watchers = [] }
  }
  async function startRound(s, n, word) {
    let w = word;
    if (!w) {
      const L = await list(n);
      const used = new Set((s.history || []).map(h => h.word));
      for (let k = 0; k < 50; k++) { w = L.a[Math.floor(Math.random() * L.a.length)]; if (!used.has(w)) break }
    }
    promote(s);
    s.round++; s.len = n; s.max = maxFor(n); s.secret = w; s.phase = 'play'; s.first = null; s.setterPts = 0;
    s.boards = {}; for (const p of s.players) if (p.id !== s.setterId) s.boards[p.id] = { rows: [], done: null, pts: 0 };
  }
  async function act(s0, pid, a) {
    const s = clone(s0);
    if (typeof Ati !== 'undefined' && Ati.handleMeta(s, pid, a)) return s;
    if (!a || typeof a !== 'object') return s;
    const isHost = pid === s.hostId;
    if (a.type === 'start' && isHost && s.phase !== 'play') {
      const n = Math.min(10, Math.max(4, a.len | 0 || 5));
      if (a.mode === 'sira' || a.mode === 'rastgele' || a.mode === 'duello') s.mode = a.mode;
      if (s.mode === 'duello') {
        promote(s);
        if (s.players.length < 2) return s;
        s.setterId = null;
        await startRound(s, Math.max(5, n));
        s.max = duelMax(s.len); s.boards = {}; s.shared = []; s.winner = null;
        s.starter = ((s.starter == null ? -1 : s.starter) + 1) % s.players.length; s.turnIdx = s.starter;
        if (!s.players[s.turnIdx].online) duelNext(s);
        return s;
      }
      s.shared = null;
      if (s.mode === 'sira') {
        promote(s);
        if (s.players.length < 2) return s;
        const i = s.players.findIndex(p => p.id === s.setterId);
        s.setterId = s.players[(i + 1) % s.players.length].id;
        s.phase = 'pick'; s.pickErr = null; delete s.secret;
        return s;
      }
      s.setterId = null;
      await startRound(s, n); return s;
    }
    if (a.type === 'setword' && s.phase === 'pick' && pid === s.setterId) {
      const w = String(a.w || '').trim().toLocaleLowerCase('tr'), n = Array.from(w).length;
      if (n < 4 || n > 10 || Array.from(w).some(c => !ALPHA.includes(c))) { s.pickErr = '4 ile 10 harf arası, sadece Türkçe harfler.'; return s }
      const L = await list(n);
      if (!L.v.has(w)) { s.pickErr = 'Bu kelime listede yok, başka bir tane dene.'; return s }
      await startRound(s, n, w); return s;
    }
    if (a.type === 'end' && isHost && s.phase === 'play') { finish(s); return s }
    if (a.type === 'guess' && s.phase === 'play' && s.mode === 'duello' && s.shared) {
      if (s.players[s.turnIdx].id !== pid) return s;
      const w = String(a.w || '').toLocaleLowerCase('tr'), ch = Array.from(w);
      if (ch.length !== s.len || ch.some(c => !ALPHA.includes(c))) return s;
      const L = await list(s.len); if (!L.v.has(w)) return s;
      s.shared.push({ w, r: evaluate(w, s.secret), by: pid });
      if (w === s.secret) { s.winner = pid; s.players.find(p => p.id === pid).score += 1; finish(s) }
      else if (s.shared.length >= s.max) finish(s);
      else duelNext(s);
      return s;
    }
    if (a.type === 'skip' && isHost && s.phase === 'play' && s.shared) { duelNext(s); return s }
    if (a.type === 'guess' && s.phase === 'play') {
      const b = s.boards[pid]; if (!b || b.done) return s;
      const w = String(a.w || '').toLocaleLowerCase('tr');
      const ch = Array.from(w);
      if (ch.length !== s.len || ch.some(c => !ALPHA.includes(c))) return s;
      const L = await list(s.len);
      if (!L.v.has(w)) return s;
      const r = evaluate(w, s.secret);
      b.rows.push({ w, r });
      if (w === s.secret) {
        b.done = 'solved'; b.pts = pointsFor(b.rows.length, s.max);
        if (!s.first) { s.first = pid; b.pts += 2 }
        s.players.find(p => p.id === pid).score += b.pts;
      } else if (b.rows.length >= s.max) b.done = 'out';
      checkEnd(s);
    }
    return s;
  }
  function view(s, pid) {
    const v = clone(s);
    if (v.phase === 'pick') delete v.secret;
    if (v.phase === 'play' && pid !== v.setterId) {
      delete v.secret;
      for (const id in v.boards) if (id !== pid) v.boards[id].rows = v.boards[id].rows.map(r => ({ r: r.r }));
    }
    return v;
  }
  /* Bilgisayar: ipuçlarına uyan kelimelerden birini dener (bazen bir ipucunu gözden kaçırır) */
  function bot(v, id) {
    if (v.phase === 'pick' && v.setterId === id) {
      const n = 5, L = cache[n];
      if (!L) { list(n).catch(() => {}); return { a: { type: 'noop' }, wait: 1200, key: 'yukle' + n } }
      return { a: { type: 'setword', w: L.a[Math.floor(Math.random() * Math.min(L.a.length, 800))] }, wait: 1500 };
    }
    if (v.phase !== 'play') return null;
    let rows;
    if (v.shared) { if (v.players[v.turnIdx].id !== id) return null; rows = v.shared }
    else { const b = v.boards[id]; if (!b || b.done) return null; rows = b.rows }
    const L = cache[v.len];
    if (!L) { list(v.len).catch(() => {}); return { a: { type: 'noop' }, wait: 1200, key: 'yukle' + v.len } }
    const skip = rows.length >= 2 && Math.random() < .35 ? rows.length - 1 : -1;
    const ok = (w, sk) => rows.every((r, i) => i === sk || evaluate(r.w, w) === r.r);
    const tried = new Set(rows.map(r => r.w));
    let cand = L.a.filter(w => !tried.has(w) && ok(w, skip));
    if (!cand.length) cand = L.a.filter(w => !tried.has(w) && ok(w, -1));
    if (!cand.length) cand = L.a.filter(w => !tried.has(w));
    const w = cand[Math.floor(Math.random() * cand.length)];
    return { a: { type: 'guess', w }, wait: 4000 + Math.random() * 6000, key: 'r' + rows.length };
  }
  return { create, act, view, bot, evaluate, maxFor, list, ALPHA, setLoader: f => loader = f };
})();
if (typeof module !== 'undefined') module.exports = Kelime;
