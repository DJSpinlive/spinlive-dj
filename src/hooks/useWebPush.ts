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
export default function useWebPush(enabled: boolean) {
  const dispatch = useAppDispatch();
  const [permission, setPermission] = useState<Permission>("unsupported");
  const [busy, setBusy] = useState(false);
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
    isPushSupported().then((ok) => {
      if (cancelled || !ok) return;
      setPermission(Notification.permission);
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
    };
  }, [enabled, registerToken, dispatch]);

  /** From a click: prompts for permission, then registers. */
  const enable = useCallback(async () => {
    setBusy(true);
    try {
      await registerToken();
    } catch {
      // Registration failed — the prompt stays so they can retry.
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

  return { permission, busy, enable, unregisterDevice };
}
