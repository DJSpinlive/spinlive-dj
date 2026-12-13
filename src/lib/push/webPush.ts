/**
 * Browser push via Firebase Cloud Messaging. The backend sends anything that
 * isn't an Expo token to FCM, so web registers its FCM token as
 * `platform: "web"` with POST /notifications/devices.
 */
import { FirebaseApp, getApps, initializeApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  MessagePayload,
  onMessage,
} from "firebase/messaging";

/**
 * Firebase web config + VAPID public key. Public by design (shipped to every
 * browser) — not secrets. Must match the project the backend sends FCM with.
 * Keep in sync with public/firebase-messaging-sw.js.
 */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDhLm7XgM4j3nnp6bhUze3dyiI6jvQtzc4",
  authDomain: "spinlive-64783.firebaseapp.com",
  projectId: "spinlive-64783",
  messagingSenderId: "535072553822",
  appId: "1:535072553822:web:639183b7f935d26b80edcf",
};
const VAPID_KEY =
  "BCMvJxJZ1yqj1JN2f6o1TQHuZYMGVZrzRHxJZn3fm8B2vCSEJyg_mAAQ3rXen3RPQ-IR0q1iOhZCggz2LJM8AB4";

/** Last token registered with the backend — needed to unregister on logout. */
const TOKEN_KEY = "spinlive_web_push_token";

export async function isPushSupported(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!("Notification" in window) || !("serviceWorker" in navigator)) {
    return false;
  }
  return isSupported().catch(() => false);
}

function app(): FirebaseApp {
  return getApps()[0] ?? initializeApp(FIREBASE_CONFIG);
}

async function registerWorker(): Promise<ServiceWorkerRegistration> {
  return navigator.serviceWorker.register("/firebase-messaging-sw.js", {
    scope: "/firebase-cloud-messaging-push-scope",
  });
}

/**
 * FCM token for this browser. Only call when permission is already granted,
 * or from a click handler (it prompts otherwise). Null if denied/unsupported.
 */
export async function getWebPushToken(): Promise<string | null> {
  if (!(await isPushSupported())) return null;
  const permission =
    Notification.permission === "default"
      ? await Notification.requestPermission()
      : Notification.permission;
  if (permission !== "granted") return null;
  const token = await getToken(getMessaging(app()), {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: await registerWorker(),
  });
  return token || null;
}

/** Fires for pushes that arrive while a studio tab is focused. */
export function onForegroundPush(
  cb: (_payload: MessagePayload) => void
): () => void {
  return onMessage(getMessaging(app()), cb);
}

export function getStoredPushToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredPushToken(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage unavailable — logout just can't unregister this browser.
  }
}
