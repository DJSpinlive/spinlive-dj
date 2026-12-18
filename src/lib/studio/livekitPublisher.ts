/**
 * Browser A/V publishing (WebRTC) — connects to the LiveKit room from
 * StreamCredentials and publishes the DJ's captured mic/camera tracks.
 *
 * Requires a publish-capable token in the create-stream response; when the
 * backend doesn't send one yet, the DJ broadcasts via OBS/RTMP instead.
 */
import { ConnectionQuality, Room, RoomEvent, Track } from "livekit-client";

import {
  audioPublishOptions,
  processAudio,
  ProcessedAudio,
  readAudioPrefs,
} from "@/lib/studio/audioSettings";
import { StreamCredentials } from "@/types/streams.types";

export type BroadcastState =
  | "connecting"
  | "publishing"
  | "reconnecting"
  | "closed"
  | "failed";

export interface BrowserBroadcast {
  room: Room;
  /** Swap what's being sent (e.g. after a device change). */
  publishStream: (_stream: MediaStream) => Promise<void>;
  /** Change the stream volume live (0-100, 50 = unchanged). */
  setGain: (_gain: number) => void;
  /** Switch the loudness chain on/off live. */
  setLoudness: (_on: boolean) => void;
  /**
   * Outbound bitrate across all published tracks, from WebRTC sender stats.
   * Delta-based — the first call primes the counter and returns null.
   */
  getBitrateKbps: () => Promise<BitrateSample | null>;
  close: () => Promise<void>;
}

export interface BitrateSample {
  /** Audio + video. */
  totalKbps: number;
  /** Audio only — should sit near 128 in music mode. */
  audioKbps: number;
}

export function getPublishToken(creds: StreamCredentials): string | undefined {
  const token = creds.livekit_publish_token;
  return typeof token === "string" && token.length > 0 ? token : undefined;
}

export async function startBrowserBroadcast({
  url,
  token,
  onState,
  onQuality,
}: {
  url: string;
  token: string;
  onState?: (_state: BroadcastState) => void;
  /** Uplink quality of the local participant: excellent | good | poor | lost. */
  onQuality?: (_quality: ConnectionQuality) => void;
}): Promise<BrowserBroadcast> {
  // The camera/mic tracks belong to the Go Live screen, not to this room:
  // never stop them on unpublish or disconnect, or the next go-live (and the
  // DJ's preview) gets dead tracks.
  const room = new Room({ stopLocalTrackOnUnpublish: false });
  room
    .on(RoomEvent.Reconnecting, () => onState?.("reconnecting"))
    .on(RoomEvent.Reconnected, () => onState?.("publishing"))
    .on(RoomEvent.Disconnected, () => onState?.("closed"))
    .on(RoomEvent.ConnectionQualityChanged, (quality, participant) => {
      if (participant.identity === room.localParticipant.identity) {
        onQuality?.(quality);
      }
    });

  onState?.("connecting");
  await room.connect(url, token);

  let processed: ProcessedAudio | null = null;

  const publishStream = async (stream: MediaStream) => {
    const lp = room.localParticipant;
    // Unpublish whatever is currently going out (device switch, republish).
    await Promise.all(
      Array.from(lp.trackPublications.values()).map((pub) =>
        pub.track ? lp.unpublishTrack(pub.track, false) : Promise.resolve(null)
      )
    );
    processed?.dispose();
    processed = null;

    const [audio] = stream.getAudioTracks();
    const [video] = stream.getVideoTracks();
    if (audio) {
      const prefs = readAudioPrefs();
      processed = processAudio(audio, prefs);
      await lp.publishTrack(processed?.track ?? audio, {
        source: Track.Source.Microphone,
        ...audioPublishOptions(prefs),
      });
    }
    if (video) {
      await lp.publishTrack(video, { source: Track.Source.Camera });
    }
    onState?.("publishing");
  };

  /* Delta-based outbound bitrate from `outbound-rtp` sender stats. */
  let lastBytes = 0;
  let lastAudioBytes = 0;
  let lastTs = 0;
  const getBitrateKbps = async (): Promise<BitrateSample | null> => {
    const tracks = Array.from(
      room.localParticipant.trackPublications.values()
    ).flatMap((pub) => (pub.track ? [pub.track] : []));

    let bytes = 0;
    let audioBytes = 0;
    await Promise.all(
      tracks.map(async (track) => {
        // LocalAudioTrack returns one stats object, LocalVideoTrack an array
        // (one per simulcast layer) — normalize and sum bytesSent.
        const withStats = track as unknown as {
          getSenderStats?: () => Promise<unknown>;
        };
        if (!withStats.getSenderStats) return;
        try {
          const stats = await withStats.getSenderStats();
          const list = Array.isArray(stats) ? stats : stats ? [stats] : [];
          list.forEach((s) => {
            const sent = (s as { bytesSent?: number }).bytesSent ?? 0;
            bytes += sent;
            if (track.kind === Track.Kind.Audio) audioBytes += sent;
          });
        } catch {
          // Stats unavailable mid-renegotiation — skip this sample.
        }
      })
    );

    const now = Date.now();
    const prevBytes = lastBytes;
    const prevAudioBytes = lastAudioBytes;
    const prevTs = lastTs;
    lastBytes = bytes;
    lastAudioBytes = audioBytes;
    lastTs = now;
    // No baseline yet, or counters reset after a republish.
    if (
      !prevTs ||
      bytes < prevBytes ||
      audioBytes < prevAudioBytes ||
      now <= prevTs
    ) {
      return null;
    }
    // (Δbytes × 8) bits / Δms ≡ kbit/s.
    const kbps = (delta: number) => Math.round((delta * 8) / (now - prevTs));
    return {
      totalKbps: kbps(bytes - prevBytes),
      audioKbps: kbps(audioBytes - prevAudioBytes),
    };
  };

  return {
    room,
    publishStream,
    setGain: (gain) => processed?.setGain(gain),
    setLoudness: (on) => processed?.setLoudness(on),
    getBitrateKbps,
    close: async () => {
      await room.disconnect(false);
      processed?.dispose();
      processed = null;
    },
  };
}
