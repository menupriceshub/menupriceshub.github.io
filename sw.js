// ===== 1) Notification click (Firebase se PEHLE register hona zaroori hai) =====
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.stopImmediatePropagation();

  const d = event.notification.data || {};
  const fcm = d.FCM_MSG || {};
  const link =
    d.link ||
    (fcm.data && fcm.data.link) ||
    (fcm.fcmOptions && fcm.fcmOptions.link) ||
    (d.fcmOptions && d.fcmOptions.link) ||
    "/";

  let target;
  try { target = new URL(link, self.location.origin).href; }
  catch (e) { target = self.location.origin + "/"; }

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url === target && "focus" in c) return c.focus();
      }
      for (const c of list) {
        if (c.url.indexOf(self.location.origin) === 0 && "navigate" in c) {
          return c.navigate(target).then((w) => w && w.focus && w.focus());
        }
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
