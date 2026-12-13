/* Orbit: a daily learning habit app. All data stays in this device's localStorage. */
{
const $ = (s, e = document) => e.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffle(arr, rng = Math.random) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pad = n => String(n).padStart(2, "0");
const dayKey = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const keyDate = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const utc = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a, b) => Math.round((utc(keyDate(b)) - utc(keyDate(a))) / 864e5);
const addDays = (k, n) => { const d = keyDate(k); d.setDate(d.getDate() + n); return dayKey(d); };
const dayNo = k => daysBetween("2026-12-01", k);

/* ---------- content ---------- */
const FA = window.FALLACY, CO = window.COSMOS || [], SD = window.SIDES || [], P = window.PUZZLES || [];
const PZ = Object.fromEntries(P.map(p => [p.id, p]));
function nearRating(target, exclude, rng = Math.random, n = 15) {
  const pool = P.filter(p => !exclude.has(p.id));
  const src = pool.length ? pool : P;
  const near = src.slice().sort((a, b) => Math.abs(a.r - target) - Math.abs(b.r - target)).slice(0, n);
  return near[Math.floor(rng() * near.length)];
}
function dailyChessIds(k) {
  const rng = mulberry32(hashStr("ch:" + k)), used = new Set(S.chess.rated);
  return [S.chess.r - 250, S.chess.r - 50, S.chess.r + 150].map(t => { const p = nearRating(t, used, rng); used.add(p.id); return p.id; });
}
const THEME = { pillsburysMate: "Pillsbury's mate", morphysMate: "Morphy's mate", swallowstailMate: "Swallow's tail mate", xRayAttack: "X-ray attack", enPassant: "En passant", killBoxMate: "Kill box mate", doubleBishopMate: "Double bishop mate", vukovicMate: "Vukovic mate", blindSwineMate: "Blind swine mate" };
const themeName = t => THEME[t] || (t.charAt(0).toUpperCase() + t.slice(1).replace(/([A-Z])/g, " $1").toLowerCase());

/* ---------- state ---------- */
const KEY = "orbit-v1";
const DEF = () => ({ v: 1, xp: 0, days: {}, streak: { cur: 0, best: 0, last: null, freezes: 0 }, chess: { r: 1000, rated: [], hist: [] },
  rushBest: 0, endlessBest: 0, fm: {}, cosmosDone: [], sidesDone: [], shifts: 0, notes: [], videos: [], badges: {}, goal: 3, srs: {}, ratedCur: null, hints: true });
let S;
try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = DEF(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
let today = dayKey();
const D = () => S.days[today] || (S.days[today] = { xp: 0 });

/* ---------- spaced repetition ---------- */
const INT = [1, 3, 7, 14, 30, 90];
function srsAdd(id, reset) {
  const c = S.srs[id];
  if (!c) S.srs[id] = { b: 0, due: addDays(today, 1) };
  else if (reset) { c.b = 0; c.due = addDays(today, 1); }
}
function srsGrade(id, ok) {
  const c = S.srs[id] || (S.srs[id] = { b: 0, due: today });
  c.b = ok ? Math.min(c.b + 1, INT.length - 1) : 0;
  c.due = addDays(today, ok ? INT[c.b] : 1);
}
const dueIds = () => Object.keys(S.srs).filter(id => S.srs[id].due <= today).sort((a, b) => S.srs[a].due < S.srs[b].due ? -1 : 1);

/* ---------- fallacy helpers ---------- */
function nearOf(id) { const s = new Set(); FA.NEAR.forEach(g => { if (g.includes(id)) g.forEach(x => { if (x !== id) s.add(x); }); }); return [...s]; }
function makeOptions(item, rng) {
  const opts = [];
  if (item.a !== "none") { opts.push(item.a); const n = shuffle(nearOf(item.a), rng); if (n.length) opts.push(n[0]); }
  const rest = shuffle(FA.ORDER.filter(x => !opts.includes(x)), rng);
  while (opts.length < 4) opts.push(rest.shift());
  return shuffle(opts, rng);
}
function buildFallacyDaily(k) {
  const rng = mulberry32(hashStr("fal:" + k));
  const picked = [], used = new Set();
  for (const it of shuffle(FA.BANK.filter(i => i.a !== "none"), rng)) { if (!used.has(it.a)) { picked.push(it.id); used.add(it.a); } if (picked.length === 4) break; }
  if (rng() < 0.5) { const s = shuffle(FA.BANK.filter(i => i.a === "none"), rng)[0]; picked.splice(Math.floor(rng() * 5), 0, s.id); }
  else { const extra = shuffle(FA.BANK.filter(i => i.a !== "none" && !used.has(i.a)), rng)[0]; picked.push(extra.id); }
  return picked.map(id => ({ id, options: makeOptions(FA.BANK[id], rng) }));
}

/* ---------- day setup ---------- */
const nextIdx = (n, done) => { for (let i = 0; i < n; i++) if (!done.includes(i)) return i; return dayNo(today) % n; };
function buildCard(id) {
  const [t, a, b] = id.split(":");
  if (t === "co") { const L = CO[+a]; if (!L || !L.quiz[+b]) return null; return { id, t, i: +a, q: +b, order: shuffle(L.quiz[+b].o.map((_, i) => i)) }; }
  if (t === "fa") { const items = FA.BANK.filter(x => x.a === a); if (!items.length) return null; const it = items[Math.floor(Math.random() * items.length)]; return { id, t, f: a, item: it.id, def: Math.random() < 0.3, opts: makeOptions(it, Math.random) }; }
  if (t === "sr") return SD[+a] ? { id, t, i: +a, flip: Math.random() < 0.5 } : null;
  if (t === "sd") { const T = SD[+a]; if (!T || !T.check[+b]) return null; return { id, t, i: +a, c: +b, flip: Math.random() < 0.5 }; }
  if (t === "ch") return PZ[a] ? { id, t, p: a } : null;
  return null;
}
function ensureDay() {
  const d = D();
  if (d.chess && d.chess.ids.some(id => !PZ[id])) { if (d.chess.done) d.chess.ids = dailyChessIds(today); else d.chess = null; }
  if (!d.chess) d.chess = { ids: dailyChessIds(today), i: 0, res: [], done: false };
  if (!d.fallacy) d.fallacy = { q: buildFallacyDaily(today), i: 0, picks: [], done: false };
  if (!d.cosmos) d.cosmos = { i: nextIdx(CO.length, S.cosmosDone), stage: 0, ans: [], done: false };
  if (!d.sides) d.sides = { i: nextIdx(SD.length, S.sidesDone), flip: mulberry32(hashStr("sd" + today))() < 0.5, stage: 0, chk: [], done: false };
  if (!d.review) { const cards = dueIds().slice(0, 12).map(buildCard).filter(Boolean); d.review = { cards, i: 0, res: [], picks: [], done: !cards.length }; }
  save();
}
function reconcile() {
  const st = S.streak;
  if (st.last && st.cur > 0) {
    const gap = daysBetween(st.last, today) - 1;
    if (gap > 0) {
      if (gap <= st.freezes) {
        st.freezes -= gap;
        for (let i = 1; i <= gap; i++) (S.days[addDays(st.last, i)] ||= { xp: 0 }).frozen = true;
        st.last = addDays(today, -1);
        setTimeout(() => toast(gap === 1 ? "A streak freeze saved your streak" : gap + " streak freezes saved your streak"), 600);
      } else st.cur = 0;
    }
  }
  for (const k of Object.keys(S.days)) if (daysBetween(k, today) > 40) { const d = S.days[k]; S.days[k] = { xp: d.xp || 0, goalMet: d.goalMet, frozen: d.frozen, perfect: d.perfect }; }
  save();
}
const curStreak = () => { const st = S.streak; return (st.last === today || st.last === addDays(today, -1)) ? st.cur : 0; };
const MAIN = ["chess", "fallacy", "cosmos", "sides"];
function progress(d = D()) {
  const done = MAIN.filter(t => d[t] && d[t].done).length, goal = Math.min(S.goal, 4);
  const needRev = !!(d.review && d.review.cards.length);
  return { done, goal, needRev, parts: goal + (needRev ? 1 : 0), got: Math.min(done, goal) + (needRev && d.review.done ? 1 : 0), met: done >= goal && (!needRev || d.review.done) };
}

/* ---------- XP, goal, badges ---------- */
const lvlStart = l => 50 * l * (l - 1);
function level() { let l = 1; while (S.xp >= lvlStart(l + 1)) l++; return { l, into: S.xp - lvlStart(l), need: lvlStart(l + 1) - lvlStart(l) }; }
function addXP(n, quiet) { if (!n) return; const before = level().l; S.xp += n; D().xp += n; save(); if (level().l > before) setTimeout(() => toast("Level up! You're level " + level().l), 900); else if (!quiet) toast("+" + n + " XP"); }
function checkGoal() {
  const d = D(), pr = progress(d);
  if (pr.met && !d.goalMet) {
    d.goalMet = true;
    const st = S.streak, y = addDays(today, -1);
    st.cur = st.last === y ? st.cur + 1 : st.last === today ? st.cur : 1;
    st.last = today; st.best = Math.max(st.best, st.cur);
    let froze = false;
    if (st.cur % 7 === 0 && st.freezes < 2) { st.freezes++; froze = true; }
    addXP(25, true); save(); celebrate(froze);
  }
  if (pr.done === 4 && !d.perfect) { d.perfect = true; save(); }
  checkBadges();
}
const BADGES = [
  ["first", "First orbit", "Finish a daily goal", () => S.streak.best >= 1],
  ["s3", "Warming up", "3-day streak", () => S.streak.best >= 3],
  ["s7", "One week", "7-day streak", () => S.streak.best >= 7],
  ["s30", "Monthly orbit", "30-day streak", () => S.streak.best >= 30],
  ["s100", "Centurion", "100-day streak", () => S.streak.best >= 100],
  ["perfect", "Perfect day", "All four dailies in a day", () => Object.values(S.days).some(d => d.perfect)],
  ["ref", "Sharp referee", "Perfect fallacy daily", () => Object.values(S.days).some(d => d.fallacy && d.fallacy.done && d.fallacy.picks.every(p => p && p.res === "g"))],
  ["c1200", "Tactician", "Chess rating 1200", () => S.chess.r >= 1200],
  ["c1500", "Attacker", "Chess rating 1500", () => S.chess.r >= 1500],
  ["rush10", "Rusher", "10 in Puzzle Rush", () => S.rushBest >= 10],
  ["cos10", "Stargazer", "10 cosmos lessons", () => S.cosmosDone.length >= 10],
  ["sides7", "Fair witness", "7 debates, both sides", () => S.sidesDone.length >= 7],
  ["both", "Both ways", "Recall both sides 5 times", () => (S.bothCount || 0) >= 5],
  ["mem", "Long memory", "10 ideas at 30+ days", () => Object.values(S.srs).filter(c => c.b >= 4).length >= 10],
  ["vid10", "Curator", "10 videos watched", () => S.videos.filter(v => v.w).length >= 10]
];
function checkBadges() {
  for (const [id, name, , test] of BADGES) if (!S.badges[id] && test()) { S.badges[id] = today; save(); setTimeout(() => toast("Badge earned: " + name), 1400); }
}

/* ---------- icons ---------- */
const FLAME = (dim) => `<svg viewBox="0 0 64 64" aria-hidden="true" ${dim ? 'style="opacity:.45"' : ""}><path d="M32 3c3 11 15 17 15 31a15 15 0 0 1-30 0c0-8 3-12 7-15 0 5 2 9 5 10-1-11 0-19 3-26z" fill="${dim ? "#c9cde6" : "#ff5b2e"}"/><path d="M32 31c2 5 7 8 7 14a7 7 0 0 1-14 0c0-4 2-7 4-9 0 3 1 4 2 5 0-4 0-7 1-10z" fill="${dim ? "#fff" : "#ffc23d"}"/></svg>`;
const ICE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10"/></svg>`;
const CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>`;
const IC = {
  chess: `<span style="font-size:32px;line-height:1;font-family:'Segoe UI Symbol','Apple Symbols',sans-serif">&#9822;&#xFE0E;</span>`,
  fallacy: `<svg viewBox="0 0 32 32"><rect x="6" y="3" width="3" height="27" rx="1.5" fill="#fff"/><path d="M9 4.5h17l-4 6.2 4 6.3H9z" fill="#fff"/></svg>`,
  cosmos: `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.2"><circle cx="16" cy="16" r="7" fill="#fff"/><ellipse cx="16" cy="16" rx="14" ry="5" transform="rotate(-20 16 16)"/></svg>`,
  sides: `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4v24M8 28h16M6 8h20M6 8l-4 9h8zM26 8l-4 9h8z"/></svg>`,
  review: `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M26 12a11 11 0 0 0-19-3M6 20a11 11 0 0 0 19 3"/><path d="M6 4v6h6M26 28v-6h-6"/></svg>`,
  watch: `<svg viewBox="0 0 32 32"><path d="M11 7l15 9-15 9z" fill="#fff"/></svg>`
};
const MEDAL = c => `<svg viewBox="0 0 40 40"><path d="M13 2h6l-3 12h-6zM21 2h6l3 12h-6z" fill="${c}" opacity=".6"/><circle cx="20" cy="25" r="12" fill="${c}"/><path d="M20 18l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#fff"/></svg>`;

/* ---------- chess ---------- */
let CG = null;
function startPuzzle(p, o) {
  CG = { p, ctx: o.ctx, step: 0, fen: p.fen, sel: null, last: p.last ? [p.last.slice(0, 2), p.last.slice(2, 4)] : null, bad: null, missed: false, solved: false, over: false, busy: false, promo: null, msg: "", mcls: "", strict: !!o.strict, rated: !!o.rated, onEnd: o.onEnd, delta: null };
}
function ensurePuzzle(ctx, p, o) { if (!CG || CG.ctx !== ctx) startPuzzle(p, Object.assign({}, o, { ctx })); }
function parseFen(fen) {
  const g = {};
  fen.split(" ")[0].split("/").forEach((row, i) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) f += +ch; else { g["abcdefgh"[f] + (8 - i)] = ch; f++; } } });
  return { g, turn: fen.split(" ")[1] };
}
const GLYPH = { k: "&#9818;", q: "&#9819;", r: "&#9820;", b: "&#9821;", n: "&#9822;", p: "&#9823;" };
function rateOnce(p, s) {
  if (S.chess.rated.includes(p.id)) return null;
  S.chess.rated.push(p.id);
  const R = S.chess.r, e = 1 / (1 + 10 ** ((p.r - R) / 400)), k = S.chess.rated.length < 25 ? 40 : 24;
  const d = Math.round(k * (s - e));
  S.chess.r = R + d; S.chess.hist.push(S.chess.r); if (S.chess.hist.length > 300) S.chess.hist.shift();
  save(); return d;
}
function boardHtml() {
  const G = CG, { g } = parseFen(G.fen), me = G.p.fen.split(" ")[1];
  const files = me === "w" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const ranks = me === "w" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const st = G.p.steps[G.step];
  const legal = st && !G.over && !G.busy ? st.legal.split(" ") : [];
  const tg = G.sel ? legal.filter(m => m.startsWith(G.sel)).map(m => m.slice(2, 4)) : [];
  let h = "";
  ranks.forEach((r, ri) => files.forEach((f, fi) => {
    const sq = "abcdefgh"[f] + r, pc = g[sq];
    const cls = ["sq", (f + r) % 2 === 1 ? "d" : "", G.last && G.last.includes(sq) ? "last" : "", G.sel === sq ? "sel" : "", G.bad && G.bad.includes(sq) ? "bad" : "", tg.includes(sq) ? "tg" + (pc ? " cap" : "") : ""].join(" ");
    const piece = pc ? `<span class="pc ${pc === pc.toUpperCase() ? "w" : "b"}">${GLYPH[pc.toLowerCase()]}&#xFE0E;</span>` : "";
    const co = (ri === 7 ? `<span class="co f">${"abcdefgh"[f]}</span>` : "") + (fi === 0 ? `<span class="co r">${r}</span>` : "");
    h += `<button class="${cls}" data-sq="${sq}" aria-label="${sq}${pc ? " " + pc : ""}">${piece}${co}</button>`;
  }));
  return `<div class="board ${G.bad ? "shake" : ""}">${h}</div>`;
}
function chessPanel(extra) {
  const G = CG, me = G.p.fen.split(" ")[1];
  const promo = G.promo ? `<div class="promo">${G.promo.map(u => `<button data-promo="${u}"><span class="pc ${me}">${GLYPH[u[4]]}&#xFE0E;</span></button>`).join("")}</div>` : "";
  const delta = G.delta != null ? ` · rating ${G.delta >= 0 ? "+" : ""}${G.delta}` : "";
  return `<div class="cg">
    <p class="prompt"><i class="${me}"></i>${me === "w" ? "White" : "Black"} to move · ${G.p.m ? "mate in " + G.p.m : "find the best move"}<span class="muted small" style="margin-left:auto">puzzle ${G.p.r}</span></p>
    ${boardHtml()}${promo}
    <p class="msg ${G.mcls}">${esc(G.msg)}${delta}</p>
    ${G.over && !G.busy ? `<p class="small" style="text-align:center">${((G.p.th && G.p.th.length) ? G.p.th : [G.p.m ? "checkmate" : "winningTactic"]).map(t => `<span class="tag">${esc(themeName(t))}</span>`).join(" ")} ${G.p.url ? `<a href="${esc(G.p.url)}" target="_blank" rel="noopener">See the game</a>` : ""}</p>` : ""}
    <div class="row">${!G.over && !G.strict ? `<button class="btn ghost" data-act="solution">Show solution</button>` : ""}${G.over ? extra : ""}</div>
  </div>`;
}
function finishPuzzle(G, solved) { if (G.onEnd) G.onEnd({ solved, clean: !G.missed }); }
function markMiss(G) {
  if (G.missed) return;
  G.missed = true;
  if (G.rated) { const d = rateOnce(G.p, 0); if (d != null) G.delta = d; }
  srsAdd("ch:" + G.p.id, true); save();
}
function tapSquare(sq) {
  const G = CG;
  if (!G || G.over || G.busy) return;
  const legal = G.p.steps[G.step].legal.split(" ");
  const { g, turn } = parseFen(G.fen), pc = g[sq];
  if (G.sel) {
    const c = legal.filter(m => m.slice(0, 2) === G.sel && m.slice(2, 4) === sq);
    if (c.length === 1) return tryMove(c[0]);
    if (c.length > 1) { G.promo = c; render(); return; }
  }
  const mine = pc && (pc === pc.toUpperCase()) === (turn === "w");
  G.sel = mine && legal.some(m => m.startsWith(sq)) && G.sel !== sq ? sq : null;
  G.bad = null; G.promo = null; render();
}
function tryMove(u) {
  const G = CG, ok = G.p.steps[G.step].ok[u];
  G.sel = null; G.promo = null;
  if (!ok) {
    G.bad = [u.slice(0, 2), u.slice(2, 4)];
    markMiss(G);
    if (G.strict) { G.over = true; G.msg = "Missed it. Solution: " + G.p.san.join("  "); G.mcls = "bad"; render(); finishPuzzle(G, false); return; }
    G.msg = "Not that one. Try again."; G.mcls = "bad"; render(); return;
  }
  G.fen = ok.f; G.last = [u.slice(0, 2), u.slice(2, 4)]; G.bad = null;
  if (ok.r) {
    G.busy = true; G.msg = "Good move. Your opponent replies…"; G.mcls = ""; render();
    setTimeout(() => { if (G !== CG) return; G.fen = ok.rf; G.last = [ok.r.slice(0, 2), ok.r.slice(2, 4)]; G.step++; G.busy = false; G.msg = "Keep going."; render(); }, 650);
    return;
  }
  G.step++;
  if (G.step >= G.p.steps.length) {
    G.solved = true; G.over = true; G.msg = G.p.m ? "Checkmate!" : "Solved!"; G.mcls = "good";
    if (!G.missed && G.rated) { const d = rateOnce(G.p, 1); if (d != null) G.delta = d; }
    render(); finishPuzzle(G, true);
  } else render();
}
function showSolution() {
  const G = CG;
  if (!G || G.over || G.busy) return;
  markMiss(G); G.over = true; G.busy = true; G.sel = null;
  const seq = [];
  for (let s = G.step; s < G.p.steps.length; s++) { const [u, ok] = Object.entries(G.p.steps[s].ok)[0]; seq.push([u, ok.f]); if (ok.r) seq.push([ok.r, ok.rf]); }
  let k = 0;
  const tick = () => {
    if (G !== CG) return;
    if (k >= seq.length) { G.busy = false; G.msg = "Solution: " + G.p.san.join("  "); G.mcls = ""; render(); finishPuzzle(G, false); return; }
    const [u, f] = seq[k++]; G.fen = f; G.last = [u.slice(0, 2), u.slice(2, 4)]; render(); setTimeout(tick, 750);
  };
  tick();
}

/* ---------- shared bits ---------- */
const pips = (arr, n, cur) => `<div class="pips">${Array.from({ length: n }, (_, i) => `<i class="${arr[i] || (i === cur ? "c" : "")}"></i>`).join("")}</div>`;
const head = (eyebrow, title, extra = "") => `<div class="phead"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${extra}</div>`;
const fName = id => id === "none" ? "No fallacy" : FA.F[id].name;
function optBtn(id, o) {
  const isNone = id === "none";
  const cls = ["opt", isNone ? "none" : "", o.wrong ? "wrong" : "", o.right ? "right" : ""].join(" ");
  const sub = isNone ? "The reasoning holds up" : FA.F[id].def;
  return `<button class="${cls}" data-${o.attr}="${id}" ${o.disabled ? "disabled" : ""}><b>${esc(fName(id))}</b>${o.hint || isNone ? `<span>${esc(sub)}</span>` : ""}</button>`;
}
function fallacyQ(item, options, tries, resolved, attr, withNone = true) {
  const all = withNone ? options.concat("none") : options;
  return `<blockquote class="quote" style="margin:0">${esc(item.t)}</blockquote>
    ${resolved ? "" : `<label class="toggle"><input type="checkbox" id="hints" ${S.hints ? "checked" : ""}> Show definitions</label>`}
    <div class="opts ${resolved ? "locked" : ""}">${all.map(id => optBtn(id, { attr, hint: S.hints, wrong: tries.includes(id) && id !== item.a, right: resolved && id === item.a, disabled: resolved || tries.includes(id) })).join("")}</div>`;
}
function fVerdict(item, kind, title, pts, nextLabel, act) {
  const f = item.a === "none" ? null : FA.F[item.a];
  return `<section class="card verdict ${kind}">
    <div class="h"><h2>${title}</h2><span class="pts">${pts}</span></div>
    <p><b>${f ? esc(f.name) : "No fallacy: sound reasoning"}</b>${f && f.latin ? ` <span class="muted">· ${esc(f.latin)}</span>` : ""}</p>
    <p>${esc(item.e)}</p>
    ${f ? `<p class="small muted"><b>Ask yourself:</b> ${esc(f.ask)}</p>` : ""}
    <button class="btn wide" data-act="${act}">${nextLabel}</button></section>`;
}
function countdown() {
  const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  let s = Math.max(0, Math.floor((next - now) / 1000));
  const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60);
  return h + "h " + pad(m) + "m";
}

/* ---------- views ---------- */
function vToday() {
  const d = D(), pr = progress(d), cur = curStreak(), st = S.streak;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map(k => {
    const dd = S.days[k] || {}, lbl = keyDate(k).toLocaleDateString(undefined, { weekday: "narrow" });
    const cls = dd.goalMet ? "on" : dd.frozen ? "ice" : "";
    return `<div>${lbl}<i class="${cls} ${k === today ? "now" : ""}">${dd.goalMet ? CHECK : dd.frozen ? ICE : ""}</i></div>`;
  }).join("");
  const C = 2 * Math.PI * 36, frac = pr.got / pr.parts;
  const left = pr.parts - pr.got;
  const hr = new Date().getHours();
  const msg = pr.met ? `<p class="hmsg">Goal done. Your streak is safe. New session in <span id="cd">${countdown()}</span>.</p>`
    : cur > 0 && hr >= 18 ? `<p class="hmsg warn">Your ${cur}-day streak ends at midnight. ${left} more to go.</p>`
    : `<p class="hmsg">${left} more ${left === 1 ? "step" : "steps"} to ${cur > 0 ? "extend your streak" : "start a streak"}.${pr.needRev ? " Memory review is part of today's goal." : ""}</p>`;
  const task = (t, title, sub, color, state, extra = "") => `<button class="task ${state === "done" ? "done" : ""}" data-go="${t}" style="--c:${color}">
    <span class="ic">${IC[t]}</span><span class="tx"><b>${title}</b><span>${sub}</span>${extra}</span>
    <span class="st">${state === "done" ? "Done" : state === "go" ? "Continue" : "Start"}</span></button>`;
  const stt = (x, byI = true) => x.done ? "done" : ((byI && x.i > 0) || x.stage > 0) ? "go" : "new";
  const dots = (res, n, cur) => `<span class="dots">${Array.from({ length: n }, (_, i) => `<i class="${res[i] || (i === cur ? "c" : "")}"></i>`).join("")}</span>`;
  const rv = d.review, rvLeft = rv.cards.length - rv.i;
  const next = S.videos.find(v => !v.w);
  return `<section class="hero">
      <div class="hrow">
        <div class="streak">${FLAME(cur === 0)}<div><b>${cur}</b><span>day streak${st.freezes ? ` · ${st.freezes} freeze${st.freezes > 1 ? "s" : ""}` : ""}</span></div></div>
        <div class="ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="8"/><circle cx="40" cy="40" r="36" fill="none" stroke="${pr.met ? "#ff5b2e" : "#fff"}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg><div>${pr.got}/${pr.parts}<small>daily goal</small></div></div>
      </div>
      <div class="week">${week}</div>
      ${msg}
    </section>
    <section class="sec">
      <div class="sech"><h2>Today's session</h2><span>about 10 min</span></div>
      ${pr.needRev ? task("review", "Memory review", rv.done ? `${rv.res.filter(Boolean).length} of ${rv.cards.length} remembered` : `${rvLeft} idea${rvLeft === 1 ? "" : "s"} to recall before you forget`, "var(--half)", rv.done ? "done" : rv.i > 0 ? "go" : "new") : ""}
      ${task("chess", "Chess", "3 checkmate puzzles", "var(--t-chess)", stt(d.chess), dots(d.chess.res, 3, d.chess.done ? -1 : d.chess.i))}
      ${task("fallacy", "Flag the fallacy", "5 statements: name it, then answer it", "var(--t-fallacy)", stt(d.fallacy), dots(d.fallacy.picks.map(p => p && p.res), 5, d.fallacy.done ? -1 : d.fallacy.i))}
      ${task("cosmos", "Cosmos", esc(CO[d.cosmos.i].title), "var(--t-cosmos)", stt(d.cosmos, false))}
      ${task("sides", "Both sides", esc(SD[d.sides.i].q), "var(--t-sides)", stt(d.sides, false))}
    </section>
    <section class="sec">
      <div class="sech"><h2>Bonus</h2><span>one video a day</span></div>
      ${task("watch", "Today's video", d.video ? "Watched. Next one unlocks tomorrow." : next ? esc(next.t || "Next in your queue") : "Add videos you want to learn from", "var(--t-watch)", d.video ? "done" : "new")}
    </section>
    <p class="small muted" style="text-align:center">Daily goal: ${S.goal} of 4 sessions${pr.needRev ? " + memory review" : ""}. Change it in Me.</p>`;
}

function vChess() {
  const d = D(), c = d.chess;
  const top = head(`Daily chess · puzzle ${Math.min(c.i + 1, 3)} of 3 · rating ${S.chess.r}`, c.done ? "Chess done" : "Daily puzzles", pips(c.res, 3, c.done ? -1 : c.i));
  if (c.done) {
    const n = c.res.filter(r => r === "g").length;
    return top + `<section class="card"><p class="big">${n}/3</p><p>solved on the first try. Your puzzle rating is <b>${S.chess.r}</b>.</p><p class="small muted" style="margin-top:8px">Puzzles you missed come back in your memory review.</p></section>
      <div class="row"><button class="btn" data-go="today">Back to today</button><button class="btn ghost" data-go="rated">More puzzles</button></div>`;
  }
  const p = PZ[c.ids[c.i]];
  ensurePuzzle("daily-" + today + "-" + c.i, p, { rated: true, onEnd: r => {
    c.res[c.i] = r.solved ? (r.clean ? "g" : "y") : "r";
    addXP(r.solved ? (r.clean ? 10 + Math.max(0, Math.round((p.r - S.chess.r) / 25)) : 5) : 0); save(); render();
  } });
  if (c.res[c.i] && !CG.over) { CG.over = true; CG.msg = "Already played."; }
  return top + chessPanel(`<button class="btn" data-act="chess-next">${c.i < 2 ? "Next puzzle" : "Finish"}</button>`);
}

function pickRated() { return nearRating(S.chess.r, new Set(S.chess.rated), Math.random, 12).id; }
function vRated() {
  if (S.ratedCur == null || !PZ[S.ratedCur]) { S.ratedCur = pickRated(); save(); }
  const p = PZ[S.ratedCur];
  ensurePuzzle("rated-" + p.id, p, { rated: true, onEnd: r => { addXP(r.solved && r.clean ? 8 : 0); } });
  return head("Rated puzzles", `Rating ${S.chess.r}`, `<p class="muted small">Puzzles are picked near your rating. First try counts.</p>`) +
    chessPanel(`<button class="btn" data-act="rated-next">Next puzzle</button>`) + ratingForms();
}

let RU = null;
function nextRush() {
  const p = nearRating(600 + RU.score * 70, new Set(RU.used), Math.random, 8);
  RU.used.push(p.id); RU.n++;
  startPuzzle(p, { ctx: "rush-" + RU.n, strict: true, onEnd: r => {
    if (!RU || !RU.active) return;
    if (r.solved) RU.score++; else RU.lives--;
    if (RU.lives <= 0) { endRush(); return; }
    setTimeout(() => { if (RU && RU.active) { nextRush(); render(); } }, r.solved ? 450 : 1400);
  } });
}
function endRush() {
  if (!RU || !RU.active) return;
  RU.active = false; RU.over = true;
  RU.best = RU.score > S.rushBest;
  if (RU.best) S.rushBest = RU.score;
  addXP(RU.score * 3, true); save(); checkBadges(); render();
}
function vRush() {
  if (!RU || (!RU.active && !RU.over)) return head("Puzzle Rush", `Best: ${S.rushBest}`) + `<section class="card" style="display:flex;flex-direction:column;gap:12px">
    <p>Solve as many puzzles as you can in <b>3 minutes</b>. They get harder as you go. Three misses and you're out. One try per puzzle.</p>
    <button class="btn wide" data-act="rush-start">Start the clock</button></section>`;
  if (RU.over) return head("Puzzle Rush", "Time!") + `<section class="card"><p class="big">${RU.score}</p><p>${RU.best ? "New personal best!" : `Your best is ${S.rushBest}.`} Missed puzzles go into your memory review.</p></section>
    <div class="row"><button class="btn" data-act="rush-start">Play again</button><button class="btn ghost" data-go="practice">Done</button></div>`;
  const left = Math.max(0, Math.ceil((RU.end - Date.now()) / 1000));
  return `<div class="rushhud" style="padding-top:14px"><div><p class="eyebrow">Time</p><p class="big" id="rt">${Math.floor(left / 60)}:${pad(left % 60)}</p></div>
    <div class="lives">${[0, 1, 2].map(i => `<i class="${i < RU.lives ? "" : "x"}"></i>`).join("")}</div>
    <div style="text-align:right"><p class="eyebrow">Solved</p><p class="big">${RU.score}</p></div></div>` + chessPanel("");
}

function vFallacy() {
  const d = D(), F = d.fallacy;
  const res = F.picks.map(p => p && p.res);
  const score = F.picks.filter(p => p && (p.res === "g" || p.res === "y")).length;
  const top = head(`Flag the fallacy · ${Math.min(F.i + 1, 5)} of 5`, F.done ? "Final whistle" : "Name it, then answer it", pips(res, 5, F.done ? -1 : F.i));
  if (F.done) {
    const rev = F.q.map((q, i) => { const it = FA.BANK[q.id], p = F.picks[i] || {}, f = FA.F[it.a]; return `<div class="card"><p class="small muted">${esc(it.t)}</p><p style="margin-top:4px"><b>${esc(fName(it.a))}</b> ${p.res === "g" ? "✓" : p.res === "y" ? "½" : "✗"}</p>${f ? `<p class="small" style="margin-top:4px"><b>Say:</b> “${esc(f.say)}”</p>` : ""}</div>`; }).join("");
    return top + `<section class="card"><p class="big">${score}/5</p><p>named correctly. Each fallacy comes back in your memory review in a day, then 3 days, a week, and beyond, and you'll answer it again each time.</p></section>
      <div class="row"><button class="btn" data-go="today">Back to today</button><button class="btn ghost" data-go="endless">Endless mode</button></div>
      <h2>Today's statements</h2><div class="list">${rev}</div>`;
  }
  const q = F.q[F.i], item = FA.BANK[q.id], f = item.a === "none" ? null : FA.F[item.a];
  const p = F.picks[F.i] || { tries: [], res: null };
  const quote = `<p class="eyebrow">Someone says:</p><blockquote class="quote" style="margin:0">${esc(item.t)}</blockquote>`;
  if (!p.res) {
    const nudge = p.unk ? `<p class="nudge">I don't recognise “${esc(p.unk)}”. Try a name from the rulebook, like Straw Man or False Cause.</p>`
      : p.tries.length ? `<p class="nudge">Not ${esc(fName(p.tries[p.tries.length - 1]))}. One more try for half points.</p>` : "";
    return top + quote + nudge + `<form id="fname" class="sec"><label for="fin"><b>What's wrong with this reasoning?</b><br><span class="muted small">Type the fallacy's name, or “none” if it holds up.</span></label>
      <input type="text" id="fin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="e.g. straw man" enterkeyhint="go">
      <button class="btn wide" type="submit">Check</button></form>
      ${p.hint ? `<div class="opts">${q.options.concat("none").map(id => optBtn(id, { attr: "fpick", hint: S.hints, wrong: p.tries.includes(id), disabled: p.tries.includes(id) })).join("")}</div>` : `<button class="btn ghost wide" data-act="f-hint">Stuck? Show choices</button>`}
      <p class="small muted">Tip: tap the microphone on your keyboard to say your answer out loud.</p>`;
  }
  const title = p.res === "g" ? "Good call" : p.res === "y" ? "Got there" : "Missed call";
  const verdict = `<section class="card verdict ${p.res === "g" ? "" : p.res}"><div class="h"><h2>${title}</h2><span class="pts">${p.res === "g" ? "+10" : p.res === "y" ? "+5" : "+0"} XP</span></div>
    <p><b>${f ? esc(f.name) : "No fallacy: the reasoning holds up"}</b>${f && f.latin ? ` <span class="muted">· ${esc(f.latin)}</span>` : ""}</p>${f ? `<p class="small muted">${esc(f.def)}</p>` : ""}</section>`;
  if (p.ex == null) return top + quote + verdict + `<section class="sec"><h2>${f ? "Now answer them" : "Why does it hold up?"}</h2>
      <p class="muted">${f ? "Imagine they just said this to you. What would you say back? One or two sentences, in your own words." : "In a sentence, what makes this reasoning sound?"}</p>
      <textarea id="fex" placeholder="${f ? "Your reply…" : "Because…"}"></textarea>
      <div class="row"><button class="btn" data-act="f-ex">Compare</button><button class="btn ghost" data-act="f-skip">Skip</button></div></section>`;
  const mine = p.ex ? `<section class="card"><p class="eyebrow">You said</p><p>${esc(p.ex)}</p></section>` : "";
  const model = f ? `<section class="crux"><b>What you could say</b>“${esc(f.say)}”</section>
      <section class="card"><p class="eyebrow">Why it fails here</p><p>${esc(item.e)}</p><p class="small muted" style="margin-top:6px"><b>Ask yourself:</b> ${esc(f.ask)}</p></section>`
    : `<section class="crux"><b>Why it's sound</b>${esc(item.e)}</section>`;
  const end = p.ex && p.self == null
    ? `<section class="sec"><h2>How did yours compare?</h2><div class="row"><button class="btn ghost" data-fself="2">Just as good</button><button class="btn ghost" data-fself="1">Partly</button><button class="btn ghost" data-fself="0">Missed it</button></div></section>`
    : `<button class="btn wide" data-act="f-next">${F.i === 4 ? "See results" : "Next statement"}</button>`;
  return top + quote + verdict + mine + model + end;
}
function curPick() { const F = D().fallacy; return F.picks[F.i] || (F.picks[F.i] = { tries: [], res: null }); }
function pickFallacy(choice) {
  const F = D().fallacy; if (F.done) return;
  const item = FA.BANK[F.q[F.i].id], p = curPick();
  p.unk = null;
  if (p.res || p.tries.includes(choice)) { render(); return; }
  if (choice === item.a) p.res = p.tries.length === 0 && !p.hint ? "g" : "y";
  else { p.tries.push(choice); if (p.tries.length >= 2) p.res = "r"; }
  if (p.res) {
    const m = S.fm[item.a] || (S.fm[item.a] = { s: 0, c: 0 }); m.s++; if (p.res === "g") m.c++;
    if (item.a !== "none") srsAdd("fa:" + item.a, p.res !== "g");
    addXP(p.res === "g" ? 10 : p.res === "y" ? 5 : 0);
  }
  save(); render(); if (p.res) window.scrollTo({ top: 0 });
}
/* typed answers: forgiving match against names, nicknames and small typos */
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, " ")
  .replace(/\b(the|a|an|fallacy|fallacies|its|it|s|this|that|is|was|of|called|example)\b/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
function matchFallacy(input) {
  const s = norm(input); if (!s) return null;
  let best = null, bs = 99, bl = 0;
  for (const [key, list] of Object.entries(FA.ALIASES)) for (const raw of list) {
    const a = norm(raw); if (!a) continue;
    let sc = 99;
    if (s === a) sc = 0;
    else if (a.length >= 5 && (" " + s + " ").includes(" " + a + " ")) sc = 0.5;
    else { const tol = a.length <= 5 ? 1 : a.length <= 10 ? 2 : 3, dd = lev(s, a); if (dd <= tol) sc = dd; }
    if (sc === 99) continue;
    if (sc < bs || (sc === bs && a.length > bl)) { best = key; bs = sc; bl = a.length; }
  }
  return best;
}
let E = null;
const comboMult = c => 1 + Math.min(4, Math.floor(c / 3)) * 0.5;
function eRound() { if (E.pos >= E.queue.length) { E.queue = shuffle(FA.BANK.map(b => b.id)); E.pos = 0; } const id = E.queue[E.pos++]; E.cur = { id, options: makeOptions(FA.BANK[id], Math.random) }; E.t = 20; E.picked = null; }
function vEndless() {
  if (!E || E.over) {
    const over = E && E.over;
    return head("Endless fallacies", over ? "Out of flags" : `Best: ${S.endlessBest}`) + `<section class="card" style="display:flex;flex-direction:column;gap:12px">
      ${over ? `<p class="big">${E.score}</p><p>${E.correct} correct of ${E.answered}. Longest run: ${E.bestCombo}.${E.score >= S.endlessBest && E.score > 0 ? " New best!" : ""}</p>` : `<p>Statements keep coming. 20 seconds each, 3 flags. Every 3 correct in a row adds ×0.5 to your multiplier.</p>`}
      <button class="btn wide" data-act="e-start">${over ? "Play again" : "Start"}</button></section>`;
  }
  const item = FA.BANK[E.cur.id];
  let verdict = "";
  if (E.picked) verdict = E.picked === item.a ? fVerdict(item, "", "Good call", "+" + E.last, E.lives <= 0 ? "See results" : "Next", "e-next") : fVerdict(item, "r", E.picked === "__t" ? "Time's up" : "Missed call", "−1 flag", E.lives <= 0 ? "See results" : "Next", "e-next");
  return `<div class="rushhud" style="padding-top:14px"><div class="lives">${[0, 1, 2].map(i => `<i class="${i < E.lives ? "" : "x"}"></i>`).join("")}</div>
    <div class="eyebrow">×${comboMult(E.combo)}</div><div class="big">${E.score}</div></div>
    ${E.picked ? verdict : `<div class="lvl"><i id="et" style="width:${E.t / 20 * 100}%"></i></div>`}
    ${fallacyQ(item, E.cur.options, E.picked && E.picked !== "__t" ? [E.picked] : [], !!E.picked, "epick")}`;
}
function pickEndless(choice) {
  if (!E || E.over || E.picked) return;
  const item = FA.BANK[E.cur.id];
  E.picked = choice; E.answered++;
  if (choice === item.a) { const pts = Math.round((100 + Math.ceil(E.t) * 5) * comboMult(E.combo)); E.score += pts; E.last = pts; E.combo++; E.correct++; E.bestCombo = Math.max(E.bestCombo, E.combo); }
  else { E.lives--; E.combo = 0; if (item.a !== "none") srsAdd("fa:" + item.a, true); }
  render(); window.scrollTo({ top: 0 });
}

function vRulebook() {
  return head(`${FA.ORDER.length} fallacies`, "The rulebook", `<p class="muted">Each with the question to ask yourself and something you can say back. Your accuracy shows beside the name.</p>`) +
    `<div class="list">${FA.ORDER.map(id => { const f = FA.F[id], m = S.fm[id]; return `<div class="card"><h3>${esc(f.name)}${m ? ` <span class="tag">${Math.round(m.c / m.s * 100)}%</span>` : ""}</h3>${f.latin ? `<p class="small muted">${esc(f.latin)}</p>` : ""}<p style="margin-top:6px">${esc(f.def)}</p><p class="small muted" style="margin-top:6px"><b>Ask:</b> ${esc(f.ask)}</p><p class="small" style="margin-top:6px"><b>When you hear it, say:</b> “${esc(f.say)}”</p></div>`; }).join("")}</div>`;
}

/* cosmos */
let LR = null;
const ytSearch = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
function cosmosHtml(cs, daily) {
  const L = CO[cs.i];
  const top = head(`${daily ? "Today's lesson" : "Lesson"} ${cs.i + 1} of ${CO.length} · ${esc(L.tag)}`, esc(L.title));
  if (cs.stage === 0) return top + `<section class="lesson">${L.body.map(p => `<p>${esc(p)}</p>`).join("")}</section><button class="btn wide" data-act="co-next">Quiz me</button>`;
  if (cs.stage <= L.quiz.length) {
    const qi = cs.stage - 1, q = L.quiz[qi], a = cs.ans[qi];
    const order = cs.order && cs.order[qi] ? cs.order[qi] : q.o.map((_, i) => i);
    return top + pips(cs.ans.map(x => x == null ? "" : x ? "g" : "r"), L.quiz.length, qi) + `<h2>${esc(q.q)}</h2>
      <div class="opts ${a != null ? "locked" : ""}">${order.map(i => `<button class="opt ${a != null && i === q.a ? "right" : ""} ${a != null && cs.pick[qi] === i && i !== q.a ? "wrong" : ""}" data-co="${i}" ${a != null ? "disabled" : ""}><b>${esc(q.o[i])}</b></button>`).join("")}</div>
      ${a != null ? `<p class="why">${a ? "<b>Right.</b> " : "<b>Not quite.</b> "}${esc(q.why)}</p><button class="btn wide" data-act="co-next">${cs.stage < L.quiz.length ? "Next question" : "Finish"}</button>` : ""}`;
  }
  return top + `<section class="fact"><b>Did you know?</b>${esc(L.fact)}</section>
    <section class="card" style="display:flex;flex-direction:column;gap:10px"><p><b>${cs.ans.filter(Boolean).length}/${L.quiz.length}</b> correct. These questions return in your memory review tomorrow, then in 3 days, a week, and so on.</p>
    <a class="btn ghost" href="${ytSearch(L.watch)}" target="_blank" rel="noopener">Find a video on this</a>
    <p class="small muted">Opens a YouTube search. Pick one good video and add it to your Watch queue instead of browsing.</p></section>
    <div class="row"><button class="btn" data-go="${daily ? "today" : "library"}">${daily ? "Back to today" : "Back to library"}</button></div>`;
}
function coStateInit(cs) { if (!cs.order) cs.order = CO[cs.i].quiz.map(q => shuffle(q.o.map((_, i) => i))); if (!cs.pick) cs.pick = []; return cs; }
const vCosmos = () => cosmosHtml(coStateInit(D().cosmos), true);
const vLesson = () => LR ? cosmosHtml(coStateInit(LR), false) : vLibrary();
function coAct(daily, kind, val) {
  const cs = daily ? D().cosmos : LR, L = CO[cs.i];
  if (kind === "pick") {
    const qi = cs.stage - 1; if (cs.ans[qi] != null) return;
    cs.pick[qi] = val; cs.ans[qi] = val === L.quiz[qi].a; addXP(cs.ans[qi] ? 5 : 0);
  } else {
    cs.stage++;
    if (cs.stage > L.quiz.length) {
      L.quiz.forEach((_, qi) => srsAdd(`co:${cs.i}:${qi}`, cs.ans[qi] === false));
      if (!S.cosmosDone.includes(cs.i)) { S.cosmosDone.push(cs.i); addXP(10, true); }
      if (daily && !cs.done) { cs.done = true; save(); checkGoal(); }
    }
    window.scrollTo({ top: 0 });
  }
  save(); render();
}
function vLibrary() {
  return head(`${S.cosmosDone.length} of ${CO.length} done`, "Cosmos library", `<p class="muted">Read ahead or revisit any lesson.</p>`) +
    `<div class="list">${CO.map((L, i) => `<button class="li" data-lesson="${i}"><span class="tx"><b>${esc(L.title)}</b><span>${esc(L.tag)}</span></span>${S.cosmosDone.includes(i) ? `<span class="ok">${CHECK}</span>` : ""}</button>`).join("")}</div>`;
}

/* both sides: learn the strongest case on each side, then recall it */
let SR = null;
const recallBox = (T, o) => o.map(si => `<label for="r${si}"><b>${esc(T.sides[si].name)}</b></label><textarea id="r${si}" placeholder="The strongest point for this side…"></textarea>`).join("");
function compareBlock(T, o, mine) {
  return o.map((si, k) => `<section class="sidecard ${k ? "b" : "a"}"><h3>${esc(T.sides[si].name)}</h3>${mine && mine[si] ? `<p class="small" style="margin-bottom:8px"><b>You wrote:</b> ${esc(mine[si])}</p>` : ""}<ul>${T.sides[si].pts.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>`).join("");
}
const rateRow = attr => `<div class="row"><button class="btn ghost" data-${attr}="2">Got both</button><button class="btn ghost" data-${attr}="1">Got one</button><button class="btn ghost" data-${attr}="0">Neither</button></div>`;
function sidesHtml(ss, daily) {
  if (ss.v !== 2) { if (!ss.done) { ss.stage = 0; ss.chk = []; } else ss.stage = 4; ss.v = 2; }
  const T = SD[ss.i], o = ss.flip ? [1, 0] : [0, 1];
  const top = head(`${daily ? "Today's debate" : "Debate"} · ${ss.i + 1} of ${SD.length}`, esc(T.q));
  if (ss.stage === 0) return top + `<p class="muted">No need to pick a side. The goal is to understand the best case on each, so you could explain either one to someone.</p>
    <section class="card"><h3 style="margin-bottom:8px">Facts both sides can work from</h3><ul class="facts">${T.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></section>
    ${o.map((si, k) => `<section class="sidecard ${k ? "b" : "a"}"><h3>The case: ${esc(T.sides[si].name)}</h3><ul>${T.sides[si].pts.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>`).join("")}
    <section class="crux"><b>What the disagreement really comes down to</b>${esc(T.crux)}</section>
    <button class="btn wide" data-act="sd-next">Test yourself</button>`;
  if (ss.stage === 1) {
    const all = T.check.every((_, i) => ss.chk[i] != null);
    return top + `<p>Which side would make each argument?</p>
      ${T.check.map((c, i) => { const a = ss.chk[i]; return `<div class="chk"><p>${esc(c.s)}</p><div class="row">${o.map(si => `<button data-chk="${i}:${si}" class="${a != null && si === c.side ? "right" : a === si ? "wrong" : ""}" ${a != null ? "disabled" : ""}>${esc(T.sides[si].name)}</button>`).join("")}</div></div>`; }).join("")}
      ${all ? `<button class="btn wide" data-act="sd-next">Continue</button>` : ""}`;
  }
  if (ss.stage === 2) return top + `<h2>Now from memory</h2><p class="muted">Without scrolling back: what's the strongest point for each side? A few words each is enough.</p>
    ${recallBox(T, o)}
    <div class="row"><button class="btn" data-act="sd-recall">Compare</button><button class="btn ghost" data-act="sd-skip">Skip</button></div>`;
  if (ss.stage === 3) return top + `<h2>How did you do?</h2>` + compareBlock(T, o, ss.mine) + rateRow("sdself");
  const placed = ss.chk.filter((a, i) => a === T.check[i].side).length;
  return top + `<section class="card"><p class="big">${placed}/${T.check.length}</p><p>arguments placed correctly${ss.self != null ? `, and you recalled ${["neither side's", "one side's", "both sides'"][ss.self]} best point` : ""}. You'll recall both sides again tomorrow, then in 3 days, a week, and further apart.</p></section>
    <section class="crux"><b>Remember the crux</b>${esc(T.crux)}</section>
    <button class="btn wide" data-go="${daily ? "today" : "archive"}">${daily ? "Back to today" : "Back to debates"}</button>`;
}
const vSides = () => sidesHtml(D().sides, true);
const vDebate = () => SR ? sidesHtml(SR, false) : vArchive();
function sdAct(daily, kind, a, b) {
  const ss = daily ? D().sides : SR, T = SD[ss.i];
  if (kind === "chk") { const i = +a; if (ss.chk[i] != null) return; ss.chk[i] = +b; addXP(+b === T.check[i].side ? 5 : 0); }
  else if (kind === "next") { ss.stage++; window.scrollTo({ top: 0 }); }
  else if (kind === "recall") {
    const m = {}; [0, 1].forEach(si => { const t = $("#r" + si); m[si] = t ? t.value.trim() : ""; });
    if (!m[0] && !m[1]) { toast("Write at least one point, or tap Skip"); return; }
    ss.mine = m; ss.stage = 3;
    S.notes.push({ d: today, i: ss.i, t: T.sides.map((sd, si) => m[si] ? sd.name + ": " + m[si] : "").filter(Boolean).join(" · ") });
    window.scrollTo({ top: 0 });
  }
  else if (kind === "skip" || kind === "self") {
    ss.self = kind === "self" ? +a : null;
    if (ss.self === 2) S.bothCount = (S.bothCount || 0) + 1;
    T.check.forEach((c, i) => srsAdd(`sd:${ss.i}:${i}`, ss.chk[i] !== c.side));
    srsAdd("sr:" + ss.i, ss.self !== 2);
    if (!S.sidesDone.includes(ss.i)) S.sidesDone.push(ss.i);
    ss.stage = 4; addXP(15 + (ss.self || 0) * 5);
    if (daily && !ss.done) { ss.done = true; save(); checkGoal(); }
    window.scrollTo({ top: 0 });
  }
  save(); render();
}
function vArchive() {
  return head(`${S.sidesDone.length} of ${SD.length} read`, "Debates", `<p class="muted">Every contested question, from both sides.</p>`) +
    `<div class="list">${SD.map((T, i) => `<button class="li" data-debate="${i}"><span class="tx"><b>${esc(T.q)}</b></span>${S.sidesDone.includes(i) ? `<span class="ok">${CHECK}</span>` : ""}</button>`).join("")}</div>` +
    (S.notes.length ? `<h2>What you recalled</h2><div class="list">${S.notes.slice().reverse().map(n => `<div class="card"><p class="small muted">${esc(n.d)} · ${esc(SD[n.i] ? SD[n.i].q : "")}</p><p>${esc(n.t)}</p></div>`).join("")}</div>` : "");
}

/* memory review */
function vReview() {
  const R = D().review;
  if (!R.cards.length) return head("Memory review", "Nothing due today") + `<p>Ideas you learn come back after 1, 3, 7, 14, 30 and 90 days. Check back tomorrow.</p><button class="btn wide" data-go="today">Back to today</button>`;
  const res = R.res.map(x => x == null ? "" : x ? "g" : "r");
  if (R.done) {
    const n = R.res.filter(Boolean).length;
    return head("Memory review", "Reviewed") + pips(res, R.cards.length, -1) + `<section class="card"><p class="big">${n}/${R.cards.length}</p><p>remembered. Correct ideas move further out (3 days, a week, a month…). Missed ones come back tomorrow.</p></section><button class="btn wide" data-go="today">Back to today</button>`;
  }
  const c = R.cards[R.i], a = R.res[R.i], pk = R.picks[R.i];
  const top = head(`Memory review · ${R.i + 1} of ${R.cards.length}`, "Do you remember?", pips(res, R.cards.length, R.i));
  const next = `<button class="btn wide" data-act="rv-next">${R.i < R.cards.length - 1 ? "Next" : "Finish"}</button>`;
  const box = S.srs[c.id] ? S.srs[c.id].b : 0;
  const stage = `<p class="small muted">${["New idea", "Learning", "Learning", "Getting strong", "Strong", "Mastered"][box]} · next gap if right: ${INT[Math.min(box + 1, 5)]} days</p>`;
  if (c.t === "co") {
    const L = CO[c.i], q = L.quiz[c.q];
    return top + `<p><span class="tag">Cosmos · ${esc(L.title)}</span></p>${stage}<h2>${esc(q.q)}</h2>
      <div class="opts ${a != null ? "locked" : ""}">${c.order.map(i => `<button class="opt ${a != null && i === q.a ? "right" : ""} ${a != null && pk === i && i !== q.a ? "wrong" : ""}" data-rv="${i}" ${a != null ? "disabled" : ""}><b>${esc(q.o[i])}</b></button>`).join("")}</div>
      ${a != null ? `<p class="why">${esc(q.why)}</p>${next}` : ""}`;
  }
  if (c.t === "fa") {
    const it = FA.BANK[c.item], f = FA.F[c.f];
    const tagline = `<p><span class="tag">Fallacies</span></p>${stage}`;
    const prompt = c.def ? `<h2>Which fallacy is this?</h2><blockquote class="quote" style="margin:0">${esc(f.def)}</blockquote>` : `<p class="eyebrow">Someone says:</p><blockquote class="quote" style="margin:0">${esc(it.t)}</blockquote>`;
    if (a != null && c.nm == null) return top + tagline + prompt + next;
    if (c.nm == null) return top + tagline + prompt + (c.unk ? `<p class="nudge">I don't recognise “${esc(c.unk)}”. Try again.</p>` : "") + `
      <form id="rvname" class="sec"><label for="rvin"><b>Name the fallacy</b></label><input type="text" id="rvin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type or say it" enterkeyhint="go"><button class="btn wide" type="submit">Check</button></form>
      ${c.hint ? `<div class="opts">${c.opts.map(id => `<button class="opt" data-rvf="${id}"><b>${esc(FA.F[id].name)}</b></button>`).join("")}</div>` : `<button class="btn ghost wide" data-act="rv-hint">Stuck? Show choices</button>`}`;
    const right = c.nm === c.f;
    const verdict = `<p class="why">${right ? (c.hint ? "<b>Right</b>, but with the choices shown, so it comes back tomorrow to lock it in." : "<b>Right.</b>") : `<b>Not ${esc(fName(c.nm))}.</b> It's <b>${esc(f.name)}</b>: ${esc(f.def)}`}</p>`;
    if (c.ex == null) return top + tagline + prompt + verdict + `<h2>What would you say back?</h2><textarea id="rvex" placeholder="Your reply…"></textarea>
      <div class="row"><button class="btn" data-act="rv-ex">Compare</button><button class="btn ghost" data-act="rv-skip">Skip</button></div>`;
    const cmp = (c.ex ? `<section class="card"><p class="eyebrow">You said</p><p>${esc(c.ex)}</p></section>` : "") + `<section class="crux"><b>What you could say</b>“${esc(f.say)}”</section>`;
    if (a == null) return top + tagline + prompt + verdict + cmp + `<h2>How did yours compare?</h2><div class="row"><button class="btn ghost" data-rvs="2">Just as good</button><button class="btn ghost" data-rvs="1">Partly</button><button class="btn ghost" data-rvs="0">Missed it</button></div>`;
    return top + tagline + prompt + verdict + cmp + next;
  }
  if (c.t === "sr") {
    const T = SD[c.i], o = c.flip ? [1, 0] : [0, 1];
    const intro = `<p><span class="tag">Both sides</span></p>${stage}<h2>${esc(T.q)}</h2>`;
    if (c.mine == null) return top + intro + `<p class="muted">From memory: what's the strongest point for each side?</p>${recallBox(T, o)}<div class="row"><button class="btn" data-act="sr-cmp">Compare</button></div>`;
    return top + intro + compareBlock(T, o, c.mine) + `<section class="crux"><b>The crux</b>${esc(T.crux)}</section>` + (a == null ? `<h2>How did you do?</h2>` + rateRow("srs") : next);
  }
  if (c.t === "sd") {
    const T = SD[c.i], ch = T.check[c.c], o = c.flip ? [1, 0] : [0, 1];
    return top + `<p><span class="tag">Both sides · ${esc(T.q)}</span></p>${stage}<h2>Which side would argue this?</h2><blockquote class="quote" style="margin:0">${esc(ch.s)}</blockquote>
      <div class="chk"><div class="row">${o.map(si => `<button data-rv="${si}" class="${a != null && si === ch.side ? "right" : a != null && pk === si ? "wrong" : ""}" ${a != null ? "disabled" : ""}>${esc(T.sides[si].name)}</button>`).join("")}</div></div>
      ${a != null ? `<p class="why"><b>The crux:</b> ${esc(T.crux)}</p>${next}` : ""}`;
  }
  const p = PZ[c.p];
  ensurePuzzle("rev-" + today + "-" + R.i, p, { strict: true, onEnd: r => { if (R.res[R.i] != null) return; R.res[R.i] = r.solved; srsGrade(c.id, r.solved); addXP(r.solved ? 5 : 0); save(); render(); } });
  if (a != null && !CG.over) { CG.over = true; CG.msg = "Already reviewed."; }
  return top + `<p><span class="tag">Chess · a puzzle you missed before</span></p>${stage}` + chessPanel(next);
}
function rvFa(kind, v) {
  const R = D().review, c = R.cards[R.i];
  if (R.res[R.i] != null) return;
  if (kind === "name") { const k = matchFallacy(v); if (!k) c.unk = v; else { c.unk = null; c.nm = k; } }
  else if (kind === "pick") c.nm = v;
  else if (kind === "hint") c.hint = true;
  else if (kind === "ex") { const t = $("#rvex"); c.ex = t ? t.value.trim() : ""; if (!c.ex) { toast("Write a reply first, or tap Skip"); c.ex = null; return; } }
  else if (kind === "skip" || kind === "self") {
    if (kind === "skip") c.ex = "";
    const ok = c.nm === c.f && !c.hint && (kind === "skip" || +v > 0);
    R.res[R.i] = ok; srsGrade(c.id, ok); addXP(ok ? 5 : 0);
  }
  save(); render();
}
function rvPick(v) {
  const R = D().review, c = R.cards[R.i];
  if (R.res[R.i] != null) return;
  let ok;
  if (c.t === "co") { v = +v; ok = v === CO[c.i].quiz[c.q].a; }
  else if (c.t === "fa") ok = v === c.f;
  else { v = +v; ok = v === SD[c.i].check[c.c].side; }
  R.picks[R.i] = v; R.res[R.i] = ok; srsGrade(c.id, ok); addXP(ok ? 5 : 0); save(); render();
}

/* daily reminder (web push) */
const VAPID_PUBLIC = "BBAez6Wjf_eF4gsGmqMsSZATM0vU47gmyr_ch5ADVvdoJIlsGs0gyBlWDDHVYsLxdpgQgwAd2gXjjvte_vYksNM";
const b64u = x => { const pd = "=".repeat((4 - x.length % 4) % 4), b = atob((x + pd).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, c => c.charCodeAt(0)); };
function reminderHtml() {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const can = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const pr = S.push || {};
  let body;
  if (!standalone) body = `<p class="small">Open Orbit from its Home Screen icon (not from Safari) to turn on reminders. iPhones only allow notifications for apps on the Home Screen.</p>`;
  else if (!can) body = `<p class="small">This device can't receive web notifications. iPhones need iOS 16.4 or newer.</p>`;
  else body = `<div class="row" style="align-items:center"><label for="rtime" style="flex:1"><b>Remind me at</b></label><input type="time" id="rtime" value="${esc(pr.time || "19:00")}" style="flex:1"></div>
    <button class="btn wide" data-act="push-on">${pr.code ? "Update reminder" : "Turn on reminders"}</button>
    ${pr.code ? `<p class="small"><b>Last step:</b> send this code to Claude. It tells the daily reminder how to reach this phone at ${esc(pr.time)}. If you change the time, send the new code.</p>
      <textarea id="pushcode" readonly>${esc(pr.code)}</textarea>
      <div class="row"><button class="btn ghost" data-act="push-share">Share code</button><button class="btn ghost" data-act="push-copy">Copy code</button></div>
      <button class="btn ghost wide" data-act="push-test">Show a test notification</button>` : ""}`;
  return `<section class="sec"><h2>Daily reminder</h2>${body}</section>`;
}
async function pushOn() {
  const tEl = $("#rtime"), time = tEl && tEl.value ? tEl.value : "19:00";
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { toast("Notifications are off. Allow them in Settings → Notifications → Orbit."); return; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUBLIC) });
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    S.push = { time, tz, code: JSON.stringify({ sub: sub.toJSON(), time, tz }) };
    save(); render(); toast("Allowed. One last step below.");
  } catch (err) { toast("Couldn't turn on reminders: " + (err && err.message ? err.message : err)); }
}
function syncState() {
  if (!("caches" in window)) return;
  const j = JSON.stringify({ last: S.streak.last, cur: S.streak.cur, freezes: S.streak.freezes });
  if (j === syncState.prev) return;
  syncState.prev = j;
  caches.open("orbit-state").then(c => c.put("state.json", new Response(j, { headers: { "content-type": "application/json" } }))).catch(() => {});
}

/* chess level */
function ratingForms() {
  const cc = S.chess.cc;
  return `<section class="sec"><h2>Your chess level</h2>
    <p class="small muted">Puzzles are picked near your rating, now <b>${S.chess.r}</b>.${cc ? ` Linked to chess.com as <b>${esc(cc.u)}</b> (best puzzle rating ${cc.best}).` : ""} chess.com only shares your best-ever puzzle rating, so lower it below if you're not at your peak.</p>
    <form id="ccform" class="row"><input type="text" id="ccuser" style="flex:2" placeholder="chess.com username" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(cc ? cc.u : "")}"><button class="btn" type="submit">Get rating</button></form>
    <form id="rform" class="row"><input type="text" id="rval" style="flex:2" inputmode="numeric" placeholder="Or type a rating, e.g. 1400" autocomplete="off"><button class="btn ghost" type="submit">Set</button></form></section>`;
}
function setRating(r) {
  S.chess.r = Math.max(400, Math.min(3000, Math.round(r)));
  const c = D().chess;
  if (c && !c.done && c.i === 0 && !c.res.length) { c.ids = dailyChessIds(today); CG = null; }
  S.ratedCur = null; save(); render();
}
async function linkChessCom(u) {
  u = String(u || "").trim().toLowerCase();
  if (!/^[a-z0-9_-]{3,25}$/.test(u)) { toast("That doesn't look like a chess.com username"); return; }
  toast("Asking chess.com…");
  try {
    const r = await fetch("https://api.chess.com/pub/player/" + encodeURIComponent(u) + "/stats");
    if (r.status === 404) throw new Error("No chess.com player with that name");
    if (!r.ok) throw new Error("chess.com didn't answer. Try again later.");
    const d = await r.json(), best = d.tactics && d.tactics.highest && d.tactics.highest.rating;
    if (!best) throw new Error("That account has no puzzle rating yet");
    S.chess.cc = { u, best, at: today }; setRating(best); toast("Puzzle rating set to " + S.chess.r);
  } catch (err) { toast(err && err.message ? err.message : "Couldn't reach chess.com"); }
}

/* watch */
function ytId(u) {
  u = String(u || "").trim();
  const m = u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(u) ? u : null;
}
function vWatch() {
  const d = D(), next = S.videos.find(v => !v.w), watched = S.videos.filter(v => v.w);
  const L = CO[d.cosmos.i];
  let main;
  if (d.video && !d.extra) {
    main = `<section class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Done for today</h2><p>You watched today's video. The next one unlocks tomorrow, so one good video doesn't turn into an hour of autoplay.</p>${next ? `<button class="btn ghost" data-act="v-extra">Watch one more anyway</button>` : ""}</section>`;
  } else if (next) {
    main = `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(next.id)}?rel=0&modestbranding=1&playsinline=1" title="${esc(next.t || "Video")}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
      <h2>${esc(next.t || "Next in your queue")}</h2>
      <div class="row"><button class="btn" data-act="v-done" data-id="${esc(next.id)}">I watched it</button><a class="btn ghost" href="https://www.youtube.com/watch?v=${encodeURIComponent(next.id)}" target="_blank" rel="noopener">Open in YouTube</a></div>
      <p class="small muted">If the player doesn't load here, use Open in YouTube, then come back and tap I watched it.</p>`;
  } else main = `<section class="card"><h2>Your queue is empty</h2><p style="margin-top:6px">Add videos you actually want to learn from. You'll get one a day, without the feed.</p></section>`;
  const list = S.videos.filter(v => !v.w).map((v, i) => `<div class="li"><span class="tx"><b>${esc(v.t || "Untitled video")}</b><span>${i === 0 ? "Up next" : "In queue"}</span></span><button class="x" data-vdel="${esc(v.id)}" aria-label="Remove">✕</button></div>`).join("");
  return head("One video a day", "Watch") + main + `
    <section class="sec"><h2>Add to your queue</h2>
      <form id="vform" style="display:flex;flex-direction:column;gap:8px">
        <input type="url" id="vurl" placeholder="Paste a YouTube link" autocomplete="off" inputmode="url">
        <input type="text" id="vtitle" placeholder="Title (optional)" autocomplete="off">
        <button class="btn" type="submit">Add video</button>
      </form>
      <p class="small muted">Need ideas? Today's lesson is <b>${esc(L.title)}</b>. <a href="${ytSearch(L.watch)}" target="_blank" rel="noopener">Search for a video on it</a>, copy the link of one good one, and paste it here. Channels like PBS Space Time, Kurzgesagt, Veritasium, ScienceClic and Sabine Hossenfelder cover these topics.</p>
    </section>
    ${list ? `<section class="sec"><h2>Queue</h2><div class="list">${list}</div></section>` : ""}
    ${watched.length ? `<p class="small muted">${watched.length} video${watched.length === 1 ? "" : "s"} watched so far.</p>` : ""}`;
}

/* practice & me */
function vPractice() {
  const card = (go, t, title, sub, color) => `<button class="task" data-go="${go}" style="--c:${color}"><span class="ic">${IC[t]}</span><span class="tx"><b>${title}</b><span>${sub}</span></span></button>`;
  return head("Train any time", "Practice") + `<section class="sec"><h2>Chess</h2>
      ${card("rated", "chess", "Rated puzzles", `Your rating: ${S.chess.r}`, "var(--t-chess)")}
      ${card("rush", "chess", "Puzzle Rush", `3 minutes · best ${S.rushBest}`, "var(--t-chess)")}</section>
    <section class="sec"><h2>Reasoning</h2>
      ${card("endless", "fallacy", "Endless fallacies", `Best ${S.endlessBest}`, "var(--t-fallacy)")}
      ${card("rulebook", "fallacy", "The rulebook", `${FA.ORDER.length} fallacies explained`, "var(--t-fallacy)")}</section>
    <section class="sec"><h2>Ideas</h2>
      ${card("library", "cosmos", "Cosmos library", `${S.cosmosDone.length} of ${CO.length} lessons`, "var(--t-cosmos)")}
      ${card("archive", "sides", "Debates", `${S.sidesDone.length} of ${SD.length} read · your notes`, "var(--t-sides)")}</section>`;
}
let importArmed = false;
function vMe() {
  const lv = level(), cur = curStreak();
  const ids = Object.values(S.srs), dueWeek = ids.filter(c => c.due <= addDays(today, 7)).length;
  const boxes = [ids.filter(c => c.b <= 1).length, ids.filter(c => c.b >= 2 && c.b <= 3).length, ids.filter(c => c.b === 4).length, ids.filter(c => c.b >= 5).length];
  const start = addDays(today, -(7 * 15 + keyDate(today).getDay()));
  const cells = Array.from({ length: 7 * 16 }, (_, i) => { const k = addDays(start, i), d = S.days[k] || {}, x = d.xp || 0; const fut = k > today; return `<i class="${fut ? "fut" : ""} ${d.frozen ? "ice" : x >= 120 ? "l3" : x >= 50 ? "l2" : x > 0 ? "l1" : ""} ${d.goalMet ? "g" : ""}" title="${k}: ${x} XP"></i>`; }).join("");
  const mast = FA.ORDER.filter(id => S.fm[id]).map(id => { const m = S.fm[id], pc = Math.round(m.c / m.s * 100); return `<div class="mast"><span>${esc(FA.F[id].name)}</span><i><b style="width:${pc}%"></b></i><span>${pc}%</span></div>`; }).join("");
  return head(`Level ${lv.l} · ${S.xp} XP total`, "Your progress", `<div class="lvl"><i style="width:${lv.into / lv.need * 100}%"></i></div><p class="small muted">${lv.need - lv.into} XP to level ${lv.l + 1}</p>`) + `
    <div class="stats">
      <div><b>${cur}</b><span>Day streak</span></div><div><b>${S.streak.best}</b><span>Best streak</span></div><div><b>${S.streak.freezes}</b><span>Freezes (max 2)</span></div>
      <div><b>${S.chess.r}</b><span>Puzzle rating</span></div><div><b>${S.cosmosDone.length}</b><span>Lessons</span></div><div><b>${S.sidesDone.length}</b><span>Debates</span></div>
    </div>
    <p class="small muted">You earn a streak freeze every 7 days in a row. It's used automatically if you miss a day.</p>
    <section class="sec"><h2>Memory</h2>
      <div class="stats"><div><b>${boxes[0]}</b><span>Learning</span></div><div><b>${boxes[1]}</b><span>Getting strong</span></div><div><b>${boxes[2] + boxes[3]}</b><span>Strong (30d+)</span></div></div>
      <p class="small muted">${ids.length} ideas tracked · ${dueWeek} due in the next 7 days.</p></section>
    <section class="sec"><h2>Last 16 weeks</h2><div class="heat">${cells}</div><p class="small muted">Darker = more XP. Orange ring = goal met. Blue = freeze used.</p></section>
    ${mast ? `<section class="sec"><h2>Fallacy accuracy</h2>${mast}</section>` : ""}
    <section class="sec"><h2>Badges</h2><div class="badges">${BADGES.map(([id, name, desc]) => `<div class="badge ${S.badges[id] ? "" : "off"}">${MEDAL(S.badges[id] ? "#ff9f1a" : "#9aa0c4")}<b>${name}</b>${desc}</div>`).join("")}</div></section>
    ${reminderHtml()}
    ${ratingForms()}
    <section class="sec"><h2>Daily goal</h2><p class="small muted">How many of the 4 sessions count as a full day. Memory review is always included when ideas are due.</p>
      <div class="seg">${[1, 2, 3, 4].map(n => `<button data-goal="${n}" aria-pressed="${S.goal === n}">${n}</button>`).join("")}</div></section>
    <section class="sec"><h2>Make it a habit</h2>
      <div class="card small" style="display:flex;flex-direction:column;gap:8px">
        <p><b>Install:</b> open this page in Safari, tap Share, then Add to Home Screen. It opens full-screen like an app and works offline.</p>
        <p><b>Swap the habit:</b> put Orbit where Instagram was on your home screen, and set a Screen Time limit for the apps you want to use less.</p>
      </div></section>
    <section class="sec"><h2>Backup</h2><p class="small muted">Progress is saved on this device only. Copy a backup now and then, and paste it here to restore.</p>
      <div class="row"><button class="btn ghost" data-act="export">Copy backup</button><button class="btn ghost" data-act="import">${importArmed ? "Tap again to replace my data" : "Restore from backup"}</button></div>
      <textarea id="backup" placeholder="Backup text appears here, or paste one to restore"></textarea></section>`;
}

/* ---------- shell ---------- */
const VIEWS = { today: vToday, chess: vChess, fallacy: vFallacy, cosmos: vCosmos, sides: vSides, review: vReview, practice: vPractice, rated: vRated, rush: vRush, endless: vEndless, rulebook: vRulebook, library: vLibrary, lesson: vLesson, archive: vArchive, debate: vDebate, watch: vWatch, me: vMe };
const PARENT = { chess: "today", fallacy: "today", cosmos: "today", sides: "today", review: "today", rated: "practice", rush: "practice", endless: "practice", rulebook: "practice", library: "practice", archive: "practice", lesson: "library", debate: "archive" };
const TABOF = v => ({ today: "today", practice: "practice", watch: "watch", me: "me" })[v] || (["chess", "fallacy", "cosmos", "sides", "review"].includes(v) ? "today" : "practice");
let view = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "today";
function render() {
  if (dayKey() !== today) return rollover();
  const top = $("#top"), cur = curStreak(), lv = level();
  const chips = `<span class="chip">${FLAME(cur === 0).replace("<svg", '<svg style="width:20px;height:20px"')}${cur}</span><span class="chip">Lv ${lv.l}</span>`;
  top.className = "top" + (view === "today" ? " onbrand" : "");
  top.innerHTML = PARENT[view]
    ? `<button class="back" data-go="${PARENT[view]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Back</button>${chips}`
    : `<a class="logo" href="#today" data-go="today"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="16" cy="16" r="6" fill="currentColor"/><ellipse cx="16" cy="16" rx="14" ry="5.5" transform="rotate(-25 16 16)"/></svg>Orbit</a>${chips}`;
  $("#view").innerHTML = VIEWS[view]();
  const tab = TABOF(view);
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-current", b.dataset.go === tab ? "page" : "false"));
  syncState();
  document.querySelector('meta[name="theme-color"]').content = view === "today" ? "#2d4bf0" : getComputedStyle(document.body).backgroundColor;
}
function go(v) {
  if (!VIEWS[v]) v = "today";
  if (location.hash.slice(1) !== v) location.hash = v; else { setView(v); }
}
function setView(v) {
  if (view === "rush" && v !== "rush" && RU && RU.active) { RU.active = false; RU = null; }
  if (view === "endless" && v !== "endless" && E && !E.over) E = null;
  view = v; render(); window.scrollTo({ top: 0 });
}
function rollover() { today = dayKey(); CG = null; reconcile(); ensureDay(); render(); }

let toastT;
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2000); }
function celebrate(froze) {
  const cur = S.streak.cur;
  $("#modal").innerHTML = `<div class="scrim" data-act="close"><div class="modal" role="dialog" aria-modal="true">${FLAME(false).replace("<svg", '<svg class="fl"')}
    <p class="big">${cur}</p><h2>${cur === 1 ? "Streak started!" : cur + "-day streak!"}</h2>
    <p class="muted">Daily goal complete. +25 XP${froze ? ". You earned a streak freeze for a full week in a row." : "."}</p>
    <button class="btn wide" data-act="close">Keep going</button></div></div>`;
  confetti();
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("#confetti"), x = c.getContext("2d"); c.hidden = false;
  const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  const cols = ["#ff5b2e", "#2d4bf0", "#7b3fe4", "#0e9aab", "#ffc23d"];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2, y: H * 0.45, vx: (Math.random() - 0.5) * 26 * devicePixelRatio, vy: (-Math.random() * 22 - 6) * devicePixelRatio, s: (5 + Math.random() * 6) * devicePixelRatio, c: cols[Math.floor(Math.random() * 5)], r: Math.random() * 6 }));
  let f = 0;
  const step = () => { x.clearRect(0, 0, W, H); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.9 * devicePixelRatio; p.vx *= 0.98; p.r += 0.2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 110) requestAnimationFrame(step); else { c.hidden = true; } };
  step();
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-go],[data-act],[data-sq],[data-promo],[data-fpick],[data-epick],[data-co],[data-chk],[data-rv],[data-goal],[data-lesson],[data-debate],[data-vdel],[data-fself],[data-rvf],[data-rvs],[data-sdself],[data-srs]");
  if (!t) return;
  const ds = t.dataset;
  if (ds.go) { e.preventDefault(); $("#modal").innerHTML = ""; go(ds.go); return; }
  if (ds.sq) return tapSquare(ds.sq);
  if (ds.promo) return tryMove(ds.promo);
  if (ds.fpick) return pickFallacy(ds.fpick);
  if (ds.epick) return pickEndless(ds.epick);
  if (ds.co != null) return coAct(view === "cosmos", "pick", +ds.co);
  if (ds.sdself != null) return sdAct(view === "sides", "self", ds.sdself);
  if (ds.srs != null) { const R = D().review, c = R.cards[R.i]; if (R.res[R.i] != null) return; const v = +ds.srs, ok = v === 2; if (ok) S.bothCount = (S.bothCount || 0) + 1; R.res[R.i] = ok; srsGrade(c.id, ok); addXP(v * 3); save(); render(); return; }
  if (ds.chk) { const [i, s] = ds.chk.split(":"); return sdAct(view === "sides", "chk", i, s); }
  if (ds.rv != null) return rvPick(ds.rv);
  if (ds.rvf) return rvFa("pick", ds.rvf);
  if (ds.rvs != null) return rvFa("self", ds.rvs);
  if (ds.fself != null) { const p = curPick(), item = FA.BANK[D().fallacy.q[D().fallacy.i].id]; if (p.self != null) return; p.self = +ds.fself; addXP([0, 5, 10][p.self]); if (p.self === 0 && item.a !== "none") srsAdd("fa:" + item.a, true); save(); render(); return; }
  if (ds.goal) { S.goal = +ds.goal; save(); checkGoal(); render(); return; }
  if (ds.lesson) { const i = +ds.lesson; LR = { i, stage: 0, ans: [] }; go("lesson"); return; }
  if (ds.debate) { const i = +ds.debate; SR = { i, flip: Math.random() < 0.5, stage: 0, chk: [] }; go("debate"); return; }
  if (ds.vdel) { S.videos = S.videos.filter(v => v.id !== ds.vdel || v.w); save(); render(); return; }
  const a = ds.act, d = D();
  if (a === "close") { if (e.target === t || t.tagName === "BUTTON") $("#modal").innerHTML = ""; return; }
  if (a === "solution") return showSolution();
  if (a === "chess-next") { const c = d.chess; if (c.res[c.i] == null) return; CG = null; if (c.i >= 2) { c.done = true; save(); checkGoal(); } else c.i++; save(); render(); window.scrollTo({ top: 0 }); return; }
  if (a === "rated-next") { S.ratedCur = pickRated(); CG = null; save(); render(); return; }
  if (a === "rush-start") { RU = { active: true, over: false, score: 0, lives: 3, end: Date.now() + 180000, used: [], n: 0 }; nextRush(); render(); return; }
  if (a === "f-next") { const F = d.fallacy; const p = F.picks[F.i]; if (!p || !p.res || p.ex == null) return; if (F.i >= 4) { F.done = true; save(); checkGoal(); } else F.i++; save(); render(); window.scrollTo({ top: 0 }); return; }
  if (a === "e-start") { E = { over: false, lives: 3, score: 0, combo: 0, bestCombo: 0, correct: 0, answered: 0, last: 0, queue: shuffle(FA.BANK.map(b => b.id)), pos: 0 }; eRound(); render(); return; }
  if (a === "e-next") { if (!E || !E.picked) return; if (E.lives <= 0) { E.over = true; if (E.score > S.endlessBest) S.endlessBest = E.score; addXP(Math.round(E.correct * 3), true); save(); } else eRound(); render(); window.scrollTo({ top: 0 }); return; }
  if (a === "co-next") return coAct(view === "cosmos", "next");
  if (a === "sd-next") return sdAct(view === "sides", "next");
  if (a === "sd-recall") return sdAct(view === "sides", "recall");
  if (a === "sd-skip") return sdAct(view === "sides", "skip");
  if (a === "sr-cmp") { const R = D().review, c = R.cards[R.i], m = {}; [0, 1].forEach(si => { const t = $("#r" + si); m[si] = t ? t.value.trim() : ""; }); if (!m[0] && !m[1]) { toast("Write at least one point"); return; } c.mine = m; save(); render(); return; }
  if (a === "push-on") { pushOn(); return; }
  if (a === "push-copy") { const c = S.push && S.push.code; if (!c) return; try { navigator.clipboard.writeText(c).then(() => toast("Code copied"), () => { $("#pushcode").select(); toast("Code selected. Copy it."); }); } catch (err) { $("#pushcode").select(); } return; }
  if (a === "push-share") { const c = S.push && S.push.code; if (!c) return; if (navigator.share) navigator.share({ title: "Orbit reminder code", text: c }).catch(() => {}); else toast("Use Copy code instead"); return; }
  if (a === "push-test") { navigator.serviceWorker.ready.then(r => r.showNotification("Orbit", { body: "This is what your daily reminder looks like.", icon: "icon-192.png", tag: "orbit-test" })).catch(err => toast("Test failed: " + err.message)); return; }
  if (a === "f-hint") { curPick().hint = true; save(); render(); return; }
  if (a === "f-ex") { const t = $("#fex"), v = t ? t.value.trim() : ""; if (!v) { toast("Write a reply first, or tap Skip"); return; } curPick().ex = v; save(); render(); return; }
  if (a === "f-skip") { curPick().ex = ""; save(); render(); return; }
  if (a === "rv-hint") return rvFa("hint");
  if (a === "rv-ex") return rvFa("ex");
  if (a === "rv-skip") return rvFa("skip");
  if (a === "rv-next") { const R = d.review; if (R.res[R.i] == null) return; CG = null; if (R.i >= R.cards.length - 1) { R.done = true; addXP(10, true); save(); checkGoal(); } else R.i++; save(); render(); window.scrollTo({ top: 0 }); return; }
  if (a === "v-done") { const v = S.videos.find(x => x.id === ds.id && !x.w); if (v) { v.w = today; d.video = v.id; d.extra = false; addXP(15); checkBadges(); save(); render(); } return; }
  if (a === "v-extra") { d.extra = true; save(); render(); return; }
  if (a === "export") {
    const txt = JSON.stringify(S), box = $("#backup"); box.value = txt; box.select();
    try { navigator.clipboard.writeText(txt).then(() => toast("Backup copied"), () => toast("Backup selected below. Copy it.")); } catch (err) { toast("Backup selected below. Copy it."); }
    return;
  }
  if (a === "import") {
    const box = $("#backup");
    if (!importArmed) { importArmed = true; render(); toast("Paste your backup in the box, then tap again"); return; }
    importArmed = false;
    try { const o = JSON.parse($("#backup").value || box.value); if (typeof o.xp !== "number" || !o.days) throw 0; S = Object.assign(DEF(), o); save(); today = dayKey(); reconcile(); ensureDay(); toast("Backup restored"); render(); }
    catch (err) { toast("That doesn't look like an Orbit backup"); render(); }
  }
});
document.addEventListener("change", e => { if (e.target.id === "hints") { S.hints = e.target.checked; save(); render(); } });
document.addEventListener("submit", e => {
  const fid = e.target.id;
  if (fid === "fname") { e.preventDefault(); const v = $("#fin").value; if (!v.trim()) return; const k = matchFallacy(v); if (!k) { curPick().unk = v.trim(); save(); render(); } else pickFallacy(k); return; }
  if (fid === "rvname") { e.preventDefault(); const v = $("#rvin").value; if (v.trim()) rvFa("name", v.trim()); return; }
  if (fid === "ccform") { e.preventDefault(); linkChessCom($("#ccuser").value); return; }
  if (fid === "rform") { e.preventDefault(); const n = parseInt($("#rval").value, 10); if (!(n >= 400 && n <= 3000)) { toast("Enter a rating between 400 and 3000"); return; } setRating(n); toast("Puzzle rating set to " + S.chess.r); return; }
  if (e.target.id !== "vform") return;
  e.preventDefault();
  const id = ytId($("#vurl").value);
  if (!id) { toast("That isn't a YouTube link"); return; }
  if (S.videos.some(v => v.id === id && !v.w)) { toast("Already in your queue"); return; }
  S.videos.push({ id, t: $("#vtitle").value.trim().slice(0, 120), added: today, w: null }); save(); toast("Added to your queue"); render();
});
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); setView(VIEWS[h] ? h : "today"); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && dayKey() !== today) rollover(); });

setInterval(() => {
  if (dayKey() !== today) { rollover(); return; }
  if (view === "rush" && RU && RU.active) {
    const left = Math.max(0, Math.ceil((RU.end - Date.now()) / 1000)), el = $("#rt");
    if (el) el.textContent = Math.floor(left / 60) + ":" + pad(left % 60);
    if (left <= 0) endRush();
  }
  if (view === "endless" && E && !E.over && !E.picked && !document.hidden) {
    E.t = Math.max(0, E.t - 0.25); const b = $("#et"); if (b) b.style.width = (E.t / 20 * 100) + "%";
    if (E.t <= 0) pickEndless("__t");
  }
  const cd = $("#cd"); if (cd) cd.textContent = countdown();
}, 250);

for (const id of Object.keys(S.srs)) if (id.startsWith("ch:") && !PZ[id.slice(3)]) delete S.srs[id];
reconcile(); ensureDay(); checkBadges(); render();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
