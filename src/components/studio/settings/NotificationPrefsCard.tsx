"use client";

import { BellRing, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import {
  CardTitle,
  GlassButton,
  Micro,
  SectionCard,
  Toggle,
} from "@/components/studio/ui";
import useWebPush from "@/hooks/useWebPush";
import {
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from "@/store/api";
import {
  NotificationCategory,
  NotificationPreferences,
} from "@/types/notifications.types";

type Channel = "push" | "email";

const GROUPS: {
  title: string;
  detail: string;
  categories: NotificationCategory[];
}[] = [
  {
    title: "Bookings & payments",
    detail:
      "Requests, reminders, tips, payouts. Always shown in your in-app feed.",
    categories: ["transactional"],
  },
  {
    title: "Live & social",
    detail: "Song requests, chat mentions, moderation, new followers",
    categories: ["live", "social"],
  },
  {
    title: "Account",
    detail: "Stream status, recordings, payout account changes",
    categories: ["account"],
  },
];

/** Missing switch = on. */
const on = (v: boolean | undefined) => v !== false;

/**
 * Global push/email switches silence account/live/social but NOT
 * transactional, so effective state differs by category.
 */
function isEnabled(
  prefs: NotificationPreferences,
  cat: NotificationCategory,
  ch: Channel
): boolean {
  const catOn = on(prefs.category_channels?.[cat]?.[ch]);
  return cat === "transactional" ? catOn : catOn && on(prefs[ch]);
}

function withGroup(
  prefs: NotificationPreferences,
  cats: NotificationCategory[],
  ch: Channel,
  value: boolean
): NotificationPreferences {
  const channels = { ...prefs.category_channels };
  cats.forEach((cat) => {
    channels[cat] = { ...prefs.category_channels?.[cat], [ch]: value };
  });
  const next: NotificationPreferences = {
    ...prefs,
    category_channels: channels,
  };
  // Turning a non-transactional group on must also lift a global off-switch.
  if (value && cats.some((c) => c !== "transactional") && !on(prefs[ch])) {
    next[ch] = true;
  }
  return next;
}

const PUSH_STATUS: Record<
  NotificationPermission | "unsupported",
  { label: string; detail: string }
> = {
  granted: {
    label: "On",
    detail:
      "This browser shows desktop alerts, even when the tab is in the background.",
  },
  default: {
    label: "Off",
    detail: "Get booking requests, reminders and tips as desktop alerts.",
  },
  denied: {
    label: "Blocked",
    detail:
      "Notifications are blocked for this site. Allow them in your browser's site settings (icon left of the address bar), then reload.",
  },
  unsupported: {
    label: "Not supported",
    detail:
      "This browser can't receive push notifications. On iPhone/iPad, add SpinLive to your Home Screen first.",
  },
};

/** Registers *this* browser for push — separate from the per-account switches. */
function BrowserPushRow() {
  const push = useWebPush(true);
  const status = PUSH_STATUS[push.permission];
  return (
    <div className="mb-2 flex items-center gap-3.5 rounded-xl border border-studio-line bg-white/[0.03] p-3.5">
      <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-studio-violet/15 text-studio-violetB">
        <BellRing size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-bold">
          Push on this browser{" "}
          <span
            className={
              push.permission === "granted"
                ? "text-studio-good"
                : "text-studio-ink3"
            }
          >
            · {status.label}
          </span>
        </div>
        <div className="text-xs text-studio-ink2">{status.detail}</div>
        {push.error ? (
          <div className="mt-1 text-xs font-semibold text-[#FDA4AF]">
            {push.error}
          </div>
        ) : null}
      </div>
      {push.permission === "default" ? (
        <GlassButton
          variant="primary"
          disabled={push.busy}
          onClick={push.enable}
        >
          {push.busy ? <Loader2 size={14} className="animate-spin" /> : null}
          Enable
        </GlassButton>
      ) : null}
    </div>
  );
}

export default function NotificationPrefsCard() {
  const { data, isLoading, isError, refetch } =
    useGetNotificationPreferencesQuery();
  const [save, { isLoading: saving }] =
    useUpdateNotificationPreferencesMutation();
  // Optimistic copy so toggles respond instantly; PUT sends the full object.
  const [draft, setDraft] = useState<NotificationPreferences | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  useEffect(() => {
    if (data) setDraft(data);
  }, [data]);

  const toggle = async (
    cats: NotificationCategory[],
    ch: Channel,
    value: boolean
  ) => {
    if (!draft) return;
    const prev = draft;
    const next = withGroup(draft, cats, ch, value);
    setDraft(next);
    setNotice(null);
    try {
      await save(next).unwrap();
      setNotice({ ok: true, text: "Saved" });
    } catch {
      setDraft(prev);
      setNotice({ ok: false, text: "Couldn't save — try again." });
    }
  };

  return (
    <SectionCard>
      <CardTitle>Notifications</CardTitle>
      <BrowserPushRow />
      {isLoading ? (
        <div className="flex items-center gap-2 py-6 text-xs text-studio-ink2">
          <Loader2 size={14} className="animate-spin" /> Loading preferences…
        </div>
      ) : isError || !draft ? (
        <div className="flex items-center gap-3 py-6 text-xs text-studio-ink2">
          Couldn&apos;t load your notification preferences.
          <GlassButton onClick={() => refetch()}>Retry</GlassButton>
        </div>
      ) : (
        <>
          <div className="flex justify-end gap-6 pb-1 pr-1">
            <Micro className="w-[38px] text-center">Push</Micro>
            <Micro className="w-[38px] text-center">Email</Micro>
          </div>
          {GROUPS.map((g) => (
            <div
              key={g.title}
              className="flex items-center gap-3.5 border-b border-studio-line py-3"
            >
              <div className="flex-1">
                <div className="text-[13px] font-bold">{g.title}</div>
                <div className="text-xs text-studio-ink2">{g.detail}</div>
              </div>
              <div className="flex gap-6 pr-1">
                {(["push", "email"] as const).map((ch) => (
                  <Toggle
                    key={ch}
                    checked={g.categories.every((c) => isEnabled(draft, c, ch))}
                    onChange={(v) => toggle(g.categories, ch, v)}
                    label={`${g.title} ${ch}`}
                  />
                ))}
              </div>
            </div>
          ))}
          <div className="mt-3 flex items-center gap-2 text-xs text-studio-ink2">
            <ShieldCheck size={14} className="text-studio-good" />
            Security alerts and payment disputes are always sent.
          </div>
          {saving ? (
            <Micro className="mt-3">Saving…</Micro>
          ) : notice ? (
            <Micro
              className={
                notice.ok ? "mt-3 text-studio-good" : "mt-3 text-[#FDA4AF]"
              }
            >
              {notice.text}
            </Micro>
          ) : null}
        </>
      )}
    </SectionCard>
  );
}
