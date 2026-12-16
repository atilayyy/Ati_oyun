/* Dört Bağla — 7 sütun, 6 satır. Taşını bir sütuna bırak, yan yana / üst üste / çapraz 4 yapan kazanır. */
const DortBagla = (() => {
  const W = 7, H = 6;
  const clone = s => JSON.parse(JSON.stringify(s));
  function create(hostId, hostName) { return { phase: 'lobby', hostId, players: [{ id: hostId, name: hostName, online: true, score: 0 }], games: 0 } }
  function newBoard(s) {
    s.board = Array.from({ length: H }, () => Array(W).fill(-1));
    s.first = s.games % 2; s.turn = s.first; s.winner = null; s.line = null; s.last = null; s.phase = 'play';
  }
  function findLine(b, r, c, who) {
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cells = [[r, c]];
      for (const sgn of [1, -1]) {
        let rr = r + dr * sgn, cc = c + dc * sgn;
        while (rr >= 0 && rr < H && cc >= 0 && cc < W && b[rr][cc] === who) { cells.push([rr, cc]); rr += dr * sgn; cc += dc * sgn }
      }
      if (cells.length >= 4) return cells;
    }
    return null;
  }
  function act(s0, pid, a) {
    const s = clone(s0);
    if (typeof Ati !== 'undefined' && Ati.handleMeta(s, pid, a, null, 2)) return s;
    if (!a || typeof a !== 'object') return s;
    const idx = s.players.findIndex(p => p.id === pid);
    if (a.type === 'start' && s.phase !== 'play' && s.players.length === 2 && (pid === s.hostId || s.phase === 'over')) { newBoard(s); return s }
    if (a.type === 'drop' && s.phase === 'play' && idx === s.turn) {
      const c = a.col | 0; if (c < 0 || c >= W) return s;
      let r = H - 1; while (r >= 0 && s.board[r][c] !== -1) r--;
      if (r < 0) return s;
      s.board[r][c] = idx; s.last = [r, c];
      const line = findLine(s.board, r, c, idx);
      if (line) { s.winner = idx; s.line = line; s.players[idx].score++; s.phase = 'over'; s.games++ }
      else if (s.board[0].every(x => x !== -1)) { s.winner = -1; s.phase = 'over'; s.games++ }
      else s.turn = 1 - idx;
    }
    return s;
  }
  /* Bilgisayar: kazanan hamle > rakibin kazancını kes > sınırlı derinlikte minimax (ara sıra hata yapar). */
  function drops(b) { const out = []; for (const c of [3, 2, 4, 1, 5, 0, 6]) if (b[0][c] === -1) out.push(c); return out }
  function put(b, c, who) { let r = H - 1; while (b[r][c] !== -1) r--; b[r][c] = who; return r }
  function evalB(b, me) {
    let sc = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const er = r + 3 * dr, ec = c + 3 * dc; if (er < 0 || er >= H || ec < 0 || ec >= W) continue;
      let m = 0, o = 0; for (let i = 0; i < 4; i++) { const x = b[r + i * dr][c + i * dc]; if (x === me) m++; else if (x !== -1) o++ }
      if (m && !o) sc += [0, 1, 5, 40][m]; else if (o && !m) sc -= [0, 1, 6, 50][o];
    }
    for (let r = 0; r < H; r++) { if (b[r][3] === me) sc += 3; else if (b[r][3] !== -1) sc -= 3 }
    return sc;
  }
  function mm(b, d, who, me, al, be) {
    const cs = drops(b); if (!cs.length) return 0;
    if (d === 0) return evalB(b, me);
    let best = who === me ? -1e9 : 1e9;
    for (const c of cs) {
      const r = put(b, c, who), win = findLine(b, r, c, who);
      const v = win ? (who === me ? 1e6 + d : -1e6 - d) : mm(b, d - 1, 1 - who, me, al, be);
      b[r][c] = -1;
      if (who === me) { best = Math.max(best, v); al = Math.max(al, v) } else { best = Math.min(best, v); be = Math.min(be, v) }
      if (al >= be) break;
    }
    return best;
  }
  function bot(v, id) {
    const me = v.players.findIndex(p => p.id === id);
    if (v.phase !== 'play' || v.turn !== me) return null;
    const b = v.board.map(r => r.slice()), cs = drops(b);
    let best = null, bv = -1e9;
    for (const c of cs) {
      const r = put(b, c, me);
      const val = findLine(b, r, c, me) ? 1e7 : mm(b, 4, 1 - me, me, -1e9, 1e9) + Math.random() * 8;
      b[r][c] = -1;
      if (val > bv) { bv = val; best = c }
    }
    if (Math.random() < .08) best = cs[Math.floor(Math.random() * cs.length)];
    return { type: 'drop', col: best };
  }
  return { create, act, view: s => s, bot, maxPlayers: 2, W, H, findLine };
})();
if (typeof module !== 'undefined') module.exports = DortBagla;
