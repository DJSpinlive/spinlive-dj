import { AppNotification } from "@/types/notifications.types";

/** Push/FCM data values may be strings or raw JSON — read IDs defensively. */
function str(v: unknown): string | undefined {
  if (typeof v === "string" && v) return v;
  if (typeof v === "number") return String(v);
  return undefined;
}

export type NotifIconKind =
  | "booking"
  | "money"
  | "payout"
  | "live"
  | "social"
  | "account";

export function notifIconKind(type: string): NotifIconKind {
  if (type.startsWith("booking.payment") || type.startsWith("payment.")) {
    return "money";
  }
  if (type.startsWith("booking.")) return "booking";
  if (type.startsWith("tip.")) return "money";
  if (type.startsWith("payout.") || type.startsWith("connect.")) {
    return "payout";
  }
  if (type.startsWith("stream.") || type.startsWith("chat.")) return "live";
  if (type === "user.followed") return "social";
  return "account";
}

/** Studio (DJ) destination for a feed item, by `type` then by IDs present. */
export function notifHref(n: Pick<AppNotification, "type" | "data">): string {
  const { type } = n;
  const data = n.data ?? {};
  const bookingId = str(data.booking_id);

  if (type === "payout.bank_failed" || type.startsWith("connect.")) {
    return "/studio/settings?section=bank";
  }
  if (type.startsWith("payout.")) return "/studio/earnings";
  if (type === "tip.completed") return "/studio/earnings";
  if (type.startsWith("payment.") || type === "booking.payment.succeeded") {
    return bookingId
      ? `/studio/bookings?booking=${encodeURIComponent(bookingId)}`
      : "/studio/earnings/transactions";
  }
  if (type.startsWith("stream.") || type.startsWith("chat.")) {
    return "/studio/go-live";
  }
  if (type === "user.password_changed") {
    return "/studio/settings?section=password";
  }

  // Fallback order from the notifications guide (push data has no type).
  if (str(data.stream_id)) return "/studio/go-live";
  if (bookingId) {
    return `/studio/bookings?booking=${encodeURIComponent(bookingId)}`;
  }
  if (str(data.payout_id)) return "/studio/earnings";
  if (str(data.transaction_id)) return "/studio/earnings/transactions";
  return "/studio";
}
