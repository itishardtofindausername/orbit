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
const M1 = P.filter(p => p.k === "m1").sort((a, b) => a.r - b.r);
const M2 = P.filter(p => p.k === "m2").sort((a, b) => a.r - b.r);
const ord = (arr, salt) => shuffle(arr.map(p => p.id), mulberry32(hashStr("orbit-" + salt)));
const O1 = ord(M1, "m1"), O2a = ord(M2.slice(0, M2.length >> 1), "m2a"), O2b = ord(M2.slice(M2.length >> 1), "m2b");
const at = (o, n) => o[((n % o.length) + o.length) % o.length];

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
  if (t === "sd") { const T = SD[+a]; if (!T || !T.check[+b]) return null; return { id, t, i: +a, c: +b, flip: Math.random() < 0.5 }; }
  if (t === "ch") return P[+a] ? { id, t, p: +a } : null;
  return null;
}
function ensureDay() {
  const d = D();
  if (!d.chess) d.chess = { ids: [at(O1, dayNo(today)), at(O2a, dayNo(today)), at(O2b, dayNo(today))], i: 0, res: [], done: false };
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
  ["mind", "Open mind", "View shifted 3 times", () => S.shifts >= 3],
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
  CG = { p, ctx: o.ctx, step: 0, fen: p.fen, sel: null, last: null, bad: null, missed: false, solved: false, over: false, busy: false, promo: null, msg: "", mcls: "", strict: !!o.strict, rated: !!o.rated, onEnd: o.onEnd, delta: null };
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
    <p class="prompt"><i class="${me}"></i>${me === "w" ? "White" : "Black"} to move · mate in ${G.p.k === "m1" ? 1 : 2}<span class="muted small" style="margin-left:auto">puzzle ${G.p.r}</span></p>
    ${boardHtml()}${promo}
    <p class="msg ${G.mcls}">${esc(G.msg)}${delta}</p>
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
    G.busy = true; G.msg = "Good. Now your opponent replies…"; G.mcls = ""; render();
    setTimeout(() => { if (G !== CG) return; G.fen = ok.rf; G.last = [ok.r.slice(0, 2), ok.r.slice(2, 4)]; G.step++; G.busy = false; G.msg = "Finish it."; render(); }, 650);
    return;
  }
  G.step++;
  if (G.step >= G.p.steps.length) {
    G.solved = true; G.over = true; G.msg = "Checkmate!"; G.mcls = "good";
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
      ${task("fallacy", "Flag the fallacy", "5 statements: spot the flawed reasoning", "var(--t-fallacy)", stt(d.fallacy), dots(d.fallacy.picks.map(p => p && p.res), 5, d.fallacy.done ? -1 : d.fallacy.i))}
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
  const top = head(`Daily chess · puzzle ${Math.min(c.i + 1, 3)} of 3 · rating ${S.chess.r}`, c.done ? "Chess done" : "Find the checkmate", pips(c.res, 3, c.done ? -1 : c.i));
  if (c.done) {
    const n = c.res.filter(r => r === "g").length;
    return top + `<section class="card"><p class="big">${n}/3</p><p>solved on the first try. Your puzzle rating is <b>${S.chess.r}</b>.</p><p class="small muted" style="margin-top:8px">Puzzles you missed come back in your memory review.</p></section>
      <div class="row"><button class="btn" data-go="today">Back to today</button><button class="btn ghost" data-go="rated">More puzzles</button></div>`;
  }
  const p = P[c.ids[c.i]];
  ensurePuzzle("daily-" + today + "-" + c.i, p, { rated: true, onEnd: r => {
    c.res[c.i] = r.solved ? (r.clean ? "g" : "y") : "r";
    addXP(r.solved ? (r.clean ? (p.k === "m1" ? 10 : 20) : 5) : 0); save(); render();
  } });
  if (c.res[c.i] && !CG.over) { CG.over = true; CG.msg = "Already played."; }
  return top + chessPanel(`<button class="btn" data-act="chess-next">${c.i < 2 ? "Next puzzle" : "Finish"}</button>`);
}

function pickRated() {
  const R = S.chess.r, pool = P.filter(p => !S.chess.rated.includes(p.id));
  const src = pool.length ? pool : P;
  const near = src.slice().sort((a, b) => Math.abs(a.r - R) - Math.abs(b.r - R)).slice(0, 12);
  return near[Math.floor(Math.random() * near.length)].id;
}
function vRated() {
  if (S.ratedCur == null || !P[S.ratedCur]) { S.ratedCur = pickRated(); save(); }
  const p = P[S.ratedCur];
  ensurePuzzle("rated-" + p.id, p, { rated: true, onEnd: r => { addXP(r.solved && r.clean ? 8 : 0); } });
  return head("Rated puzzles", `Rating ${S.chess.r}`, `<p class="muted small">Puzzles are picked near your rating. First try counts.</p>`) +
    chessPanel(`<button class="btn" data-act="rated-next">Next puzzle</button>`);
}

let RU = null;
function nextRush() {
  const target = 650 + RU.score * 45;
  const pool = P.filter(p => !RU.used.includes(p.id)).sort((a, b) => Math.abs(a.r - target) - Math.abs(b.r - target)).slice(0, 8);
  const p = pool[Math.floor(Math.random() * pool.length)];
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
    <p>Solve as many mate puzzles as you can in <b>3 minutes</b>. They get harder as you go. Three misses and you're out. One try per puzzle.</p>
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
  const top = head(`Flag the fallacy · ${Math.min(F.i + 1, 5)} of 5`, F.done ? "Final whistle" : "Make the call", pips(res, 5, F.done ? -1 : F.i));
  if (F.done) {
    const rev = F.q.map((q, i) => { const it = FA.BANK[q.id], p = F.picks[i] || {}; return `<div class="li" style="align-items:flex-start"><span class="tx"><b>${esc(fName(it.a))}</b><span>${esc(it.t)}</span></span><span class="${p.res === "g" ? "ok" : "muted"}">${p.res === "g" ? "✓" : p.res === "y" ? "½" : "✗"}</span></div>`; }).join("");
    return top + `<section class="card"><p class="big">${score}/5</p><p>calls correct. Fallacies you just met will come back in your memory review in a day, then 3 days, a week, and beyond.</p></section>
      <div class="row"><button class="btn" data-go="today">Back to today</button><button class="btn ghost" data-go="endless">Endless mode</button></div>
      <h2>Review the calls</h2><div class="list">${rev}</div>`;
  }
  const q = F.q[F.i], item = FA.BANK[q.id], p = F.picks[F.i] || { tries: [], res: null };
  let extra = "";
  if (p.res) {
    const label = F.i === 4 ? "See results" : "Next statement";
    extra = p.res === "g" ? fVerdict(item, "", "Good call", "+10 XP", label, "f-next") : p.res === "y" ? fVerdict(item, "y", "Second flag", "+5 XP", label, "f-next") : fVerdict(item, "r", "Missed call", "+0", label, "f-next");
  } else if (p.tries.length === 1) extra = `<p class="nudge">Not that one. One more flag for half points.</p>`;
  return top + (p.res ? extra : "") + fallacyQ(item, q.options, p.tries, !!p.res, "fpick") + (p.res ? "" : extra);
}
function pickFallacy(choice) {
  const F = D().fallacy; if (F.done) return;
  const item = FA.BANK[F.q[F.i].id];
  const p = F.picks[F.i] || (F.picks[F.i] = { tries: [], res: null });
  if (p.res || p.tries.includes(choice)) return;
  p.tries.push(choice);
  if (choice === item.a) p.res = p.tries.length === 1 ? "g" : "y"; else if (p.tries.length >= 2) p.res = "r";
  if (p.res) {
    const m = S.fm[item.a] || (S.fm[item.a] = { s: 0, c: 0 }); m.s++; if (p.res === "g") m.c++;
    if (item.a !== "none") srsAdd("fa:" + item.a, p.res !== "g");
    addXP(p.res === "g" ? 10 : p.res === "y" ? 5 : 0);
  }
  save(); render(); if (p.res) window.scrollTo({ top: 0 });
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
  return head(`${FA.ORDER.length} fallacies`, "The rulebook", `<p class="muted">Each with the question a good referee asks. Your accuracy shows on the right.</p>`) +
    `<div class="list">${FA.ORDER.map(id => { const f = FA.F[id], m = S.fm[id]; return `<div class="card"><h3>${esc(f.name)}${m ? ` <span class="tag">${Math.round(m.c / m.s * 100)}%</span>` : ""}</h3>${f.latin ? `<p class="small muted">${esc(f.latin)}</p>` : ""}<p style="margin-top:6px">${esc(f.def)}</p><p class="small muted" style="margin-top:6px"><b>Ask:</b> ${esc(f.ask)}</p></div>`; }).join("")}</div>`;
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

/* both sides */
let SR = null;
function sidesHtml(ss, daily) {
  const T = SD[ss.i], o = ss.flip ? [1, 0] : [0, 1], A = T.sides[o[0]], B = T.sides[o[1]];
  const top = head(`${daily ? "Today's debate" : "Debate"} · ${ss.i + 1} of ${SD.length}`, esc(T.q));
  const leanRow = (k) => { const labels = [`Strongly: ${A.name}`, `Lean: ${A.name}`, "Unsure", `Lean: ${B.name}`, `Strongly: ${B.name}`]; return `<div class="lean">${labels.map((l, d) => { const v = (d - 2) * (ss.flip ? -1 : 1); return `<button data-lean="${k}:${v}" aria-pressed="${ss[k] === v}">${esc(l)}</button>`; }).join("")}</div>`; };
  if (ss.stage === 0) return top + `<p>Before you read anything: where do you lean right now? Be honest. Nobody sees this but you.</p>${leanRow("lean0")}`;
  if (ss.stage === 1) return top + `<section class="card"><h3 style="margin-bottom:8px">Facts both sides can work from</h3><ul class="facts">${T.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></section>
    <section class="sidecard a"><h3>The best case: ${esc(A.name)}</h3><ul>${A.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul></section>
    <section class="sidecard b"><h3>The best case: ${esc(B.name)}</h3><ul>${B.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul></section>
    <section class="crux"><b>The real crux</b>${esc(T.crux)}</section>
    <button class="btn wide" data-act="sd-next">Test yourself</button>`;
  if (ss.stage === 2) {
    const all = T.check.every((_, i) => ss.chk[i] != null);
    return top + `<p>Which side would make each argument? This is how you prove you can see the issue from both sides.</p>
      ${T.check.map((c, i) => { const a = ss.chk[i]; return `<div class="chk"><p>${esc(c.s)}</p><div class="row">${o.map(si => `<button data-chk="${i}:${si}" class="${a != null && si === c.side ? "right" : a === si ? "wrong" : ""}" ${a != null ? "disabled" : ""}>${esc(T.sides[si].name)}</button>`).join("")}</div></div>`; }).join("")}
      ${all ? `<button class="btn wide" data-act="sd-next">Continue</button>` : ""}`;
  }
  if (ss.stage === 3) return top + `<p>Now that you've read both cases: where do you lean?</p>${leanRow("lean1")}
    <label for="note"><b>The strongest point from the side you lean against</b> <span class="muted small">(optional, saved for you)</span></label>
    <textarea id="note" placeholder="Write it in your own words">${esc(ss.note || "")}</textarea>
    <button class="btn wide" data-act="sd-finish" ${ss.lean1 == null ? "disabled" : ""}>Finish</button>`;
  const moved = ss.lean1 !== ss.lean0;
  return top + `<section class="card"><p class="big">${ss.chk.filter((a, i) => a === T.check[i].side).length}/${T.check.length}</p><p>arguments placed correctly.</p>
    <p style="margin-top:8px">${moved ? "Your view moved after reading both sides. That's what thinking looks like." : "Your view held steady. That's fine too, as long as you can state the other side's best point."}</p></section>
    <section class="crux"><b>Remember the crux</b>${esc(T.crux)}</section>
    <button class="btn wide" data-go="${daily ? "today" : "archive"}">${daily ? "Back to today" : "Back to debates"}</button>`;
}
const vSides = () => sidesHtml(D().sides, true);
const vDebate = () => SR ? sidesHtml(SR, false) : vArchive();
function sdAct(daily, kind, a, b) {
  const ss = daily ? D().sides : SR, T = SD[ss.i];
  if (kind === "lean") { ss[a] = +b; if (a === "lean0") { ss.stage = 1; window.scrollTo({ top: 0 }); } }
  else if (kind === "chk") { const i = +a; if (ss.chk[i] != null) return; ss.chk[i] = +b; addXP(+b === T.check[i].side ? 5 : 0); }
  else if (kind === "next") { ss.stage++; window.scrollTo({ top: 0 }); }
  else if (kind === "finish") {
    const n = $("#note"); ss.note = n ? n.value.trim() : "";
    if (ss.note) S.notes.push({ d: today, i: ss.i, t: ss.note });
    if (ss.lean1 !== ss.lean0) S.shifts++;
    T.check.forEach((c, i) => srsAdd(`sd:${ss.i}:${i}`, ss.chk[i] !== c.side));
    if (!S.sidesDone.includes(ss.i)) S.sidesDone.push(ss.i);
    ss.stage = 4; addXP(15);
    if (daily && !ss.done) { ss.done = true; save(); checkGoal(); }
    window.scrollTo({ top: 0 });
  }
  save(); render();
}
function vArchive() {
  return head(`${S.sidesDone.length} of ${SD.length} read`, "Debates", `<p class="muted">Every contested question, from both sides.</p>`) +
    `<div class="list">${SD.map((T, i) => `<button class="li" data-debate="${i}"><span class="tx"><b>${esc(T.q)}</b></span>${S.sidesDone.includes(i) ? `<span class="ok">${CHECK}</span>` : ""}</button>`).join("")}</div>` +
    (S.notes.length ? `<h2>Your notes</h2><div class="list">${S.notes.slice().reverse().map(n => `<div class="card"><p class="small muted">${esc(n.d)} · ${esc(SD[n.i] ? SD[n.i].q : "")}</p><p>${esc(n.t)}</p></div>`).join("")}</div>` : "");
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
    return top + `<p><span class="tag">Fallacies</span></p>${stage}${c.def ? `<h2>Which fallacy is this?</h2><blockquote class="quote" style="margin:0">${esc(f.def)}</blockquote>` : `<h2>Name the fallacy</h2><blockquote class="quote" style="margin:0">${esc(it.t)}</blockquote>`}
      <div class="opts ${a != null ? "locked" : ""}">${c.opts.map(id => `<button class="opt ${a != null && id === c.f ? "right" : ""} ${a != null && pk === id && id !== c.f ? "wrong" : ""}" data-rv="${id}" ${a != null ? "disabled" : ""}><b>${esc(FA.F[id].name)}</b></button>`).join("")}</div>
      ${a != null ? `<p class="why"><b>${esc(f.name)}:</b> ${esc(f.def)} <br><b>Ask:</b> ${esc(f.ask)}</p>${next}` : ""}`;
  }
  if (c.t === "sd") {
    const T = SD[c.i], ch = T.check[c.c], o = c.flip ? [1, 0] : [0, 1];
    return top + `<p><span class="tag">Both sides · ${esc(T.q)}</span></p>${stage}<h2>Which side would argue this?</h2><blockquote class="quote" style="margin:0">${esc(ch.s)}</blockquote>
      <div class="chk"><div class="row">${o.map(si => `<button data-rv="${si}" class="${a != null && si === ch.side ? "right" : a != null && pk === si ? "wrong" : ""}" ${a != null ? "disabled" : ""}>${esc(T.sides[si].name)}</button>`).join("")}</div></div>
      ${a != null ? `<p class="why"><b>The crux:</b> ${esc(T.crux)}</p>${next}` : ""}`;
  }
  const p = P[c.p];
  ensurePuzzle("rev-" + today + "-" + R.i, p, { strict: true, onEnd: r => { if (R.res[R.i] != null) return; R.res[R.i] = r.solved; srsGrade(c.id, r.solved); addXP(r.solved ? 5 : 0); save(); render(); } });
  if (a != null && !CG.over) { CG.over = true; CG.msg = "Already reviewed."; }
  return top + `<p><span class="tag">Chess · a puzzle you missed before</span></p>${stage}` + chessPanel(next);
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
    <section class="sec"><h2>Daily goal</h2><p class="small muted">How many of the 4 sessions count as a full day. Memory review is always included when ideas are due.</p>
      <div class="seg">${[1, 2, 3, 4].map(n => `<button data-goal="${n}" aria-pressed="${S.goal === n}">${n}</button>`).join("")}</div></section>
    <section class="sec"><h2>Make it a habit</h2>
      <div class="card small" style="display:flex;flex-direction:column;gap:8px">
        <p><b>Install:</b> open this page in Safari, tap Share, then Add to Home Screen. It opens full-screen like an app and works offline.</p>
        <p><b>Daily reminder:</b> in the Shortcuts app, go to Automation, create a Time of Day automation (for example 8:00 PM), and add the action Open App or Open URL for Orbit.</p>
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
  const t = e.target.closest("[data-go],[data-act],[data-sq],[data-promo],[data-fpick],[data-epick],[data-co],[data-lean],[data-chk],[data-rv],[data-goal],[data-lesson],[data-debate],[data-vdel]");
  if (!t) return;
  const ds = t.dataset;
  if (ds.go) { e.preventDefault(); $("#modal").innerHTML = ""; go(ds.go); return; }
  if (ds.sq) return tapSquare(ds.sq);
  if (ds.promo) return tryMove(ds.promo);
  if (ds.fpick) return pickFallacy(ds.fpick);
  if (ds.epick) return pickEndless(ds.epick);
  if (ds.co != null) return coAct(view === "cosmos", "pick", +ds.co);
  if (ds.lean) { const [k, v] = ds.lean.split(":"); return sdAct(view === "sides", "lean", k, v); }
  if (ds.chk) { const [i, s] = ds.chk.split(":"); return sdAct(view === "sides", "chk", i, s); }
  if (ds.rv != null) return rvPick(ds.rv);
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
  if (a === "f-next") { const F = d.fallacy; const p = F.picks[F.i]; if (!p || !p.res) return; if (F.i >= 4) { F.done = true; save(); checkGoal(); } else F.i++; save(); render(); window.scrollTo({ top: 0 }); return; }
  if (a === "e-start") { E = { over: false, lives: 3, score: 0, combo: 0, bestCombo: 0, correct: 0, answered: 0, last: 0, queue: shuffle(FA.BANK.map(b => b.id)), pos: 0 }; eRound(); render(); return; }
  if (a === "e-next") { if (!E || !E.picked) return; if (E.lives <= 0) { E.over = true; if (E.score > S.endlessBest) S.endlessBest = E.score; addXP(Math.round(E.correct * 3), true); save(); } else eRound(); render(); window.scrollTo({ top: 0 }); return; }
  if (a === "co-next") return coAct(view === "cosmos", "next");
  if (a === "sd-next") return sdAct(view === "sides", "next");
  if (a === "sd-finish") return sdAct(view === "sides", "finish");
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

reconcile(); ensureDay(); checkBadges(); render();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
