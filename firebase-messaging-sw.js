importScripts("https://www.gstatic.com/firebasejs/12.14.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.14.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCod1_H1HEGw2wUg3lzkC1OCKNfzQ17eho",
  authDomain: "menupriceshub-964c0.firebaseapp.com",
  projectId: "menupriceshub-964c0",
  storageBucket: "menupriceshub-964c0.firebasestorage.app",
  messagingSenderId: "846490180206",
  appId: "1:846490180206:web:dfac3b25ad118c0810e47f"
});

const messaging = firebase.messaging();

// Background notification
// Agar message me "notification" (title/body) hai, to Chrome/Firebase use khud dikha deta hai.
// Dobara showNotification karne se notification 2 baar aati hai, isliye sirf data-only message par dikhao.
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return;

  const data = payload.data || {};
  self.registration.showNotification(data.title || "New Notification", {
    body: data.body || "",
    icon: "/menupriceshub-192x192.png",
    badge: "/menupriceshub-192x192.png",
    image: data.image,
    data: data
  });
});

// Click ka kaam sw.js me hai (wo Firebase se pehle chalta hai).
