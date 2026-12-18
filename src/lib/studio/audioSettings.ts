/**
 * How the DJ's audio is captured, processed and published.
 *
 * Browsers capture microphones for voice calls by default: echo cancellation,
 * noise suppression and auto gain are on, and LiveKit publishes mono at
 * 48 kbps with DTX (near-silence during quiet parts). That is fine for talking
 * but it gates, squashes and thins out a DJ set. "Music" mode turns all of
 * that off, captures 48 kHz stereo, publishes 128 kbps stereo Opus, and runs
 * a compressor + limiter so the stream is as loud and even as TikTok/IG Live.
 */
import { AudioPresets, TrackPublishOptions } from "livekit-client";

export type AudioMode = "music" | "voice";

export interface AudioPrefs {
  /** "music" for DJ sets (default), "voice" for talking into a laptop mic. */
  mode: AudioMode;
  /** 0-100, 50 = unchanged level. Maps to -12 dB … +12 dB. */
  gain: number;
  /** Compressor + limiter before publishing (music mode only). */
  loudness: boolean;
}

export const DEFAULT_AUDIO_PREFS: AudioPrefs = {
  mode: "music",
  gain: 50,
  loudness: true,
};

/** Same localStorage key the Settings screen writes to. */
export const SETTINGS_STORAGE_KEY = "spinlive_dj_settings_v1";

export function readAudioPrefs(): AudioPrefs {
  if (typeof window === "undefined") return DEFAULT_AUDIO_PREFS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const stored = raw
      ? (JSON.parse(raw) as { audio?: Partial<AudioPrefs> }).audio
      : undefined;
    const mode: AudioMode = stored?.mode === "voice" ? "voice" : "music";
    const gain = Number.isFinite(stored?.gain)
      ? Math.min(100, Math.max(0, Number(stored?.gain)))
      : DEFAULT_AUDIO_PREFS.gain;
    const loudness =
      typeof stored?.loudness === "boolean"
        ? stored.loudness
        : DEFAULT_AUDIO_PREFS.loudness;
    return { mode, gain, loudness };
  } catch {
    return DEFAULT_AUDIO_PREFS;
  }
}

/** Input device saved in Settings › Audio (or picked on Go Live); "" = none. */
export function readSavedInputId(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const id = raw
      ? (JSON.parse(raw) as { audio?: { inputId?: unknown } }).audio?.inputId
      : undefined;
    return typeof id === "string" ? id : "";
  } catch {
    return "";
  }
}

/** Save volume/loudness changed on Go Live so Settings shows the same. */
export function saveAudioPrefs(
  patch: Partial<Pick<AudioPrefs, "gain" | "loudness">>
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const settings = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const audio =
      settings.audio && typeof settings.audio === "object"
        ? (settings.audio as Record<string, unknown>)
        : {};
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ ...settings, audio: { ...audio, ...patch } })
    );
  } catch {
    // Storage blocked — the change still applies to this session.
  }
}

/** Remember the input so Settings and Go Live always agree. */
export function saveInputId(deviceId: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const settings = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const audio =
      settings.audio && typeof settings.audio === "object"
        ? (settings.audio as Record<string, unknown>)
        : {};
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ ...settings, audio: { ...audio, inputId: deviceId } })
    );
  } catch {
    // Storage blocked (private window) — the choice lasts for this session.
  }
}

/* Names DJ controllers, mixers, interfaces and virtual cables report. */
const DJ_GEAR =
  /\b(ddj|xdj|djm|pioneer|alphatheta|rane|traktor|kontrol|native instruments|serato|denon|prime ?(2|4|go)|numark|mixtrack|reloop|allen ?& ?heath|xone|hercules|roland|mixer|audio interface|usb audio|usb codec|focusrite|scarlett|behringer|umc|presonus|motu|audient|steinberg|m-?audio|tascam|yamaha|mackie|blackhole|loopback|soundflower|vb-?audio|voicemeeter|cable output|rekordbox|virtual dj|virtualdj)\b/i;
/* Inputs that are almost never the DJ's mix. */
const NOT_DJ_GEAR =
  /\b(webcam|camera|facetime|airpods|headset|hands-?free|bluetooth|built-?in|macbook|internal|microphone array|iphone|continuity)\b/i;

/**
 * Best guess at the DJ's mixer/interface from the browser's input list, used
 * only when the DJ has not chosen an input. Undefined when nothing looks like
 * DJ gear, so the browser default stays.
 */
export function pickDjInput(
  inputs: MediaDeviceInfo[]
): MediaDeviceInfo | undefined {
  return inputs.find(
    (d) =>
      d.deviceId !== "default" &&
      d.deviceId !== "communications" &&
      DJ_GEAR.test(d.label) &&
      !NOT_DJ_GEAR.test(d.label)
  );
}

/** Below this RMS (≈ -40 dBFS) the input is treated as silent. */
export const SILENCE_RMS = 0.01;
/** How long the input must stay silent before warning the DJ. */
export const SILENCE_WARN_MS = 5000;

/** getUserMedia audio constraints for the chosen mode and device. */
export function audioConstraints(
  prefs: AudioPrefs,
  deviceId?: string
): MediaTrackConstraints {
  const device = deviceId ? { deviceId: { exact: deviceId } } : {};
  if (prefs.mode === "voice") {
    return {
      ...device,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    };
  }
  return {
    ...device,
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    channelCount: { ideal: 2 },
    sampleRate: { ideal: 48000 },
    sampleSize: { ideal: 16 },
  };
}

/** LiveKit publish options for the DJ's audio track. */
export function audioPublishOptions(prefs: AudioPrefs): TrackPublishOptions {
  if (prefs.mode === "voice") {
    return { audioPreset: AudioPresets.speech, dtx: true, red: true };
  }
  return {
    audioPreset: AudioPresets.musicHighQualityStereo, // 128 kbps
    forceStereo: true,
    // DTX drops near-silent frames — audible as pumping on quiet intros.
    dtx: false,
    // RED duplicates audio for packet loss; at 128 kbps it would roughly
    // double the uplink, so leave it off for music.
    red: false,
  };
}

export interface ProcessedAudio {
  track: MediaStreamTrack;
  /** Change the stream volume live (0-100, 50 = unchanged). */
  setGain: (_gain: number) => void;
  /** Switch the loudness chain on/off live (music mode only). */
  setLoudness: (_on: boolean) => void;
  dispose: () => void;
}

/** 0-100 slider → linear gain over -12 dB … +12 dB. */
export function gainToLinear(gain: number): number {
  return 10 ** ((((gain - 50) / 50) * 12) / 20);
}

/** Make-up gain after the bus compressor. Kept modest: DJ mixers and
 *  mastered tracks are already hot, and more boost pushes into the limiter. */
const MAKEUP_DB = 3;
/** Limiter threshold; leaves headroom for the AAC re-encode fans hear. */
const LIMITER_DB = -3;

/**
 * Gain → (compressor → makeup → limiter) running in Web Audio.
 * Returns a new track to publish; the raw capture track keeps driving it, so
 * muting the raw track (track.enabled = false) still mutes the stream.
 * Volume and the loudness chain can be changed live, mid-stream.
 * Returns null when Web Audio is unavailable — publish the raw track then.
 */
export function processAudio(
  raw: MediaStreamTrack,
  prefs: AudioPrefs
): ProcessedAudio | null {
  const AudioCtx =
    typeof window === "undefined"
      ? undefined
      : (window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext);
  if (!AudioCtx) return null;

  const stereo = prefs.mode === "music";
  const ctx = new AudioCtx({ sampleRate: 48000, latencyHint: "interactive" });
  const source = ctx.createMediaStreamSource(new MediaStream([raw]));
  const out = ctx.createMediaStreamDestination();
  out.channelCount = stereo ? 2 : 1;
  out.channelCountMode = "explicit";

  const input = ctx.createGain();
  input.gain.value = gainToLinear(prefs.gain);
  source.connect(input);

  // Two parallel paths, crossfaded so loudness can be toggled without
  // rebuilding the graph (which would glitch the live stream).
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  input.connect(dry);
  dry.connect(out);

  if (stereo) {
    // Gentle bus compression to even out the mix…
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    // …make it a little louder…
    const makeup = ctx.createGain();
    makeup.gain.value = 10 ** (MAKEUP_DB / 20);
    // …and stop peaks from clipping.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = LIMITER_DB;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.1;
    input.connect(comp);
    comp.connect(makeup);
    makeup.connect(limiter);
    limiter.connect(wet);
    wet.connect(out);
  }

  const applyLoudness = (on: boolean) => {
    const useWet = stereo && on;
    const t = ctx.currentTime;
    dry.gain.setTargetAtTime(useWet ? 0 : 1, t, 0.05);
    wet.gain.setTargetAtTime(useWet ? 1 : 0, t, 0.05);
  };
  dry.gain.value = stereo && prefs.loudness ? 0 : 1;
  wet.gain.value = stereo && prefs.loudness ? 1 : 0;

  // Created inside a user gesture (Go Live / device switch), but resume in
  // case the browser started it suspended.
  ctx.resume().catch(() => undefined);

  const [track] = out.stream.getAudioTracks();
  return {
    track,
    setGain: (gain) =>
      input.gain.setTargetAtTime(gainToLinear(gain), ctx.currentTime, 0.05),
    setLoudness: applyLoudness,
    dispose: () => {
      track.stop();
      source.disconnect();
      ctx.close().catch(() => undefined);
    },
  };
}
