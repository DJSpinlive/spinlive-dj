"use client";

import "@livekit/components-styles";

import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { Loader2, PhoneOff, Video } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";

import { GlassButton } from "@/components/studio/ui";
import { useEndSessionMutation, useJoinSessionMutation } from "@/store/api";
import { Booking } from "@/types/bookings.types";
import {
  bookingCallJoinable,
  CALL_JOIN_GRACE_MINUTES,
} from "@/utilities/booking-helpers";

function joinErrorMessage(err: unknown): string {
  const status = (err as { status?: number | string })?.status;
  if (status === 403) return "Not available yet, or not your booking.";
  if (status === 409) return "This session has ended.";
  return "Couldn't start the call — try again.";
}

/**
 * Join button for a booked virtual/hybrid call; opens a full-screen LiveKit
 * room. Studio is DJ-only, so End session is always shown.
 */
export default function BookedCall({
  booking,
  now,
}: {
  booking: Booking;
  now: Date;
}) {
  const [conn, setConn] = useState<{ url: string; token: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [joinSession, { isLoading: joining }] = useJoinSessionMutation();
  const [endSession, { isLoading: ending }] = useEndSessionMutation();

  const joinable = bookingCallJoinable(booking, now);

  // Always fetch a fresh token right before connecting (30s expiry);
  // after a full disconnect the user re-joins through here again.
  const join = async () => {
    setError(null);
    try {
      const res = await joinSession(booking.id).unwrap();
      setConn({ url: res.url, token: res.token });
    } catch (e) {
      setError(joinErrorMessage(e));
    }
  };

  const end = async () => {
    setError(null);
    try {
      await endSession(booking.id).unwrap();
      setConn(null);
    } catch {
      setError("Couldn't end the session — try again.");
    }
  };

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <GlassButton
          variant="gradient"
          className="w-full"
          disabled={!joinable || joining}
          onClick={join}
        >
          {joining ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Video size={14} />
          )}{" "}
          Join call
        </GlassButton>
        {!joinable ? (
          <p className="text-center text-[11px] text-studio-ink3">
            Opens {CALL_JOIN_GRACE_MINUTES} min before start, closes{" "}
            {CALL_JOIN_GRACE_MINUTES} min after end.
          </p>
        ) : null}
        {error && !conn ? (
          <p className="text-center text-xs font-semibold text-[#FDA4AF]">
            {error}
          </p>
        ) : null}
      </div>

      {conn
        ? createPortal(
            <div className="fixed inset-0 z-[200] flex flex-col bg-studio-bg">
              <div className="flex items-center gap-3 border-b border-studio-line px-5 py-3">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-bold">
                    {booking.eventType} — {booking.endUserDisplayName}
                  </div>
                  <div className="text-[11px] text-studio-ink3">
                    Joining from another device will disconnect this one.
                  </div>
                </div>
                {error ? (
                  <span className="text-xs font-semibold text-[#FDA4AF]">
                    {error}
                  </span>
                ) : null}
                <GlassButton
                  variant="danger"
                  className="ml-auto"
                  disabled={ending}
                  onClick={end}
                >
                  {ending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <PhoneOff size={14} />
                  )}{" "}
                  End session
                </GlassButton>
              </div>
              <LiveKitRoom
                serverUrl={conn.url}
                token={conn.token}
                video
                audio
                connect
                data-lk-theme="default"
                className="min-h-0 flex-1"
                onDisconnected={() => setConn(null)}
              >
                <VideoConference />
              </LiveKitRoom>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
