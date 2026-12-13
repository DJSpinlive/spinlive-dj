"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getStoredPushToken,
  getWebPushToken,
  isPushSupported,
  onForegroundPush,
  setStoredPushToken,
} from "@/lib/push/webPush";
import {
  baseSlice,
  useRegisterPushDeviceMutation,
  useUnregisterPushDeviceMutation,
} from "@/store/api";
import { useAppDispatch } from "@/store/hooks";

type Permission = NotificationPermission | "unsupported";

/**
 * Registers this browser for FCM push once permission is granted
 * (re-registered every load — it's an upsert), refreshes the feed when a
 * push lands in a focused tab, and unregisters on logout.
 */
export default function useWebPush(
  enabled: boolean,
  /**
   * Re-register on load + listen for foreground pushes. Only the studio
   * shell sets this; other callers just read state / call enable().
   */
  background = false
) {
  const dispatch = useAppDispatch();
  const [permission, setPermission] = useState<Permission>("unsupported");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [register] = useRegisterPushDeviceMutation();
  const [unregister] = useUnregisterPushDeviceMutation();

  const registerToken = useCallback(async () => {
    const token = await getWebPushToken();
    setPermission(Notification.permission);
    if (!token) return;
    await register({ token, platform: "web" }).unwrap();
    setStoredPushToken(token);
  }, [register]);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    let unsubscribe: () => void = () => undefined;
    let status: PermissionStatus | null = null;
    const sync = () => setPermission(Notification.permission);
    isPushSupported().then((ok) => {
      if (cancelled || !ok) return;
      sync();
      // Keep every caller in step when permission changes (e.g. enabled
      // from Settings while the drawer prompt is mounted).
      navigator.permissions
        ?.query({ name: "notifications" })
        .then((s) => {
          if (cancelled) return;
          status = s;
          s.addEventListener("change", sync);
        })
        .catch(() => undefined);
      if (!background) return;
      // Never prompt on load — only refresh an already-granted registration.
      if (Notification.permission === "granted") {
        registerToken().catch(() => undefined);
      }
      unsubscribe = onForegroundPush(() => {
        dispatch(baseSlice.util.invalidateTags(["Notifications"]));
      });
    });
    return () => {
      cancelled = true;
      unsubscribe();
      status?.removeEventListener("change", sync);
    };
  }, [enabled, background, registerToken, dispatch]);

  /** From a click: prompts for permission, then registers. */
  const enable = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      await registerToken();
    } catch {
      setError("Couldn't turn on push for this browser — try again.");
    } finally {
      setBusy(false);
    }
  }, [registerToken]);

  /** Must run while the access token is still valid. */
  const unregisterDevice = useCallback(async () => {
    const token = getStoredPushToken();
    if (!token) return;
    try {
      await unregister(token).unwrap();
    } catch {
      // Best effort — dead tokens are also pruned server-side.
    }
    setStoredPushToken(null);
  }, [unregister]);

  return { permission, busy, error, enable, unregisterDevice };
}
