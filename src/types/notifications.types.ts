/** One in-app feed row. `title`/`body` are display-ready; no timestamp yet. */
export interface AppNotification {
  id: string;
  /** Notification kind, e.g. `booking.confirmed` — drives icon + tap route. */
  type: string;
  title: string;
  body: string;
  /** Always has `category`, plus kind-specific IDs (booking_id, stream_id…). */
  data: Record<string, unknown>;
  is_read: boolean;
}

export interface GetNotificationsParams {
  unread_only?: boolean;
  /** Max 200. */
  limit?: number;
}

export type NotificationChannel = "in_app" | "push" | "email";

export type NotificationCategory =
  | "transactional"
  | "account"
  | "live"
  | "social";

/** Missing switch = on. PUT replaces the whole object. */
export interface NotificationPreferences {
  in_app?: boolean;
  push?: boolean;
  email?: boolean;
  category_channels?: Partial<
    Record<NotificationCategory, Partial<Record<NotificationChannel, boolean>>>
  >;
}
