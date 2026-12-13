/* eslint-disable */
/**
 * FCM background push for the SpinLive studio. Config is public (same as
 * src/lib/push/webPush.ts — keep in sync). Keep the SDK version in step with
 * the `firebase` package.
 */
importScripts("https://www.gstatic.com/firebasejs/13.5.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/13.5.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDhLm7XgM4j3nnp6bhUze3dyiI6jvQtzc4",
  authDomain: "spinlive-64783.firebaseapp.com",
  projectId: "spinlive-64783",
  messagingSenderId: "535072553822",
  appId: "1:535072553822:web:639183b7f935d26b80edcf",
});

const messaging = firebase.messaging();

// Pushes with a `notification` block are shown by the SDK automatically;
// data-only pushes are shown here.
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return;
  const data = payload.data || {};
  self.registration.showNotification(data.title || "SpinLive", {
    body: data.body || "",
    icon: "/images/logo2.png",
    data,
  });
});

/** Same fallback order as the frontend guide: push data has no feed id/type. */
function routeFor(data) {
  if (data.type === "stream.started" || data.stream_id) return "/studio/go-live";
  if (data.booking_id) return "/studio/bookings?booking=" + encodeURIComponent(data.booking_id);
  if (data.payout_id) return "/studio/earnings";
  if (data.transaction_id) return "/studio/earnings/transactions";
  return "/studio";
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = event.notification.data || {};
  // SDK-displayed notifications nest the original message under FCM_MSG.
  const data = (raw.FCM_MSG && raw.FCM_MSG.data) || raw;
  const url = new URL(routeFor(data), self.location.origin).href;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const tab = list.find((c) => new URL(c.url).origin === self.location.origin);
      if (tab) {
        tab.focus();
        return tab.navigate ? tab.navigate(url) : undefined;
      }
      return clients.openWindow(url);
    })
  );
});
