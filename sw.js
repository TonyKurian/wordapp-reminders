// WordAPP service worker: keeps the app working offline and shows the daily word notification.
const CACHE = "wordapp-v1";
const SHELL = ["./", "index.html", "words.json", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.headers.has("range")) return; // let the browser stream voice clips
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !e.request.url.includes("/voice/")) { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch (_) { d = { title: "WordAPP", body: e.data ? e.data.text() : "Your word for today is ready." }; }
  e.waitUntil(self.registration.showNotification(d.title || "WordAPP", { body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: "wordapp-daily", data: { url: d.url || "./#today" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || "./#today", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
