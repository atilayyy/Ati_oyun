/* Amiral Battı — 10x10. Gemiler rastgele ya da elle dizilir (birbirine değmez). Vurursan tekrar atarsın.
   Filo ev sahibince seçilir (her türden 0-10 adet, Sandal dahil); iki tarafın filosu aynıdır. */
const Amiral = (() => {
  const N = 10;
  const TYPES = [['Uçak gemisi', 5], ['Savaş gemisi', 4], ['Kruvazör', 3], ['Denizaltı', 3], ['Muhrip', 2], ['Sandal', 1]];
  const DEFAULT = [1, 1, 1, 1, 1, 0], MAXEACH = 10;
  const FLEET = expand(DEFAULT);
  function expand(counts) { const f = []; TYPES.forEach(([n, l], i) => { for (let j = 0; j < (counts[i] | 0); j++) f.push([n, l]) }); return f }
  const clone = s => JSON.parse(JSON.stringify(s));
  const k = (r, c) => r + ',' + c;
  function randomFleet(fleet, tries) {
    fleet = fleet || FLEET;
    for (let attempt = 0; attempt < (tries || 500); attempt++) {
      const block = new Set(), ships = []; let ok = true;
      for (const [name, len] of fleet) {
        let placed = false;
        for (let t = 0; t < 200 && !placed; t++) {
          const hz = Math.random() < .5, r = Math.floor(Math.random() * (hz ? N : N - len + 1)), c = Math.floor(Math.random() * (hz ? N - len + 1 : N));
          const cells = Array.from({ length: len }, (_, i) => hz ? [r, c + i] : [r + i, c]);
          if (cells.some(([a, b]) => block.has(k(a, b)))) continue;
          for (const [a, b] of cells) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) block.add(k(a + dr, b + dc));
          ships.push({ name, cells }); placed = true;
        }
        if (!placed) { ok = false; break }
      }
      if (ok) return ships;
    }
    return null;
  }
  const fits = fleet => fleet.length > 0 && !!randomFleet(fleet, 300);
  /* Elle dizilen filoyu doğrula: doğru boylar, düz ve bitişik, tahta içinde, gemiler birbirine değmez (çapraz dahil). */
  function validFleet(ships, fleet) {
    fleet = fleet || FLEET;
    if (!Array.isArray(ships) || ships.length !== fleet.length) return null;
    const out = [], occ = new Map();
    for (let i = 0; i < fleet.length; i++) {
      const cells = ships[i] && ships[i].cells;
      if (!Array.isArray(cells) || cells.length !== fleet[i][1]) return null;
      const cs = cells.map(x => [x[0] | 0, x[1] | 0]);
      if (cs.some(([r, c]) => r < 0 || r >= N || c < 0 || c >= N)) return null;
      const hz = cs.every(([r]) => r === cs[0][0]), vt = cs.length > 1 && cs.every(([, c]) => c === cs[0][1]);
      if (!hz && !vt) return null;
      cs.sort((a, b) => hz ? a[1] - b[1] : a[0] - b[0]);
      for (let j = 1; j < cs.length; j++) if ((hz ? cs[j][1] - cs[j - 1][1] : cs[j][0] - cs[j - 1][0]) !== 1) return null;
      for (const [r, c] of cs) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const o = occ.get(k(r + dr, c + dc)); if (o !== undefined && o !== i) return null }
      cs.forEach(([r, c]) => occ.set(k(r, c), i));
      out.push({ name: fleet[i][0], cells: cs });
    }
    return out;
  }
  const sunk = (ship, recv) => ship.cells.every(([r, c]) => recv[k(r, c)] === 1);
  function create(hostId, hostName) { return { phase: 'lobby', hostId, players: [{ id: hostId, name: hostName, online: true, score: 0 }], games: 0, counts: DEFAULT.slice(), fleet: FLEET } }
  function setup(s) {
    s.phase = 'setup'; s.boards = {}; s.winner = null; s.log = [];
    s.fleet = expand(s.counts || DEFAULT);
    for (const p of s.players) s.boards[p.id] = { ships: randomFleet(s.fleet), recv: {}, ready: false };
  }
  function act(s0, pid, a) {
    const s = clone(s0);
    if (typeof Ati !== 'undefined' && Ati.handleMeta(s, pid, a, null, 2)) return s;
    if (!a || typeof a !== 'object') return s;
    const idx = s.players.findIndex(p => p.id === pid); if (idx < 0) return s;
    if (a.type === 'counts' && pid === s.hostId && (s.phase === 'lobby' || s.phase === 'over') && Array.isArray(a.counts) && a.counts.length === TYPES.length) {
      const c = a.counts.map(x => Math.max(0, Math.min(MAXEACH, x | 0))), f = expand(c);
      if (fits(f)) { s.counts = c; s.fleet = f; s.countErr = null } else s.countErr = f.length ? 'Bu kadar gemi tahtaya sığmıyor.' : 'En az bir gemi seçmelisin.';
      return s;
    }
    if (a.type === 'start' && s.players.length === 2 && (s.phase === 'over' || (s.phase === 'lobby' && pid === s.hostId))) { setup(s); return s }
    if (s.phase === 'setup') {
      const b = s.boards[pid];
      if (a.type === 'shuffle' && !b.ready) b.ships = randomFleet(s.fleet);
      if (a.type === 'ready' && !b.ready) {
        if (a.ships) { const f = validFleet(a.ships, s.fleet); if (!f) return s; b.ships = f }
        b.ready = true;
      }
      if (s.players.every(p => s.boards[p.id].ready)) { s.phase = 'play'; s.turn = s.games % 2 }
      return s;
    }
    if (a.type === 'fire' && s.phase === 'play' && idx === s.turn) {
      const r = a.r | 0, c = a.c | 0; if (r < 0 || r >= N || c < 0 || c >= N) return s;
      const opp = s.players[1 - idx].id, ob = s.boards[opp];
      if (ob.recv[k(r, c)] !== undefined) return s;
      const ship = ob.ships.find(sh => sh.cells.some(([a2, b2]) => a2 === r && b2 === c));
      ob.recv[k(r, c)] = ship ? 1 : 0; s.lastShot = { by: idx, r, c, hit: !!ship };
      const who = s.players[idx].name, col = 'ABCDEFGHIJ'[c] + (r + 1);
      if (!ship) { s.log.push(`${who} ${col}: ıska`); s.turn = 1 - idx }
      else if (sunk(ship, ob.recv)) {
        s.log.push(`${who} ${col}: ${ship.name} BATTI!`);
        if (ob.ships.every(sh => sunk(sh, ob.recv))) { s.phase = 'over'; s.winner = idx; s.players[idx].score++; s.games++ }
      } else s.log.push(`${who} ${col}: isabet!`);
      if (s.log.length > 30) s.log.shift();
    }
    return s;
  }
  function view(s, pid) {
    const v = clone(s);
    if (v.boards) for (const id in v.boards) if (id !== pid && v.phase !== 'over') {
      const b = v.boards[id];
      b.ships = b.ships.filter(sh => sunk(sh, b.recv));
      b.left = s.boards[id].ships.filter(sh => !sunk(sh, b.recv)).length;
    }
    return v;
  }
  /* Bilgisayar: avla ve hedefle (isabetin çevresini tarar, çizgiyi takip eder) */
  function bot(v, id) {
    const me = v.players.findIndex(p => p.id === id);
    if (v.phase === 'setup') return v.boards[id].ready ? null : { a: { type: 'ready' }, wait: 1200 };
    if (v.phase !== 'play' || v.turn !== me) return null;
    const ob = v.boards[v.players[1 - me].id], recv = ob.recv;
    const sunkSet = new Set(); for (const sh of ob.ships) for (const [r, c] of sh.cells) sunkSet.add(k(r, c));
    const blocked = new Set(); for (const x of sunkSet) { const [r, c] = x.split(',').map(Number); for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) blocked.add(k(r + dr, c + dc)) }
    const okCell = (r, c) => r >= 0 && r < N && c >= 0 && c < N && recv[k(r, c)] === undefined && !blocked.has(k(r, c));
    const hits = Object.keys(recv).filter(x => recv[x] === 1 && !sunkSet.has(x)).map(x => x.split(',').map(Number));
    const cand = [];
    if (hits.length) {
      // isabetler aynı çizgideyse uçlarını dene
      if (hits.length >= 2 && hits.every(([r]) => r === hits[0][0])) { const r = hits[0][0], cs = hits.map(h => h[1]); cand.push([r, Math.min(...cs) - 1], [r, Math.max(...cs) + 1]) }
      else if (hits.length >= 2 && hits.every(([, c]) => c === hits[0][1])) { const c = hits[0][1], rs = hits.map(h => h[0]); cand.push([Math.min(...rs) - 1, c], [Math.max(...rs) + 1, c]) }
      for (const [r, c] of hits) cand.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
      const ok = cand.filter(([r, c]) => okCell(r, c));
      if (ok.length) { const [r, c] = ok[0]; return { type: 'fire', r, c } }
    }
    // av: kalan en kısa gemiye göre dama deseni, en çok sığma ihtimali olan kare
    const left = (v.fleet || FLEET).map(f => f[1]);
    for (const sh of ob.ships) { const j = left.indexOf(sh.cells.length); if (j >= 0) left.splice(j, 1) }
    if (!left.length) left.push(1);
    const minL = Math.min(...left);
    let best = [], bs = -1;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (!okCell(r, c) || (r + c) % Math.min(minL, 2) !== 0) continue;
      let sc = 0;
      for (const L of left) for (const hz of [0, 1]) for (let o = 0; o < L; o++) {
        let fit = true;
        for (let i = 0; i < L; i++) { const rr = hz ? r : r - o + i, cc = hz ? c - o + i : c; if (!okCell(rr, cc)) { fit = false; break } }
        if (fit) sc++;
      }
      if (sc > bs) { bs = sc; best = [[r, c]] } else if (sc === bs) best.push([r, c]);
    }
    if (!best.length || Math.random() < .25) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (recv[k(r, c)] === undefined) best.push([r, c]);
    const [r, c] = best[Math.floor(Math.random() * best.length)];
    return { type: 'fire', r, c };
  }
  return { create, act, view, bot, maxPlayers: 2, randomFleet, validFleet, expand, FLEET, TYPES, DEFAULT, MAXEACH, N };
})();
if (typeof module !== 'undefined') module.exports = Amiral;
