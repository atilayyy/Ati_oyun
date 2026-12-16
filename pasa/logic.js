/* Passaparola — 1-8 kişi. Herkese aynı 28 soru (her harften bir tane), aynı anda başlanır.
   Cevap ver ya da "Pas" de; paslanan harfler tur sonunda tekrar gelir. Süre bitince ya da herkes bitirince
   en çok doğru yapan kazanır; eşitlikte daha erken bitiren önde. Doğru cevaplar oyun bitene kadar gizli kalır. */
const Pasa = (() => {
  const LET = 'ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
  const DURS = [120000, 180000, 240000], COUNT = 3500;
  const clone = s => JSON.parse(JSON.stringify(s));
  const bank = () => (typeof SORULAR !== 'undefined' ? SORULAR : require('./sorular.js'));
  const fold = t => String(t || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/[^a-z0-9]/g, '');
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // küçük yazım hatası kabul: 5+ harfli cevapta 1 harf fark
  function judge(text, answers) {
    const t = fold(text); if (!t) return false;
    return answers.some(a => { const f = fold(a); return t === f || (f.length >= 5 && lev(t, f) <= 1) });
  }
  function create(hostId, hostName) { return { phase: 'lobby', hostId, players: [{ id: hostId, name: hostName, online: true, score: 0 }], dur: 180000, game: 0, used: {} } }
  const nextOpen = (r, from) => { for (let k = 1; k <= r.length; k++) { const i = (from + k) % r.length; if (r[i] === 0 || r[i] === 3) return i } return -1 };
  function finish(s) {
    if (s.phase !== 'play') return;
    s.phase = 'over';
    const ids = Object.keys(s.st);
    for (const id of ids) { const r = s.st[id].res; s.st[id].ok = r.filter(x => x === 1).length; s.st[id].bad = r.filter(x => x === 2).length }
    ids.sort((a, b) => (s.st[b].ok - s.st[a].ok) || ((s.st[a].t || 1e9) - (s.st[b].t || 1e9)));
    s.rank = ids; const top = s.st[ids[0]];
    s.winners = ids.filter(id => s.st[id].ok === top.ok && (s.st[id].t || 1e9) === (top.t || 1e9));
    s.players.forEach(p => { if (s.winners.includes(p.id) && top.ok > 0) p.score += 1 });
  }
  const allDone = s => s.players.every(p => !s.st[p.id] || s.st[p.id].done || p.online === false);
  function act(s0, pid, a) {
    const s = clone(s0);
    if (typeof Ati !== 'undefined' && Ati.handleMeta(s, pid, a, null, 8)) return s;
    if (!a || typeof a !== 'object') return s;
    const isHost = pid === s.hostId;
    if (isHost && (s.phase === 'lobby' || s.phase === 'over')) {
      if (a.type === 'opts' && DURS.includes(a.dur)) { s.dur = a.dur; return s }
      if (a.type === 'start') {
        if (s.watchers) { for (const x of s.watchers) if (!s.players.find(p => p.id === x.id) && s.players.length < 8) s.players.push({ id: x.id, name: x.name, online: true, score: 0 }); s.watchers = [] }
        const B = bank(); s.used = s.used || {};
        s.qs = LET.map(L => {
          const all = B[L].map((_, i) => i); let pool = all.filter(i => !(s.used[L] || []).includes(i));
          if (!pool.length) { s.used[L] = []; pool = all }
          const i = pool[Math.floor(Math.random() * pool.length)]; s.used[L] = (s.used[L] || []).concat(i);
          const [q, ...ans] = B[L][i]; return { L, q, a: ans };
        });
        s.game++; s.startAt = Date.now() + COUNT; s.winners = null; s.rank = null; s.st = {};
        for (const p of s.players) s.st[p.id] = { res: Array(LET.length).fill(0), txt: Array(LET.length).fill(''), cur: 0, done: false, t: null, last: null };
        s.phase = 'play'; return s;
      }
    }
    const me = s.st && s.st[pid];
    if (s.phase === 'play' && me && !me.done && a.game === s.game && Number.isInteger(a.i) && a.i === me.cur) {
      if (Date.now() < s.startAt - 300 || Date.now() > s.startAt + s.dur + 2500) return s;
      const i = a.i;
      if (a.type === 'answer') {
        const ok = judge(a.text, s.qs[i].a);
        me.res[i] = ok ? 1 : 2; me.n = (me.n || 0) + 1; me.txt[i] = String(a.text || '').slice(0, 30); me.last = { i, ok };
      } else if (a.type === 'pas') {
        if (nextOpen(me.res, i) === i) return s; // tek harf kaldıysa pas olmaz, cevaplamak gerekir
        me.res[i] = 3; me.n = (me.n || 0) + 1; me.last = { i, pas: true };
      }
      else return s;
      const n = nextOpen(me.res, i);
      if (n < 0) { me.done = true; me.t = Number.isFinite(a.ms) ? Math.max(0, Math.min(s.dur, a.ms)) : Date.now() - s.startAt }
      else me.cur = n;
      if (allDone(s)) finish(s);
      return s;
    }
    if (a.type === 'timeup' && isHost && s.phase === 'play' && Date.now() >= s.startAt + s.dur + 1500) { finish(s); return s }
    if (a.type === 'end' && isHost && s.phase === 'play') { finish(s); return s }
    return s;
  }
  function view(s, pid) {
    const v = clone(s); delete v.used;
    if (v.phase === 'play') {
      v.qs = v.qs.map(q => ({ L: q.L, q: q.q }));
      v.wait = s.startAt - Date.now(); v.left = s.startAt + s.dur - Date.now();
      for (const id in v.st) if (id !== pid) { v.st[id].txt = null; v.st[id].last = null }
    }
    delete v.startAt;
    return v;
  }
  /* Bilgisayar: harfi %42 bilir, %33 pas der, gerisinde yanlış cevap verir */
  function bot(v, id, mem, s) {
    if (v.phase !== 'play' || !s.st[id] || s.st[id].done) return null;
    const me = s.st[id], i = me.cur, last = nextOpen(me.res, i) === i;
    const r = Math.random(), wait = Math.max(0, s.startAt - Date.now()) + 2500 + Math.random() * 4000;
    let a;
    if (r < .42) a = { type: 'answer', text: s.qs[i].a[0] };
    else if (r < .75 && !last && me.res[i] !== 3) a = { type: 'pas' };
    else a = { type: 'answer', text: '-' };
    Object.assign(a, { game: s.game, i });
    return { a, wait, key: s.game + ':' + i + ':' + (me.n || 0) };
  }
  return { create, act, view, bot, maxPlayers: 8, judge, fold, LET, DURS };
})();
if (typeof module !== 'undefined') module.exports = Pasa;
