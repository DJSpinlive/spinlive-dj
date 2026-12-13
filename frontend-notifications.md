# Notifications: frontend implementation guide

How the SpinLive apps (iOS, Android, web) show notifications: the in-app feed, push, and
user preferences. Backend source of truth: `services/notification` (API in `app/api.py`,
which events notify whom in `app/handlers/`). Event payloads: `docs/events.md`.

## How it works

```mermaid
flowchart LR
  S[booking / payment / streaming / chat / user] -- Kafka event --> N[notification service]
  N -- row --> F[(in-app feed)]
  N -- push --> P[Expo / FCM] --> D[device]
  N -- email --> E[inbox]
  A[app] -- REST /api/v1/notifications --> F
```

Each notification is written to the feed **and** pushed **and** emailed, minus whatever the
user turned off in preferences (some kinds skip a channel, see the table below). The feed
row and the push carry the same title, body and `data`.

There is **no live socket** for notifications. Refresh the feed when a push arrives, when
the app returns to the foreground, and when the user opens the notifications screen.

## API

All endpoints go through the gateway and need the user's access token:
`Authorization: Bearer <access_token>`. Any 401 means the token is missing or expired.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/v1/notifications/devices` | Register this device for push |
| `DELETE` | `/api/v1/notifications/devices/{token}` | Unregister this device (on logout) |
| `GET` | `/api/v1/notifications?unread_only=false&limit=50` | Feed, newest first (`limit` max 200) |
| `POST` | `/api/v1/notifications/{id}/read` | Mark one read (404 if not the caller's) |
| `POST` | `/api/v1/notifications/read-all` | Mark all read |
| `GET` | `/api/v1/notifications/preferences` | Get switches (all default to `true`) |
| `PUT` | `/api/v1/notifications/preferences` | Replace switches (send the whole object) |

### Feed item

```json
{
  "id": "6f1c…",
  "type": "booking.confirmed",
  "title": "Your SpinLive booking is confirmed",
  "body": "Booking confirmed for 2026-12-20 19:00–21:00.",
  "data": { "booking_id": "0b2e…", "category": "transactional" },
  "is_read": false
}
```

- `type` is the notification kind (see the table below). Use it for the icon and the tap
  destination.
- `title` and `body` are display-ready. Show them as-is; don't build your own text.
- `data` always has `category`, plus the IDs listed for that kind.
- The feed has **no timestamp** yet (see Known gaps). Don't show "2h ago" until it does.
- **Unread badge:** there's no count endpoint. Use
  `GET /api/v1/notifications?unread_only=true&limit=200` and show `199+` when you get 200 back.

## Push setup

1. Ask for notification permission **after** login, at a moment where it makes sense
   (for example after a first follow or booking), not on first launch.
2. Get the device token:
   - **Expo apps:** `getExpoPushTokenAsync()`. The backend sends tokens starting with
     `ExponentPushToken[` to Expo.
   - **Bare iOS/Android or web:** the FCM registration token. Everything else goes to FCM.
3. Register it, and **always send `platform`** (it defaults to `android` if you leave it out):

   ```ts
   await api.post("/api/v1/notifications/devices", { token, platform: "ios" }); // "ios" | "android" | "web"
   ```

   Re-register on every app start and whenever the token refreshes. It's an upsert, and
   registering a token another account used moves it to the current user.
4. **On logout**, unregister **before** clearing the access token, or the previous user
   keeps getting pushes on this device. URL-encode the token: Expo tokens contain `[` and `]`.

   ```ts
   await api.delete(`/api/v1/notifications/devices/${encodeURIComponent(token)}`);
   ```

Tokens the provider rejects as dead are deleted by the backend automatically.

### Push payload

- **Title/body:** the same text as the feed row.
- **`data`:** the same as the feed row's `data`. Values are **all strings on FCM**
  (`"2500"`, not `2500`), and raw JSON types on Expo. Parse defensively.
- **No `type` field** (except go-live, which sends `type: "stream.started"`), and **no feed
  `id`**. Route a tap by the IDs present; see the next section.

## Handling a tap (push or feed)

Feed items have `type`, so route by it using the table below. For pushes, use this
fallback order, then refresh the feed:

```ts
function routeFor(data: Record<string, string>) {
  if (data.type === "stream.started" || data.stream_id) return { screen: "Stream", id: data.stream_id };
  if (data.booking_id) return { screen: "Booking", id: data.booking_id };
  if (data.payout_id) return { screen: "Payouts", id: data.payout_id };
  if (data.transaction_id) return { screen: "Transaction", id: data.transaction_id };
  if (data.follower_id) return { screen: "Profile", id: data.follower_id };
  return { screen: "Notifications" };
}
```

When the user opens a feed item, call `POST /{id}/read`. After a push tap there's no feed
`id`; just refresh the feed so the badge updates.

## What the app receives

Channels: **F** = in-app feed, **P** = push. All of these also email unless noted.
"Opt-out" says which preference can turn it off (see Preferences).

### Bookings (fan and DJ)

| `type` | Who gets it | Title | `data` | Tap goes to |
|---|---|---|---|---|
| `booking.created` | DJ | New booking request | `booking_id` | Booking (DJ review) |
| `booking.quoted` | Fan | Booking quoted | `booking_id` | Booking (accept/pay quote) |
| `booking.accepted` | The other party | Booking accepted — payment pending | `booking_id` | Booking (pay) |
| `booking.declined` | Fan | Booking declined | `booking_id` | Booking |
| `booking.confirmed` | Fan + DJ | Your SpinLive booking is confirmed | `booking_id` | Booking |
| `booking.reminder` | Fan + DJ | Reminder: your SpinLive booking is coming up | `booking_id` | Booking; show **Join call** for virtual bookings |
| `booking.cancelled` | The party who didn't cancel (both if admin) | A SpinLive booking was cancelled | `booking_id` | Booking |
| `booking.completed` | Fan + DJ | Booking completed | `booking_id` | Booking (fan: leave review) |
| `booking.expired` | Fan + DJ | Booking expired | `booking_id` | Booking |

All are category `transactional`. Reminders go out 24h and 1h before start, plus one when
payment is still due; all three use the same title, so route them all to the booking. For a virtual
booking, the 1h reminder is the cue for the video call: the booking screen's **Join call**
button works from 15 minutes before the start (see `docs/booked-video-session.md`).

### Money

| `type` | Who gets it | Title | `data` | Tap goes to |
|---|---|---|---|---|
| `tip.completed` | Fan | Your SpinLive tip receipt | `amount`, `currency`, `transaction_id` | Transaction |
| `tip.completed` | DJ | You received a SpinLive tip | `amount`, `currency`, `transaction_id` | Earnings |
| `booking.payment.succeeded` | Fan + DJ | Booking payment received | `transaction_id`, `booking_id` | Booking |
| `payment.failed` | Fan + DJ | Payment failed | `transaction_id`, maybe `booking_id`/`stream_id` | Retry payment |
| `payment.refunded` | Fan + DJ | Payment refunded | `transaction_id`, maybe `booking_id` | Transaction |
| `payment.dispute_opened` | DJ | Payment dispute opened | `transaction_id` | Transaction. **Can't be turned off.** |
| `payout.completed` | DJ | Your SpinLive payout is on its way | `payout_id` | Payouts |
| `payout.failed` | DJ | Your SpinLive payout didn't go through | `payout_id` | Payouts |
| `payout.bank_failed` | DJ | Your bank rejected a SpinLive payout | `payout_id` | Payout settings (fix bank details) |
| `connect.account.status_changed` | DJ | Payout account status changed | none | Payout account setup |
| `subscription.activated` / `.renewed` / `.past_due` / `.canceled` | Fan | Subscription … | `transaction_id` when present | Subscription |

`tip.completed` produces two different notifications with the same `type`. Tell them apart
by the title, or by whether the user is the DJ. In `data.amount`, a tip is in **minor
units** (`2500` = 25.00); the title/body already show it formatted. Payment and payout
kinds are `transactional`, except `connect.*` and disputes, which are `account`.

### Live and social

| `type` | Who gets it | Title | `data` | Tap goes to | Channels |
|---|---|---|---|---|---|
| `stream.started` | Every follower of the DJ | {DJ} is live now | `type`, `stream_id` | Live player | F + P only (no email) |
| `chat.song_request.updated` | Fan who requested | Song request updated | `stream_id` | Live player | F + P + email |
| `chat.mention` | Mentioned user | You were mentioned in chat | `stream_id` | Live player, chat open | F + P + email |
| `chat.moderation.action` | Muted/banned user | Chat moderation action | `stream_id` | Live player | F + P + email |
| `user.followed` | DJ | New follower | `follower_id` | Follower's profile | F + P + email |

Go-live is collapsed per DJ: at most one go-live notification per 10 minutes, so a DJ
restarting a stream doesn't spam followers. Categories: `stream.started`, song requests
and moderation are `live`; mentions and follows are `social`.

### DJ's own stream status

| `type` | Title | `data` | Tap goes to |
|---|---|---|---|
| `stream.ended` | Your stream ended | `stream_id` | Stream history |
| `stream.dropped` | Your stream connection dropped | `stream_id` | Go-live screen (resume) |
| `stream.resumed` | Your stream resumed | `stream_id` | Go-live screen |
| `stream.recording_ready` | Your stream recording is ready | `stream_id` | Stream history / recording |

Category `account`.

### Account

| `type` | Who | Title | Notes |
|---|---|---|---|
| `user.registered` | New user | Welcome to SpinLive | Feed + email only, no push |
| `user.password_changed` | User | Password changed | Category `security`: **can't be turned off.** Tap: account security screen |

Not in the app: password-reset and email-verification codes (email only), and ops alerts.

## Preferences screen

```json
{
  "in_app": true,
  "push": true,
  "email": true,
  "category_channels": {
    "transactional": { "push": true, "email": true },
    "live": { "push": false }
  }
}
```

- `PUT` **replaces** everything: always send the full object you got from `GET`, with your
  changes applied.
- Allowed category keys: `transactional`, `account`, `live`, `social`. Allowed channel keys:
  `in_app`, `push`, `email`. Anything else returns 422. A missing switch means on.
- The **global** `in_app` / `push` / `email` switches apply to `account`, `live` and
  `social` only. They do **not** silence `transactional` (bookings, payments, payouts);
  use the `transactional` category switches for that.
- Transactional notifications always appear in the feed; only their push and email can be
  turned off. Don't show an in-app toggle for them.
- `security` notifications and payment disputes ignore all preferences. Show them as
  "always on".

Suggested screen: **Live & social** (go-live, song requests, mentions, follows) with push and
email toggles; **Bookings & payments** with push and email toggles; **Account** with push and
email toggles; and a note that security alerts are always sent.

## Testing

1. Log in on a device, register its token, and check the request returns `{"status":"registered"}`.
2. Trigger a real event in dev: follow a DJ (the DJ gets `user.followed`), go live (followers
   get `stream.started`), or tip.
3. Check the push arrives, then `GET /api/v1/notifications` shows the same item, unread.
4. Tap it and confirm the route; mark it read and confirm the badge drops.
5. Turn off `live` push and go live again **more than 10 minutes later** (go-live collapses).
   The feed should get the item but the device shouldn't get a push.
6. Log out, then confirm the device gets nothing for that account.

## Known gaps (backend)

These are backend changes, not frontend work. Until they land, use the workarounds above.

- **No `created_at` in the feed.** The column exists; the API just doesn't return it.
- **No `type` or feed `id` in push `data`** (except go-live). Tap routing infers from IDs,
  and marking the exact item read after a push tap isn't possible.
- **No unread-count endpoint and no pagination cursor.** The feed returns at most 200 items.
- **No notifications for the booked video call itself** (for example "the DJ has joined").
  The 1h booking reminder is the only nudge.
