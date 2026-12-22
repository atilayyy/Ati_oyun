/* Köşk Cinayeti — Cluedo'nun klasik kurallarıyla hayran uyarlaması. 2-6 oyuncu (bilgisayarlar dahil).
   Zarfta 1 şüpheli + 1 silah + 1 oda. Zarla yürü, odaya gir, o odada tahmin et; sıradakiler kart göstererek çürütür.
   Suçlamada yanılan oyundan çıkar ama kart göstermeye devam eder. */
const Kosk = (() => {
  const SUS = [
    { id: 'leyla', n: 'Leyla Hanım', c: '#e5484d', start: [24, 7] },
    { id: 'rustem', n: 'Albay Rüstem', c: '#f5c518', start: [17, 0] },
    { id: 'cemil', n: 'Avukat Cemil', c: '#2fbf71', start: [0, 7] },
    { id: 'saniye', n: 'Dadı Saniye', c: '#f2f3fb', start: [0, 16] },
    { id: 'kenan', n: 'Profesör Kenan', c: '#9b5de5', start: [6, 23] },
    { id: 'nermin', n: 'Doktor Nermin', c: '#3b82f6', start: [19, 23] }
  ];
  const WEP = [
    { id: 'samdan', n: 'Şamdan', i: '🕯️' }, { id: 'hancer', n: 'Hançer', i: '🗡️' }, { id: 'boru', n: 'Kurşun Boru', i: '🔩' },
    { id: 'tabanca', n: 'Tabanca', i: '🔫' }, { id: 'ip', n: 'İp', i: '🪢' }, { id: 'anahtar', n: 'İngiliz Anahtarı', i: '🔧' }
  ];
  const ROOMS = [
    { id: 'K', n: 'Mutfak', de: 'Mutfakta', e: 'Mutfağa' }, { id: 'B', n: 'Balo Salonu', de: 'Balo Salonunda', e: 'Balo Salonuna' },
    { id: 'C', n: 'Kış Bahçesi', de: 'Kış Bahçesinde', e: 'Kış Bahçesine' }, { id: 'Y', n: 'Yemek Salonu', de: 'Yemek Salonunda', e: 'Yemek Salonuna' },
    { id: 'A', n: 'Bilardo Odası', de: 'Bilardo Odasında', e: 'Bilardo Odasına' }, { id: 'U', n: 'Kütüphane', de: 'Kütüphanede', e: 'Kütüphaneye' },
    { id: 'O', n: 'Oturma Odası', de: 'Oturma Odasında', e: 'Oturma Odasına' }, { id: 'H', n: 'Hol', de: 'Holde', e: 'Hole' },
    { id: 'S', n: 'Çalışma Odası', de: 'Çalışma Odasında', e: 'Çalışma Odasına' }
  ];
  // 24 sütun × 25 satır. '.' koridor, '#' dışarı, 'X' merdiven (girilmez), harfler oda.
  const MAP = [
    '#######.########.#######',
    'KKKKKK..BBBBBBBB..CCCCCC',
    'KKKKKK..BBBBBBBB..CCCCCC',
    'KKKKKK..BBBBBBBB..CCCCCC',
    'KKKKKK..BBBBBBBB..CCCCCC',
    'KKKKKK..BBBBBBBB..CCCCCC',
    'KKKKKK..BBBBBBBB........',
    '........BBBBBBBB........',
    '..................AAAAAA',
    'YYYYYYYY..........AAAAAA',
    'YYYYYYYY..XXXXX...AAAAAA',
    'YYYYYYYY..XXXXX...AAAAAA',
    'YYYYYYYY..XXXXX...AAAAAA',
    'YYYYYYYY..XXXXX.........',
    'YYYYYYYY..XXXXX..UUUUUUU',
    'YYYYYYYY..XXXXX..UUUUUUU',
    '..........XXXXX..UUUUUUU',
    '.................UUUUUUU',
    '.........HHHHHH..UUUUUUU',
    'OOOOOOO..HHHHHH.........',
    'OOOOOOO..HHHHHH.........',
    'OOOOOOO..HHHHHH..SSSSSSS',
    'OOOOOOO..HHHHHH..SSSSSSS',
    'OOOOOOO..HHHHHH..SSSSSSS',
    'OOOOOOO.#HHHHHH#.SSSSSSS'
  ];
  const W = 24, H = 25;
  // kapı: koridordaki karesi → oda
  const DOORS = [
    [7, 4, 'K'], [8, 9, 'B'], [8, 14, 'B'], [4, 7, 'B'], [4, 16, 'B'], [6, 19, 'C'],
    [8, 6, 'Y'], [12, 8, 'Y'], [9, 17, 'A'], [13, 19, 'A'], [16, 16, 'U'], [13, 20, 'U'],
    [18, 5, 'O'], [17, 11, 'H'], [17, 12, 'H'], [21, 15, 'H'], [20, 18, 'S']
  ];
  // İpucu kartları: zarlardan biri 1 gelirse çekilir, herkes görür
  const CLUES = [
    { k: 'oda', n: 'Kestirme Yol', t: 'Bu tur istersen zar yerine köşkteki herhangi bir odaya gidebilirsin.' },
    { k: 'zar', n: 'Hızlı Adımlar', t: 'Zarına 6 adım eklenir.' },
    { k: 'bak', n: 'Anahtar Deliği', t: 'Bir oyuncu seç; elinden rastgele bir kartı gizlice görürsün.' },
    { k: 'ac', n: 'İfşa', t: 'Bir oyuncu seç; elinden rastgele bir kart herkese açılır.' }
  ];
  const CLUEDECK = ['oda', 'oda', 'oda', 'oda', 'zar', 'zar', 'zar', 'zar', 'bak', 'bak', 'bak', 'ac', 'ac', 'ac'];
  const PASS = { K: 'S', S: 'K', C: 'O', O: 'C' };
  const ALL = [...SUS.map(x => x.id), ...WEP.map(x => x.id), ...ROOMS.map(x => x.id)];
  const CAT = id => SUS.some(x => x.id === id) ? 'sus' : WEP.some(x => x.id === id) ? 'wep' : 'room';
  const DE = id => ROOMS.find(x => x.id === id).de, E = id => ROOMS.find(x => x.id === id).e;
  const NAME = id => (SUS.find(x => x.id === id) || WEP.find(x => x.id === id) || ROOMS.find(x => x.id === id) || {}).n || id;
  const corridor = (r, c) => r >= 0 && r < H && c >= 0 && c < W && MAP[r][c] === '.';
  const key = (r, c) => r + ',' + c;

  const clone = s => JSON.parse(JSON.stringify(s));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const P = (s, id) => s.players.find(p => p.id === id);
  const nm = (s, id) => (P(s, id) || {}).name || '?';
  const cur = s => s.order[s.turn];
  const charOf = (s, pid) => s.char[pid];
  const pidOf = (s, sid) => Object.keys(s.char).find(p => s.char[p] === sid && s.order.includes(p));
  function log(s, m) { s.log.push(m); if (s.log.length > 80) s.log.shift() }

  function create(hostId, hostName) { return { phase: 'lobby', hostId, players: [{ id: hostId, name: hostName, online: true, score: 0 }], char: {}, log: [], gameNo: 0 } }

  function startGame(s) {
    const taken = new Set(s.players.map(p => s.char[p.id]).filter(Boolean));
    for (const p of s.players) if (!s.char[p.id] || !SUS.some(x => x.id === s.char[p.id])) {
      const free = shuffle(SUS.filter(x => !taken.has(x.id)))[0]; s.char[p.id] = free.id; taken.add(free.id);
    }
    for (const k of Object.keys(s.char)) if (!P(s, k)) delete s.char[k];
    s.order = s.players.map(p => p.id).sort((a, b) => SUS.findIndex(x => x.id === s.char[a]) - SUS.findIndex(x => x.id === s.char[b]));
    const sus = shuffle(SUS.map(x => x.id)), wep = shuffle(WEP.map(x => x.id)), rooms = shuffle(ROOMS.map(x => x.id));
    s.env = { sus: sus[0], wep: wep[0], room: rooms[0] };
    const rest = shuffle([...sus.slice(1), ...wep.slice(1), ...rooms.slice(1)]);
    s.hands = {}; s.order.forEach(id => s.hands[id] = []);
    rest.forEach((c, i) => s.hands[s.order[i % s.order.length]].push(c));
    s.pos = {}; SUS.forEach(x => s.pos[x.id] = { r: x.start[0], c: x.start[1] });
    const wr = shuffle(ROOMS.map(x => x.id)); s.wpos = {}; WEP.forEach((w, i) => s.wpos[w.id] = wr[i]);
    s.turn = 0; s.out = {}; s.summoned = {}; s.shown = {}; s.order.forEach(id => s.shown[id] = []);
    s.hist = []; s.sugg = null; s.lastShow = null; s.accRes = {}; s.winner = null; s.dice = null; s.reach = null;
    s.clueDeck = shuffle(CLUEDECK); s.clue = null; s.revealed = [];
    s.phase = 'play'; s.gameNo = (s.gameNo || 0) + 1; s.log = [];
    log(s, `Cinayet işlendi! Zarfta bir şüpheli, bir silah ve bir oda var. ${nm(s, cur(s))} başlıyor.`);
    beginTurn(s);
  }
  function roomOf(s, sid) { return s.pos[sid].room || null }
  function beginTurn(s) {
    const sid = charOf(s, cur(s));
    s.sub = 'start'; s.dice = null; s.reach = null; s.startRoom = roomOf(s, sid); s.lastShow = s.lastShow; s.sugged = false;
  }
  function nextTurn(s) {
    const sid = charOf(s, cur(s)); delete s.summoned[sid];
    if (s.order.every(id => s.out[id])) return;
    do { s.turn = (s.turn + 1) % s.order.length } while (s.out[cur(s)]);
    beginTurn(s);
    log(s, `— ${nm(s, cur(s))} sırası.`);
  }

  /* hareket: ulaşılabilecek koridor kareleri ve odalar */
  function reachable(s, sid, steps) {
    const occ = new Set(); for (const x of SUS) if (x.id !== sid && !s.pos[x.id].room) occ.add(key(s.pos[x.id].r, s.pos[x.id].c));
    const dist = new Map(), q = [];
    const p = s.pos[sid];
    if (p.room) { for (const [r, c, rm] of DOORS) if (rm === p.room && !occ.has(key(r, c)) && !dist.has(key(r, c))) { dist.set(key(r, c), 1); q.push([r, c]) } }
    else { dist.set(key(p.r, p.c), 0); q.push([p.r, p.c]) }
    while (q.length) {
      const [r, c] = q.shift(), d = dist.get(key(r, c)); if (d >= steps) continue;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const R = r + dr, C = c + dc, k = key(R, C);
        if (!corridor(R, C) || occ.has(k) || dist.has(k)) continue;
        dist.set(k, d + 1); q.push([R, C]);
      }
    }
    const cells = [], rooms = new Set();
    for (const [k, d] of dist) if (d >= 1) cells.push(k);
    for (const [r, c, rm] of DOORS) { const d = dist.get(key(r, c)); if (d != null && d + 1 <= steps && rm !== s.startRoom) rooms.add(rm) }
    return { cells, rooms: [...rooms] };
  }

  function placeInRoom(s, sid, room) { s.pos[sid] = { room } }

  function doSuggest(s, me, sus, wep) {
    const room = roomOf(s, charOf(s, me));
    log(s, `🔎 ${nm(s, me)}: "${NAME(sus)}, ${NAME(wep)} ile, ${DE(room)}" dedi.`);
    if (roomOf(s, sus) !== room) { placeInRoom(s, sus, room); const op = pidOf(s, sus); if (op && op !== me) s.summoned[sus] = true }
    s.wpos[wep] = room; s.sugged = true; delete s.summoned[charOf(s, me)];
    s.sugg = { by: me, sus, wep, room, passed: [], refuter: null };
    s.lastShow = null;
    advanceRefute(s, 1);
  }
  function advanceRefute(s, from) {
    const g = s.sugg, n = s.order.length, bi = s.order.indexOf(g.by);
    for (let k = from; k < n; k++) {
      const pid = s.order[(bi + k) % n];
      const m = s.hands[pid].filter(c => c === g.sus || c === g.wep || c === g.room);
      if (!m.length) { g.passed.push(pid); log(s, `${nm(s, pid)} gösteremedi.`); continue }
      g.refuter = pid; g.k = k; s.sub = 'refute';
      const pl = P(s, pid);
      if (pl && !pl.online && !pl.bot) return showCard(s, pid, m[0]);
      return;
    }
    s.hist.push({ by: g.by, sus: g.sus, wep: g.wep, room: g.room, passed: g.passed, ref: null });
    log(s, `Kimse kart gösteremedi!`);
    s.sugg = null; s.sub = 'end';
  }
  function showCard(s, pid, card) {
    const g = s.sugg;
    s.shown[g.by].push({ card, from: pid });
    s.hist.push({ by: g.by, sus: g.sus, wep: g.wep, room: g.room, passed: g.passed, ref: pid });
    s.lastShow = { to: g.by, from: pid, card };
    log(s, `🃏 ${nm(s, pid)}, ${nm(s, g.by)} oyuncusuna bir kart gösterdi.`);
    s.sugg = null; s.sub = 'end';
  }

  function act(s0, pid, a) {
    const s = clone(s0);
    if (typeof Ati !== 'undefined' && Ati.handleMeta(s, pid, a, null, 6)) return s;
    if (!a || typeof a !== 'object') return s;
    const isHost = pid === s.hostId;
    if (a.type === 'char' && s.phase !== 'play' && P(s, pid) && SUS.some(x => x.id === a.sid)) {
      const holder = Object.keys(s.char).find(k => s.char[k] === a.sid && P(s, k));
      if (!holder) s.char[pid] = a.sid; return s;
    }
    if (a.type === 'start' && isHost && s.phase !== 'play' && s.players.length >= 2) {
      if (s.watchers) { for (const x of s.watchers) if (!P(s, x.id) && s.players.length < 6) s.players.push({ id: x.id, name: x.name, online: true, score: 0 }); s.watchers = [] }
      startGame(s); return s;
    }
    if (s.phase !== 'play') return s;
    if (a.type === 'skip' && isHost) {
      const p = P(s, s.sub === 'refute' ? s.sugg.refuter : cur(s));
      if (p && !p.online && !p.bot) {
        if (s.sub === 'refute') { const g = s.sugg; showCard(s, g.refuter, s.hands[g.refuter].find(c => c === g.sus || c === g.wep || c === g.room)) }
        else { log(s, `${p.name} bağlı değil, sırası geçildi.`); nextTurn(s) }
      }
      return s;
    }
    if (a.type === 'show' && s.sub === 'refute' && s.sugg.refuter === pid) {
      const g = s.sugg; if (![g.sus, g.wep, g.room].includes(a.card) || !s.hands[pid].includes(a.card)) return s;
      showCard(s, pid, a.card); return s;
    }
    if (pid !== cur(s) || s.out[pid]) return s;
    const sid = charOf(s, pid), here = roomOf(s, sid);

    if (a.type === 'accuse' && ['start', 'suggest', 'end'].includes(s.sub)) {
      const ok = a.sus === s.env.sus && a.wep === s.env.wep && a.room === s.env.room;
      if (CAT(a.sus) !== 'sus' || CAT(a.wep) !== 'wep' || CAT(a.room) !== 'room') return s;
      log(s, `⚖️ ${nm(s, pid)} suçladı: ${NAME(a.sus)}, ${NAME(a.wep)}, ${NAME(a.room)}.`);
      if (ok) { s.phase = 'over'; s.winner = pid; P(s, pid).score++; log(s, `🏆 Doğru! ${nm(s, pid)} cinayeti çözdü.`); return s }
      s.out[pid] = true; s.accRes[pid] = clone(s.env);
      log(s, `❌ Yanlış! ${nm(s, pid)} oyundan çıktı ama kart göstermeye devam edecek.`);
      if (s.order.every(id => s.out[id])) { s.phase = 'over'; s.winner = null; log(s, 'Kimse çözemedi!'); return s }
      nextTurn(s); return s;
    }
    if (s.sub === 'start') {
      if (a.type === 'roll') {
        const d1 = 1 + Math.floor(Math.random() * 6), d2 = 1 + Math.floor(Math.random() * 6);
        s.dice = [d1, d2]; s.clue = null;
        log(s, `🎲 ${nm(s, pid)} zar attı: ${d1 + d2}`);
        let steps = d1 + d2, any = false;
        if (d1 === 1 || d2 === 1) {
          if (!s.clueDeck.length) s.clueDeck = shuffle(CLUEDECK);
          const k = s.clueDeck.pop(), C = CLUES.find(x => x.k === k);
          s.clue = { k, by: pid, n: C.n, t: C.t };
          log(s, `🔍 ${nm(s, pid)} ipucu kartı çekti: ${C.n} — ${C.t}`);
          if (k === 'zar') steps += 6;
          if (k === 'oda') any = true;
        }
        s.reach = reachable(s, sid, steps);
        if (any) s.reach.rooms = ROOMS.map(x => x.id).filter(x => x !== s.startRoom);
        const canMove = s.reach.cells.length || s.reach.rooms.length;
        if (s.clue && (s.clue.k === 'bak' || s.clue.k === 'ac')) { s.sub = 'clue'; s.afterClue = canMove ? 'move' : 'end'; return s }
        s.sub = canMove ? 'move' : 'end';
        if (s.sub === 'end') log(s, `${nm(s, pid)} hareket edemiyor, yolu kapalı.`);
        return s;
      }
      if (a.type === 'passage' && here && PASS[here]) {
        placeInRoom(s, sid, PASS[here]); s.dice = null; s.sub = 'suggest';
        log(s, `🚪 ${nm(s, pid)} gizli geçitten ${E(PASS[here])} geçti.`); return s;
      }
      if (a.type === 'stay' && here && s.summoned[sid]) { s.sub = 'suggest'; return s }
    }
    if (s.sub === 'clue' && a.type === 'clue' && a.id !== pid && s.order.includes(a.id) && s.hands[a.id].length) {
      const h = s.hands[a.id], card = h[Math.floor(Math.random() * h.length)];
      if (s.clue.k === 'bak') { s.shown[pid].push({ card, from: a.id }); s.lastShow = { to: pid, from: a.id, card, clue: true }; log(s, `🔑 ${nm(s, pid)}, ${nm(s, a.id)} oyuncusunun bir kartını gizlice gördü.`) }
      else { s.revealed.push({ card, from: a.id }); log(s, `📢 İfşa: ${nm(s, a.id)} oyuncusunun kartı herkese açıldı: ${NAME(card)}`) }
      s.sub = s.afterClue; if (s.sub === 'end') log(s, `${nm(s, pid)} hareket edemiyor, yolu kapalı.`);
      return s;
    }
    if (s.sub === 'move' && a.type === 'move') {
      if (a.room) { if (!s.reach.rooms.includes(a.room)) return s; placeInRoom(s, sid, a.room); s.sub = 'suggest'; log(s, `${nm(s, pid)} ${E(a.room)} girdi.`) }
      else { const k = key(a.r | 0, a.c | 0); if (!s.reach.cells.includes(k)) return s; s.pos[sid] = { r: a.r | 0, c: a.c | 0 }; s.sub = 'end' }
      s.reach = null; return s;
    }
    if (s.sub === 'suggest' && a.type === 'suggest' && here && CAT(a.sus) === 'sus' && CAT(a.wep) === 'wep') { doSuggest(s, pid, a.sus, a.wep); return s }
    if (a.type === 'end' && (s.sub === 'end' || s.sub === 'suggest')) { nextTurn(s); return s }
    return s;
  }

  function view(s, pid) {
    const v = clone(s);
    if (!v.order) return v;
    v.handCount = {}; for (const id of v.order) v.handCount[id] = s.hands[id].length;
    if (s.phase !== 'over') {
      delete v.env;
      for (const id of v.order) if (id !== pid) { v.hands[id] = null; v.shown[id] = null }
      if (v.accRes) for (const id in v.accRes) if (id !== pid) delete v.accRes[id];
      if (v.lastShow && v.lastShow.to !== pid && v.lastShow.from !== pid) v.lastShow.card = null;
    }
    if (v.sugg && v.sugg.refuter === pid) v.sugg.match = s.hands[pid].filter(c => c === s.sugg.sus || c === s.sugg.wep || c === s.sugg.room);
    return v;
  }

  /* ---------- Bilgisayar ---------- */
  function deduce(v, me) {
    const owners = [...v.order, 'ENV'], has = {}, not = {};
    owners.forEach(o => { has[o] = new Set(); not[o] = new Set() });
    for (const c of v.hands[me]) has[me].add(c);
    for (const c of ALL) if (!v.hands[me].includes(c)) not[me].add(c);
    for (const x of v.shown[me] || []) has[x.from].add(x.card);
    for (const x of v.revealed || []) has[x.from].add(x.card);
    const clauses = [];
    for (const h of v.hist) {
      const cs = [h.sus, h.wep, h.room];
      for (const p of h.passed) cs.forEach(c => not[p].add(c));
      if (h.ref && h.by !== me) clauses.push([h.ref, cs]);
    }
    const size = o => o === 'ENV' ? 3 : v.handCount[o];
    let changed = true, guard = 0;
    while (changed && guard++ < 50) {
      changed = false;
      const addH = (o, c) => { if (!has[o].has(c)) { has[o].add(c); changed = true } };
      const addN = (o, c) => { if (!not[o].has(c)) { not[o].add(c); changed = true } };
      for (const c of ALL) {
        const holder = owners.find(o => has[o].has(c));
        if (holder) owners.forEach(o => o !== holder && addN(o, c));
        else { const cand = owners.filter(o => !not[o].has(c)); if (cand.length === 1) addH(cand[0], c) }
      }
      for (const cat of ['sus', 'wep', 'room']) {
        const cs = ALL.filter(c => CAT(c) === cat);
        const h = cs.find(c => has.ENV.has(c));
        if (h) cs.forEach(c => c !== h && addN('ENV', c));
        else { const cand = cs.filter(c => !not.ENV.has(c)); if (cand.length === 1) addH('ENV', cand[0]) }
      }
      for (const o of v.order) {
        if (has[o].size >= size(o)) ALL.forEach(c => !has[o].has(c) && addN(o, c));
        const maybe = ALL.filter(c => !not[o].has(c));
        if (maybe.length === size(o)) maybe.forEach(c => addH(o, c));
      }
      for (const [o, cs] of clauses) {
        if (cs.some(c => has[o].has(c))) continue;
        const left = cs.filter(c => !not[o].has(c)); if (left.length === 1) addH(o, left[0]);
      }
    }
    const env = {}; for (const cat of ['sus', 'wep', 'room']) env[cat] = ALL.find(c => CAT(c) === cat && has.ENV.has(c)) || null;
    return { env, envNot: not.ENV };
  }
  // her odanın kapılarından koridor uzaklığı (dolu kareler önemsenmez)
  const ROOMDIST = {};
  function roomDist(rm) {
    if (ROOMDIST[rm]) return ROOMDIST[rm];
    const d = new Map(), q = [];
    for (const [r, c, x] of DOORS) if (x === rm) { d.set(key(r, c), 1); q.push([r, c]) }
    while (q.length) { const [r, c] = q.shift(); for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const R = r + dr, C = c + dc, k = key(R, C); if (corridor(R, C) && !d.has(k)) { d.set(k, d.get(key(r, c)) + 1); q.push([R, C]) } } }
    return ROOMDIST[rm] = d;
  }
  function bot(v, id, mem) {
    if (v.phase !== 'play') return null;
    if (v.sub === 'refute' && v.sugg && v.sugg.refuter === id) {
      const m = v.sugg.match || []; mem.gave = mem.gave || {};
      const prev = m.find(c => (mem.gave[v.sugg.by] || []).includes(c));
      const card = prev || m[Math.floor(Math.random() * m.length)];
      (mem.gave[v.sugg.by] = mem.gave[v.sugg.by] || []).push(card);
      return { a: { type: 'show', card }, wait: 1500 };
    }
    if (cur(v) !== id || v.out[id]) return null;
    const D = deduce(v, id), solved = D.env.sus && D.env.wep && D.env.room;
    const sid = v.char[id], here = v.pos[sid].room;
    if (solved && ['start', 'suggest', 'end'].includes(v.sub)) return { a: { type: 'accuse', sus: D.env.sus, wep: D.env.wep, room: D.env.room }, wait: 1800 };
    const unknown = cat => ALL.filter(c => CAT(c) === cat && !D.envNot.has(c) && D.env[cat] !== c);
    const pick = cat => { const u = unknown(cat); if (u.length) return u[Math.floor(Math.random() * u.length)]; return D.env[cat] || ALL.find(c => CAT(c) === cat && v.hands[id].includes(c)) };
    const roomWanted = rm => D.env.room ? (rm === D.env.room ? 1 : 0) : (!D.envNot.has(rm) ? 2 : 0);
    const want = ROOMS.map(r => r.id).filter(rm => roomWanted(rm) > 0);
    if (v.sub === 'start') {
      if (here && v.summoned[sid] && roomWanted(here) === 2) return { type: 'stay' };
      if (here && PASS[here] && roomWanted(PASS[here]) === 2) return { a: { type: 'passage' }, wait: 1200 };
      return { a: { type: 'roll' }, wait: 1100 };
    }
    if (v.sub === 'clue') {
      const others = v.order.filter(o => o !== id && v.handCount[o] > 0);
      return { a: { type: 'clue', id: others.reduce((a, b) => v.handCount[b] > v.handCount[a] ? b : a) }, wait: 1500 };
    }
    if (v.sub === 'move') {
      const rs = v.reach.rooms.filter(rm => roomWanted(rm) > 0).sort((a, b) => roomWanted(b) - roomWanted(a));
      if (rs.length) return { a: { type: 'move', room: rs[0] }, wait: 1300 };
      if (!want.length && v.reach.rooms.length) return { a: { type: 'move', room: v.reach.rooms[0] }, wait: 1300 };
      let best = null;
      const targets = want.length ? want : ROOMS.map(r => r.id);
      for (const k of v.reach.cells) {
        let d = 1e9; for (const rm of targets) if (rm !== v.startRoom) { const x = roomDist(rm).get(k); if (x != null) d = Math.min(d, x - (roomWanted(rm) === 2 ? 3 : 0)) }
        if (!best || d < best.d) best = { d, k };
      }
      if (!best) return { a: { type: 'move', room: v.reach.rooms[0] }, wait: 1300 };
      const [r, c] = best.k.split(',').map(Number);
      return { a: { type: 'move', r, c }, wait: 1300 };
    }
    if (v.sub === 'suggest') return { a: { type: 'suggest', sus: pick('sus'), wep: pick('wep') }, wait: 1600 };
    if (v.sub === 'end') return { a: { type: 'end' }, wait: 1200 };
    return null;
  }

  return { create, act, view, bot, maxPlayers: 6, CLUES, deduce, reachable, SUS, WEP, ROOMS, DE, E, MAP, DOORS, PASS, ALL, CAT, NAME, W, H };
})();
if (typeof module !== 'undefined') module.exports = Kosk;
