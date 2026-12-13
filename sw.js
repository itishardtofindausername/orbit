/* Offline support and daily reminders. Bump VERSION after changing files. */
const VERSION = "orbit-4";
const STATE = "orbit-state";
const FILES = ["./", "index.html", "app.js", "puzzles.js", "content/fallacies.js", "content/cosmos.js", "content/sides.js", "manifest.webmanifest", "icon-180.png", "icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== STATE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const mine = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!mine && !font) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: mine });
    const net = fetch(e.request).then(r => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});

/* daily reminder: the message depends on the streak the app last saved */
const pad = n => String(n).padStart(2, "0");
const dayKey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let st = {};
    try { const r = await (await caches.open(STATE)).match("state.json"); if (r) st = await r.json(); } catch (err) {}
    const now = new Date(), today = dayKey(now), y = new Date(now); y.setDate(y.getDate() - 1);
    let body;
    if (st.last === today) body = st.cur > 1 ? `Streak safe: ${st.cur} days. See you tomorrow.` : "Today's session is done. See you tomorrow.";
    else if (st.last === dayKey(y) && st.cur > 0) body = `Your ${st.cur}-day streak ends at midnight. About 10 minutes today.`;
    else body = "Your daily session is ready: puzzles, a fallacy, a lesson and a debate. About 10 minutes.";
    await self.registration.showNotification("Orbit", { body, icon: "icon-192.png", badge: "icon-192.png", tag: "orbit-daily", data: { url: self.registration.scope + "#today" } });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ("focus" in w) return w.focus();
    return self.clients.openWindow(url);
  }));
});
