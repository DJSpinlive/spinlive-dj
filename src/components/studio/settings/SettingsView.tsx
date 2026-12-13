"use client";

import { Loader2 } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";

import {
  CardTitle,
  GlassButton,
  Micro,
  Pill,
  SectionCard,
  Toggle,
} from "@/components/studio/ui";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  AudioMode,
  DEFAULT_AUDIO_PREFS,
  SETTINGS_STORAGE_KEY,
} from "@/lib/studio/audioSettings";
import { cn } from "@/lib/utils";
import {
  useChangePasswordMutation,
  useGetConnectStatusQuery,
  useGetUserQuery,
  useSetProfileVisibilityMutation,
  useStartConnectOnboardingMutation,
  useUpdateUserMutation,
} from "@/store/api";
import { getErrorMessage } from "@/utilities/helpers";

const SECTIONS = [
  "Account",
  "Password",
  "Notifications",
  "Streaming",
  "Audio",
  "Bank Account",
  "Privacy",
] as const;

type Section = (typeof SECTIONS)[number];

/** `?section=bank` etc. deep-links into a settings tab. */
const SECTION_PARAM: Record<string, Section> = {
  account: "Account",
  password: "Password",
  notifications: "Notifications",
  streaming: "Streaming",
  audio: "Audio",
  bank: "Bank Account",
  privacy: "Privacy",
};

/** Stripe Connect payout countries offered at onboarding, with currency. */
const PAYOUT_COUNTRIES = [
  { code: "US", name: "United States", currency: "USD" },
  { code: "GB", name: "United Kingdom", currency: "GBP" },
  { code: "CA", name: "Canada", currency: "CAD" },
  { code: "AU", name: "Australia", currency: "AUD" },
  { code: "IE", name: "Ireland", currency: "EUR" },
  { code: "DE", name: "Germany", currency: "EUR" },
  { code: "FR", name: "France", currency: "EUR" },
  { code: "NL", name: "Netherlands", currency: "EUR" },
  { code: "ES", name: "Spain", currency: "EUR" },
  { code: "IT", name: "Italy", currency: "EUR" },
] as const;

/** Device-level studio preferences (encoder, audio, alerts). */
const DEFAULT_PREFS = {
  notifs: {
    bookings: true,
    tips: true,
    requests: true,
    reminders: true,
    payouts: true,
    followers: false,
  },
  privacy: { showEarnings: false, allowDMs: true },
  streaming: {
    resolution: "1080p · 60fps",
    bitrate: "6 Mbps",
    latency: "Low latency (recommended)",
    autoArchive: true,
  },
  audio: {
    inputId: "",
    outputId: "",
    // Read by the live publisher — see lib/studio/audioSettings.ts.
    mode: DEFAULT_AUDIO_PREFS.mode as AudioMode,
    gain: DEFAULT_AUDIO_PREFS.gain,
    loudness: DEFAULT_AUDIO_PREFS.loudness,
  },
};

type Prefs = typeof DEFAULT_PREFS;

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const inputCls =
  "w-full rounded-xl border border-studio-line bg-studio-surface px-3 py-2 text-[13px] text-studio-ink placeholder:text-studio-ink3 focus:border-studio-violet focus:outline-none";

function SettingRow({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3.5 border-b border-studio-line py-3 last:border-b-0">
      <div className="flex-1">
        <div className="text-[13px] font-bold">{title}</div>
        <div className="text-xs text-studio-ink2">{detail}</div>
      </div>
      {children}
    </div>
  );
}

export default function SettingsView() {
  const [section, setSection] = useState<Section>("Account");
  const { data: user } = useGetUserQuery();
  const [updateUser, { isLoading: savingAccount }] = useUpdateUserMutation();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [accountNotice, setAccountNotice] = useState<string | null>(null);
  const [setVisibility, { isLoading: savingVisibility }] =
    useSetProfileVisibilityMutation();
  const [privacyNotice, setPrivacyNotice] = useState<string | null>(null);
  const accountDisabled = user?.is_public === false;

  const toggleDisabled = async (disable: boolean) => {
    setPrivacyNotice(null);
    try {
      await setVisibility({ is_public: !disable }).unwrap();
      setPrivacyNotice(
        disable
          ? "Account disabled. Existing bookings are kept."
          : "Account enabled. Fans can find and book you again."
      );
    } catch {
      setPrivacyNotice("Could not update account status.");
    }
  };

  /* Real capture devices — labels require a granted permission. */
  const [devicePermission, setDevicePermission] = useState<
    "idle" | "granted" | "denied"
  >("idle");
  const [inputDevices, setInputDevices] = useState<MediaDeviceInfo[]>([]);
  const [outputDevices, setOutputDevices] = useState<MediaDeviceInfo[]>([]);

  const connectDevices = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      // Permission is all we needed — release the mic immediately.
      stream.getTracks().forEach((t) => t.stop());
      const devices = await navigator.mediaDevices.enumerateDevices();
      setInputDevices(devices.filter((d) => d.kind === "audioinput"));
      setOutputDevices(devices.filter((d) => d.kind === "audiooutput"));
      setDevicePermission("granted");
    } catch {
      setDevicePermission("denied");
    }
  };

  useEffect(() => {
    const key = new URLSearchParams(window.location.search).get("section");
    const target = key ? SECTION_PARAM[key.toLowerCase()] : undefined;
    if (target) setSection(target);
  }, []);

  const { data: connect, isLoading: connectLoading } = useGetConnectStatusQuery(
    undefined,
    { skip: section !== "Bank Account" }
  );
  const [startOnboarding, { isLoading: startingOnboarding }] =
    useStartConnectOnboardingMutation();
  const [payoutCountry, setPayoutCountry] = useState("US");
  const [connectError, setConnectError] = useState<string | null>(null);

  useEffect(() => {
    if (connect?.country) setPayoutCountry(connect.country.toUpperCase());
  }, [connect?.country]);

  const connectPill: { tone: "good" | "warn"; label: string } = (() => {
    if (connect?.payoutEligible) return { tone: "good", label: "Linked" };
    if (connect?.detailsSubmitted) {
      return { tone: "warn", label: "Under review" };
    }
    if (connect?.stripeConnectAccountId) {
      return { tone: "warn", label: "Incomplete" };
    }
    return { tone: "warn", label: "Not linked" };
  })();

  const goToStripe = async () => {
    setConnectError(null);
    const country = PAYOUT_COUNTRIES.find((c) => c.code === payoutCountry);
    try {
      const res = await startOnboarding({
        country: payoutCountry,
        defaultCurrency: connect?.defaultCurrency ?? country?.currency,
      }).unwrap();
      if (res.onboardingUrl) window.location.assign(res.onboardingUrl);
    } catch (err: unknown) {
      setConnectError(
        getErrorMessage(err, {
          fallbackMessage: "Couldn't start payout setup. Please try again.",
        })
      );
    }
  };

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.display_name ?? "");
    setUsername(user.username ?? "");
  }, [user]);

  const saveAccount = async () => {
    setAccountNotice(null);
    if (!displayName.trim()) {
      setAccountNotice("Display name is required.");
      return;
    }
    try {
      await updateUser({
        display_name: displayName.trim(),
        username: username.replace(/^@/, "") || undefined,
      }).unwrap();
      setAccountNotice("Account saved.");
    } catch {
      setAccountNotice("Could not save — is that username taken?");
    }
  };
  const [storedPrefs, setStoredPrefs] = useLocalStorage<Prefs>(
    SETTINGS_STORAGE_KEY,
    DEFAULT_PREFS
  );
  // Merge so newly added keys get defaults on older saved blobs.
  const prefs: Prefs = {
    notifs: { ...DEFAULT_PREFS.notifs, ...storedPrefs?.notifs },
    privacy: { ...DEFAULT_PREFS.privacy, ...storedPrefs?.privacy },
    streaming: { ...DEFAULT_PREFS.streaming, ...storedPrefs?.streaming },
    audio: { ...DEFAULT_PREFS.audio, ...storedPrefs?.audio },
  };
  const [prefsSaved, setPrefsSaved] = useState(false);
  const updatePrefs = <K extends keyof Prefs>(
    key: K,
    patch: Partial<Prefs[K]>
  ) => {
    setStoredPrefs({ ...prefs, [key]: { ...prefs[key], ...patch } });
    setPrefsSaved(true);
  };
  const { notifs, privacy } = prefs;
  const { gain } = prefs.audio;
  const setNotifs = (fn: (_n: Prefs["notifs"]) => Prefs["notifs"]) =>
    updatePrefs("notifs", fn(notifs));
  const setPrivacy = (fn: (_p: Prefs["privacy"]) => Prefs["privacy"]) =>
    updatePrefs("privacy", fn(privacy));
  const savedNote = prefsSaved ? (
    <Micro className="mt-3 text-studio-good">Saved</Micro>
  ) : null;

  useEffect(() => {
    setPrefsSaved(false);
  }, [section]);

  /* Password: POST /auth/reset-password (signs out other sessions). */
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwNotice, setPwNotice] = useState<{
    tone: "bad" | "good";
    text: string;
  } | null>(null);
  const [changePassword, { isLoading: changingPw }] =
    useChangePasswordMutation();
  const updatePassword = async () => {
    if (!pw.current || !pw.next || !pw.confirm) {
      setPwNotice({ tone: "bad", text: "Fill in all three password fields." });
      return;
    }
    if (!PASSWORD_RULE.test(pw.next)) {
      setPwNotice({
        tone: "bad",
        text: "New password needs 8+ characters with upper and lower case, a number and a symbol.",
      });
      return;
    }
    if (pw.next !== pw.confirm) {
      setPwNotice({ tone: "bad", text: "New passwords don't match." });
      return;
    }
    if (pw.next === pw.current) {
      setPwNotice({
        tone: "bad",
        text: "New password must differ from the current one.",
      });
      return;
    }
    try {
      await changePassword({
        oldPassword: pw.current,
        newPassword: pw.next,
      }).unwrap();
      setPw({ current: "", next: "", confirm: "" });
      setPwNotice({
        tone: "good",
        text: "Password updated. Other devices have been signed out.",
      });
    } catch (err: unknown) {
      setPwNotice({
        tone: "bad",
        text: getErrorMessage(err, {
          fallbackMessage: "Couldn't update password. Please try again.",
        }),
      });
    }
  };

  const timezone = browserTimezone();

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-[22px] font-bold tracking-tight">Settings</h1>
        <p className="mt-0.5 text-[13px] text-studio-ink2">
          Account, streaming and payout preferences.
        </p>
      </div>

      <div className="grid grid-cols-[220px_1fr] items-start gap-4 max-lg:grid-cols-1">
        <SectionCard className="sticky top-0 !p-2 max-lg:static">
          <nav className="flex flex-col gap-0.5 max-lg:flex-row max-lg:flex-wrap">
            {SECTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSection(s)}
                className={cn(
                  "rounded-lg px-3 py-2 text-left text-[12.5px] font-semibold",
                  section === s
                    ? "bg-studio-violet/15 font-bold text-studio-violetB"
                    : "text-studio-ink2 hover:bg-white/5 hover:text-studio-ink"
                )}
              >
                {s}
              </button>
            ))}
          </nav>
        </SectionCard>

        <div className="flex max-w-2xl flex-col gap-4">
          {section === "Account" ? (
            <SectionCard>
              <CardTitle>Account</CardTitle>
              <div className="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
                <label
                  htmlFor="set-display-name"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Display name
                  </span>
                  <input
                    id="set-display-name"
                    className={inputCls}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </label>
                <label htmlFor="set-username" className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-studio-ink2">
                    Username
                  </span>
                  <input
                    id="set-username"
                    className={inputCls}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </label>
                <label htmlFor="set-email" className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-studio-ink2">
                    Email
                  </span>
                  <input
                    id="set-email"
                    className={inputCls}
                    value={user?.email ?? ""}
                    readOnly
                    title="Email changes go through support"
                    type="email"
                  />
                </label>
                <label htmlFor="set-timezone" className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-studio-ink2">
                    Timezone
                  </span>
                  <input
                    id="set-timezone"
                    className={inputCls}
                    value={timezone}
                    readOnly
                    title="Detected from this device"
                  />
                </label>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <GlassButton
                  variant="primary"
                  disabled={savingAccount}
                  onClick={saveAccount}
                >
                  {savingAccount ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : null}
                  Save account
                </GlassButton>
                {accountNotice ? (
                  <span className="text-xs font-semibold text-studio-ink2">
                    {accountNotice}
                  </span>
                ) : null}
              </div>
            </SectionCard>
          ) : null}

          {section === "Password" ? (
            <SectionCard>
              <CardTitle>Password</CardTitle>
              <div className="flex max-w-sm flex-col gap-3.5">
                {(
                  [
                    {
                      id: "pw-current",
                      key: "current",
                      label: "Current password",
                    },
                    { id: "pw-new", key: "next", label: "New password" },
                    {
                      id: "pw-confirm",
                      key: "confirm",
                      label: "Confirm new password",
                    },
                  ] as const
                ).map((f) => (
                  <label
                    key={f.id}
                    htmlFor={f.id}
                    className="flex flex-col gap-1.5"
                  >
                    <span className="text-xs font-bold text-studio-ink2">
                      {f.label}
                    </span>
                    <input
                      id={f.id}
                      className={inputCls}
                      type="password"
                      placeholder="••••••••"
                      autoComplete={
                        f.key === "current"
                          ? "current-password"
                          : "new-password"
                      }
                      value={pw[f.key]}
                      onChange={(e) => {
                        setPwNotice(null);
                        setPw((p) => ({ ...p, [f.key]: e.target.value }));
                      }}
                    />
                  </label>
                ))}
                <Micro>
                  Minimum 8 characters with upper and lower case, a number and a
                  symbol
                </Micro>
                {pwNotice ? (
                  <p
                    role={pwNotice.tone === "bad" ? "alert" : "status"}
                    className={cn(
                      "text-xs font-semibold",
                      pwNotice.tone === "bad"
                        ? "text-studio-live"
                        : "text-studio-good"
                    )}
                  >
                    {pwNotice.text}
                  </p>
                ) : null}
                <GlassButton
                  variant="primary"
                  className="w-max"
                  onClick={updatePassword}
                  disabled={changingPw}
                >
                  {changingPw ? "Updating…" : "Update password"}
                </GlassButton>
              </div>
            </SectionCard>
          ) : null}

          {section === "Notifications" ? (
            <SectionCard>
              <CardTitle>Notifications</CardTitle>
              <SettingRow
                title="New bookings"
                detail="Requests and confirmations"
              >
                <Toggle
                  checked={notifs.bookings}
                  onChange={(v) => setNotifs((n) => ({ ...n, bookings: v }))}
                  label="New bookings"
                />
              </SettingRow>
              <SettingRow title="Tips" detail="When a fan tips during a stream">
                <Toggle
                  checked={notifs.tips}
                  onChange={(v) => setNotifs((n) => ({ ...n, tips: v }))}
                  label="Tips"
                />
              </SettingRow>
              <SettingRow
                title="Song requests"
                detail="New paid requests while live"
              >
                <Toggle
                  checked={notifs.requests}
                  onChange={(v) => setNotifs((n) => ({ ...n, requests: v }))}
                  label="Song requests"
                />
              </SettingRow>
              <SettingRow
                title="Booking reminders"
                detail="24h and 2h before each event"
              >
                <Toggle
                  checked={notifs.reminders}
                  onChange={(v) => setNotifs((n) => ({ ...n, reminders: v }))}
                  label="Booking reminders"
                />
              </SettingRow>
              <SettingRow
                title="Payouts"
                detail="When money lands in your bank"
              >
                <Toggle
                  checked={notifs.payouts}
                  onChange={(v) => setNotifs((n) => ({ ...n, payouts: v }))}
                  label="Payouts"
                />
              </SettingRow>
              <SettingRow
                title="New followers"
                detail="Daily digest, never per-follow"
              >
                <Toggle
                  checked={notifs.followers}
                  onChange={(v) => setNotifs((n) => ({ ...n, followers: v }))}
                  label="New followers"
                />
              </SettingRow>
              {savedNote}
            </SectionCard>
          ) : null}

          {section === "Streaming" ? (
            <SectionCard>
              <CardTitle>Streaming Settings</CardTitle>
              <div className="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
                <label
                  htmlFor="set-resolution"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Resolution
                  </span>
                  <select
                    id="set-resolution"
                    className={inputCls}
                    value={prefs.streaming.resolution}
                    onChange={(e) =>
                      updatePrefs("streaming", { resolution: e.target.value })
                    }
                  >
                    <option>1080p · 60fps</option>
                    <option>1080p · 30fps</option>
                    <option>720p · 60fps</option>
                  </select>
                </label>
                <label
                  htmlFor="set-max-bitrate"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Max bitrate
                  </span>
                  <select
                    id="set-max-bitrate"
                    className={inputCls}
                    value={prefs.streaming.bitrate}
                    onChange={(e) =>
                      updatePrefs("streaming", { bitrate: e.target.value })
                    }
                  >
                    <option>6 Mbps</option>
                    <option>4.5 Mbps</option>
                    <option>3 Mbps</option>
                  </select>
                </label>
                <label
                  htmlFor="set-latency-mode"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Latency mode
                  </span>
                  <select
                    id="set-latency-mode"
                    className={inputCls}
                    value={prefs.streaming.latency}
                    onChange={(e) =>
                      updatePrefs("streaming", { latency: e.target.value })
                    }
                  >
                    <option>Low latency (recommended)</option>
                    <option>Ultra-low latency</option>
                    <option>Standard</option>
                  </select>
                </label>
                <label
                  htmlFor="set-stream-key"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Stream key
                  </span>
                  <input
                    id="set-stream-key"
                    className={cn(inputCls, "tabular-nums")}
                    value="Generated per stream in the Go Live studio"
                    readOnly
                  />
                </label>
              </div>
              <SettingRow
                title="Auto-archive streams"
                detail="Save VODs to your profile for 30 days"
              >
                <Toggle
                  checked={prefs.streaming.autoArchive}
                  onChange={(v) => updatePrefs("streaming", { autoArchive: v })}
                  label="Auto-archive streams"
                />
              </SettingRow>
              {savedNote}
            </SectionCard>
          ) : null}

          {section === "Audio" ? (
            <SectionCard>
              <CardTitle
                action={
                  devicePermission !== "granted" ? (
                    <GlassButton
                      variant="primary"
                      className="!px-3 !py-1.5 text-xs"
                      onClick={connectDevices}
                    >
                      Connect devices
                    </GlassButton>
                  ) : (
                    <span className="text-[11px] font-semibold text-studio-good">
                      Devices connected
                    </span>
                  )
                }
              >
                Audio Settings
              </CardTitle>
              {devicePermission === "denied" ? (
                <p className="mb-3 text-xs font-semibold text-studio-warn">
                  Microphone permission denied — allow it in your browser
                  settings to list your real devices.
                </p>
              ) : null}
              <div className="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
                <label
                  htmlFor="set-input-device"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Input device
                  </span>
                  <select
                    id="set-input-device"
                    className={inputCls}
                    disabled={devicePermission !== "granted"}
                    value={prefs.audio.inputId || undefined}
                    onChange={(e) =>
                      updatePrefs("audio", { inputId: e.target.value })
                    }
                  >
                    {inputDevices.length === 0 ? (
                      <option>
                        {devicePermission === "granted"
                          ? "No input devices found"
                          : "Connect devices to list inputs"}
                      </option>
                    ) : (
                      inputDevices.map((d, i) => (
                        <option key={d.deviceId} value={d.deviceId}>
                          {d.label || `Input device ${i + 1}`}
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <label
                  htmlFor="set-output-device"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Output device
                  </span>
                  <select
                    id="set-output-device"
                    className={inputCls}
                    disabled={devicePermission !== "granted"}
                    value={prefs.audio.outputId || undefined}
                    onChange={(e) =>
                      updatePrefs("audio", { outputId: e.target.value })
                    }
                  >
                    {outputDevices.length === 0 ? (
                      <option>
                        {devicePermission === "granted"
                          ? "System default"
                          : "Connect devices to list outputs"}
                      </option>
                    ) : (
                      outputDevices.map((d, i) => (
                        <option key={d.deviceId} value={d.deviceId}>
                          {d.label || `Output device ${i + 1}`}
                        </option>
                      ))
                    )}
                  </select>
                </label>
              </div>
              <label
                htmlFor="set-audio-mode"
                className="mt-4 flex flex-col gap-1.5"
              >
                <span className="text-xs font-bold text-studio-ink2">
                  Audio mode
                </span>
                <select
                  id="set-audio-mode"
                  className={inputCls}
                  value={prefs.audio.mode}
                  onChange={(e) =>
                    updatePrefs("audio", {
                      mode: e.target.value === "voice" ? "voice" : "music",
                    })
                  }
                >
                  <option value="music">
                    Music: full quality stereo, best for DJ sets
                  </option>
                  <option value="voice">
                    Voice: noise and echo filtering, for talking
                  </option>
                </select>
              </label>
              <p className="mt-2 text-xs text-studio-ink2">
                {prefs.audio.mode === "music"
                  ? "Music mode sends your mix untouched at 128 kbps stereo. Use your mixer or audio interface (or a virtual device like BlackHole, Loopback or VB-Cable) as the input, not the laptop mic, and wear headphones: echo cancellation is off, so speakers will feed back into the stream."
                  : "Voice mode filters background noise and echo and sends mono speech. Music will sound thin and muffled in this mode."}{" "}
                Changes apply the next time you go live or switch device.
              </p>
              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs font-bold text-studio-ink2">
                  <span>Input gain</span>
                  <span className="tabular-nums text-studio-ink">
                    {gain === 50
                      ? "0 dB"
                      : `${gain > 50 ? "+" : ""}${(((gain - 50) / 50) * 12).toFixed(1)} dB`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={gain}
                  onChange={(e) =>
                    updatePrefs("audio", { gain: Number(e.target.value) })
                  }
                  className="w-full accent-studio-violet"
                  aria-label="Input gain"
                />
              </div>
              {prefs.audio.mode === "music" ? (
                <SettingRow
                  title="Loudness boost"
                  detail="Compressor and limiter so your stream is as loud and even as TikTok or IG Live"
                >
                  <Toggle
                    checked={prefs.audio.loudness}
                    onChange={(v) => updatePrefs("audio", { loudness: v })}
                    label="Loudness boost"
                  />
                </SettingRow>
              ) : null}
              {savedNote}
            </SectionCard>
          ) : null}

          {section === "Bank Account" ? (
            <SectionCard>
              <CardTitle
                action={
                  connectLoading ? null : (
                    <Pill tone={connectPill.tone}>{connectPill.label}</Pill>
                  )
                }
              >
                Bank Account
              </CardTitle>
              <p className="mb-3.5 text-[12.5px] text-studio-ink2">
                Withdrawals are paid out through Stripe. Your bank details are
                entered on Stripe&apos;s secure page — SpinLive never sees them.
              </p>
              <div className="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
                <label
                  htmlFor="payout-country"
                  className="flex flex-col gap-1.5"
                >
                  <span className="text-xs font-bold text-studio-ink2">
                    Payout country
                  </span>
                  <select
                    id="payout-country"
                    className={inputCls}
                    value={payoutCountry}
                    // Stripe locks the country once the account exists
                    disabled={!!connect?.stripeConnectAccountId}
                    onChange={(e) => setPayoutCountry(e.target.value)}
                  >
                    {PAYOUT_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-studio-ink2">
                    Payout currency
                  </span>
                  <div className={cn(inputCls, "tabular-nums")}>
                    {connect?.defaultCurrency?.toUpperCase() ??
                      PAYOUT_COUNTRIES.find((c) => c.code === payoutCountry)
                        ?.currency}
                  </div>
                </div>
              </div>
              {connect?.stripeConnectAccountId ? (
                <div className="mt-3 grid grid-cols-3 gap-2 text-[12px] max-md:grid-cols-1">
                  {(
                    [
                      ["Details submitted", connect.detailsSubmitted],
                      ["Charges enabled", connect.chargesEnabled],
                      ["Payouts enabled", connect.payoutsEnabled],
                    ] as const
                  ).map(([label, ok]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between rounded-lg border border-studio-line px-2.5 py-1.5"
                    >
                      <span className="text-studio-ink2">{label}</span>
                      <span
                        className={cn(
                          "font-bold",
                          ok ? "text-studio-good" : "text-studio-warn"
                        )}
                      >
                        {ok ? "Yes" : "No"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="mt-3 space-y-1.5 text-[12.5px]">
                <div className="flex justify-between border-b border-studio-line py-1.5">
                  <span className="text-studio-ink2">Payout schedule</span>
                  <span className="font-bold">On request</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-studio-ink2">Platform fee</span>
                  <span className="font-bold tabular-nums">
                    8% per transaction
                  </span>
                </div>
              </div>
              {connectError ? (
                <p
                  role="alert"
                  className="mt-3 text-xs font-semibold text-studio-live"
                >
                  {connectError}
                </p>
              ) : null}
              <div className="mt-4">
                <GlassButton
                  variant="primary"
                  disabled={connectLoading || startingOnboarding}
                  onClick={goToStripe}
                >
                  {(() => {
                    if (startingOnboarding) return "Opening Stripe…";
                    if (connect?.payoutEligible) return "Update bank details";
                    if (connect?.stripeConnectAccountId) {
                      return "Continue setup on Stripe";
                    }
                    return "Set up payouts";
                  })()}
                </GlassButton>
              </div>
            </SectionCard>
          ) : null}

          {section === "Privacy" ? (
            <SectionCard>
              <CardTitle>Privacy</CardTitle>
              <SettingRow
                title="Disable account"
                detail="Hide your profile so fans can't find or book you"
              >
                <Toggle
                  checked={accountDisabled}
                  onChange={(v) => {
                    if (!savingVisibility) toggleDisabled(v);
                  }}
                  label="Disable account"
                />
              </SettingRow>
              {privacyNotice ? (
                <Micro className="mb-2">{privacyNotice}</Micro>
              ) : null}
              <SettingRow
                title="Show earnings badges"
                detail="Display top-tipper leaderboards on streams"
              >
                <Toggle
                  checked={privacy.showEarnings}
                  onChange={(v) =>
                    setPrivacy((p) => ({ ...p, showEarnings: v }))
                  }
                  label="Show earnings badges"
                />
              </SettingRow>
              <SettingRow
                title="Direct messages"
                detail="Allow fans to message you"
              >
                <Toggle
                  checked={privacy.allowDMs}
                  onChange={(v) => setPrivacy((p) => ({ ...p, allowDMs: v }))}
                  label="Direct messages"
                />
              </SettingRow>
              {savedNote}
              <div className="mt-4 rounded-xl border border-studio-live/30 bg-studio-live/[0.07] p-3.5">
                <div className="text-[13px] font-bold text-[#FDA4AF]">
                  Danger zone
                </div>
                <p className="mt-0.5 text-xs text-studio-ink2">
                  Deactivating hides your profile and pauses all bookings.
                </p>
                <GlassButton
                  variant="danger"
                  className="mt-2.5 !px-3 !py-1.5 text-xs"
                  disabled={savingVisibility || accountDisabled}
                  onClick={() => {
                    // eslint-disable-next-line no-alert
                    if (window.confirm("Deactivate your account?")) {
                      toggleDisabled(true);
                    }
                  }}
                >
                  {accountDisabled
                    ? "Account deactivated"
                    : "Deactivate account"}
                </GlassButton>
              </div>
            </SectionCard>
          ) : null}
        </div>
      </div>
    </div>
  );
}
