// ===== 0) Push: notification hum khud dikhate hain (icon, image, link sab hamare control me) =====
// Firebase ka apna dikhana rok dete hain, taaki notification 2 baar na aaye.
// Same title+body+link wali notification "tag" ki wajah se ek hi baar dikhti hai.
function pushToNotification(payload) {
  const n = payload.notification || {};
  const d = payload.data || {};
  const opts = payload.fcmOptions || payload.fcm_options || {};
  const title = n.title || d.title;
  if (!title) return null;
  const body = n.body || d.body || "";
  const link = d.link || opts.link || n.click_action || "/";
  let h = 0;
  const key = title + "|" + body + "|" + link;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  const o = {
    body: body,
    icon: n.icon || d.icon || "/menupriceshub-192x192.png",
    badge: "/favicon-96x96.png",
    tag: "mph-" + h,
    data: { link: link }
  };
  const img = n.image || d.image;
  if (img) o.image = img;
  return { title: title, options: o };
}

self.addEventListener("push", (event) => {
  let payload;
  try { payload = event.data && event.data.json(); } catch (e) { return; }
  if (!payload) return;
  const res = pushToNotification(payload);
  if (!res) return;
  event.stopImmediatePropagation();
  event.waitUntil(self.registration.showNotification(res.title, res.options));
});

// ===== 1) Notification click (Firebase se PEHLE register hona zaroori hai) =====
// Notification ke andar kahin bhi "link" / "url" / "click_action" ho, use dhundh leta hai.
function findLink(obj, depth) {
  if (!obj || typeof obj !== "object" || depth > 5) return null;
  const keys = ["link", "url", "click_action", "clickAction", "target_url"];
  for (const k of keys) {
    if (typeof obj[k] === "string" && obj[k]) return obj[k];
  }
  for (const k in obj) {
    let v = obj[k];
    if (typeof v === "string" && (k === "FCM_MSG" || k === "data")) {
      try { v = JSON.parse(v); } catch (e) { continue; }
    }
    const r = findLink(v, depth + 1);
    if (r) return r;
  }
  return null;
}

function resolveTarget(n) {
  const base = self.location.origin;
  const found = findLink(n.data, 0);
  if (!found) return base + "/?notif=nolink"; // diagnostic: link mila hi nahi
  try {
    const u = new URL(found, base);
    if (u.origin === base) return u.href;      // sirf apni site ke link
  } catch (e) {}
  return base + "/?notif=badlink";
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.stopImmediatePropagation();
  const target = resolveTarget(event.notification);

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url === target && "focus" in c) return c.focus();
      }
      const own = list.find((c) => c.url.indexOf(self.location.origin) === 0 && "navigate" in c);
      if (own) {
        return own.navigate(target)
          .then((w) => (w && w.focus ? w.focus() : null))
          .catch(() => clients.openWindow(target)); // navigate fail ho to nayi window
      }
      return clients.openWindow(target);
    })
  );
});

// ===== 2) Firebase messaging =====
importScripts("/firebase-messaging-sw.js");

// ===== 3) Offline experience =====
const CACHE_NAME = "menupriceshub-v4";
const FILES_TO_CACHE = ["/", "/manifest.json", "/offline.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Sirf apni site. Google, Firebase, ads, fonts browser khud sambhale.
  if (url.origin !== self.location.origin) return;
  // Taaza data chahiye wali cheezein (json, ?query wale) hamesha seedha network se.
  if (url.search || url.pathname.endsWith(".json")) return;
  // Service worker files khud cache na hon.
  if (url.pathname === "/sw.js" || url.pathname === "/firebase-messaging-sw.js") return;

  // Pages: pehle network (taaza), fail ho to cache, phir offline page
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((r) => r || caches.match("/offline.html"))
        )
    );
    return;
  }

  // CSS, JS, images: cache se turant, peeche se update
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached || Response.error());
      return cached || network;
    })
  );
});
