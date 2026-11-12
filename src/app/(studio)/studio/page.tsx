"use client";

import {
  Calendar,
  CalendarCheck,
  DollarSign,
  Heart,
  Radio,
  ShieldAlert,
  User,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { WeeklyEarningsChart } from "@/components/studio/charts";
import {
  CardTitle,
  EmptyState,
  KpiCard,
  Pill,
  SectionCard,
} from "@/components/studio/ui";
import {
  fillTrend,
  fmtMinor,
  localTimezone,
  trendFrom,
} from "@/lib/studio/earnings";
import {
  useGetBookingsQuery,
  useGetEarningsQuery,
  useGetEarningsTrendQuery,
  useGetStreamHistoryQuery,
  useGetUserQuery,
} from "@/store/api";
import { Booking } from "@/types/bookings.types";

/** Time-of-day greeting from the browser's local clock. */
function greeting(d = new Date()): string {
  const h = d.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function fmtDuration(seconds: number): string {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const ACTIVE_STATUSES: Booking["status"][] = [
  "pending_dj_review",
  "awaiting_end_user_confirmation",
  "confirmed",
];

function bookingAmount(b: Booking): number {
  return b.finalAmount ?? b.quotedAmount ?? b.budgetAmount ?? 0;
}

function fmtMoney(n: number): string {
  return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function fmtDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return {
    day: d.toLocaleDateString("en-US", { day: "2-digit" }),
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
  };
}

function fmtTime(t: string) {
  const [h = 0, m = 0] = t.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Local calendar date — toISOString() would roll over at UTC midnight. */
function isoToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function DashboardPage() {
  const { data: user } = useGetUserQuery();
  const { data: bookings = [], isLoading: bookingsLoading } =
    useGetBookingsQuery({});
  const { data: earnings } = useGetEarningsQuery();
  const weekFrom = useMemo(() => trendFrom("day", 7), []);
  const { data: weekPoints = [] } = useGetEarningsTrendQuery({
    groupBy: "day",
    from: weekFrom,
    timezone: localTimezone(),
  });
  const weekly = useMemo(() => fillTrend(weekPoints, "day", 7), [weekPoints]);
  const { data: history = [], isLoading: historyLoading } =
    useGetStreamHistoryQuery({ limit: 50 });
  const perf = useMemo(() => {
    const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = history.filter(
      (h) => new Date(h.started_at).getTime() >= since
    );
    if (recent.length === 0) return null;
    const totalSecs = recent.reduce((t, h) => t + (h.duration_seconds || 0), 0);
    const avgPeak =
      recent.reduce((t, h) => t + (h.peak_listeners || 0), 0) / recent.length;
    return [
      { label: "Streams", value: String(recent.length) },
      {
        label: "Avg. peak listeners",
        value: Math.round(avgPeak).toLocaleString(),
      },
      {
        label: "Avg. stream length",
        value: fmtDuration(totalSecs / recent.length),
      },
      { label: "Total time live", value: fmtDuration(totalSecs) },
    ];
  }, [history]);
  const [hello, setHello] = useState("Hello");
  // Client clock only — the server render would use the server's time zone.
  useEffect(() => setHello(greeting()), []);

  const today = isoToday();
  const stats = useMemo(() => {
    const active = bookings.filter((b) => ACTIVE_STATUSES.includes(b.status));
    const todays = active.filter((b) => b.eventDate === today);
    const upcoming = active
      .filter((b) => b.eventDate >= today)
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
    const pendingCount = active.filter(
      (b) => b.status === "pending_dj_review"
    ).length;
    return {
      total: bookings.length,
      todays,
      upcoming,
      pendingCount,
    };
  }, [bookings, today]);

  const displayName = user?.display_name ?? user?.username ?? "DJ";
  const followers = user?.followers_count ?? user?.follower_count ?? 0;
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const nextToday = stats.todays[0];

  return (
    <div>
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            {hello}, {displayName} 🎧
          </h1>
          <p className="mt-0.5 text-[13px] text-studio-ink2">
            {todayLabel} · You have{" "}
            <b className="text-studio-ink">
              {stats.todays.length} booking
              {stats.todays.length === 1 ? "" : "s"}
            </b>{" "}
            today
            {nextToday
              ? ` and a ${nextToday.eventType} at ${nextToday.venueName || "your venue"} at ${fmtTime(nextToday.startTime)}.`
              : "."}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2.5">
          <Link
            href="/studio/calendar"
            className="inline-flex items-center gap-2 rounded-xl border border-studio-btnBorder bg-studio-btnBg px-4 py-2 text-[13px] font-bold text-studio-btnText hover:border-studio-btnBorderHover"
          >
            <Calendar size={15} /> Manage Calendar
          </Link>
          <Link
            href="/studio/go-live"
            className="inline-flex items-center gap-2 rounded-xl bg-studio-grad px-4 py-2 text-[13px] font-bold text-white shadow-[0_4px_16px_rgba(139,92,246,0.35)] hover:bg-studio-grad-hover"
          >
            <Radio size={15} /> Go Live
          </Link>
        </div>
      </div>

      {/* KYC is mandatory — keep nagging until verified */}
      {user && !user.kyc_verified ? (
        <div className="mb-4 flex flex-wrap items-center gap-3.5 rounded-2xl border border-studio-warn/30 bg-studio-warn/10 p-4">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-studio-warn/15 text-studio-warn">
            <ShieldAlert size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-bold text-studio-warn">
              KYC verification required
            </div>
            <div className="text-[12.5px] text-studio-ink2">
              Verify your identity to accept bookings and withdraw your
              earnings.
            </div>
          </div>
          <Link
            href="/studio/profile"
            className="inline-flex items-center gap-2 rounded-xl bg-studio-warn px-4 py-2 text-[13px] font-bold text-[#1a1203] hover:opacity-90"
          >
            Complete KYC
          </Link>
        </div>
      ) : null}

      {/* KPIs */}
      <div className="mb-4 grid grid-cols-6 gap-3.5 max-xl:grid-cols-3 max-md:grid-cols-2">
        <KpiCard
          hero
          label="Current Balance"
          value={
            earnings
              ? fmtMinor(
                  earnings.availableBalanceMinor,
                  earnings.defaultCurrency ?? "USD"
                )
              : "—"
          }
          sub="available to withdraw"
        />
        <KpiCard
          label="Total Bookings"
          value={String(stats.total)}
          sub="all time"
        />
        <KpiCard
          label="Today's Event"
          value={String(stats.todays.length)}
          extra={
            stats.pendingCount > 0 ? (
              <Pill tone="warn">{stats.pendingCount} pending</Pill>
            ) : undefined
          }
        />
        <KpiCard
          label="Upcoming Events"
          value={String(stats.upcoming.length)}
          sub="confirmed & pending"
        />
        <KpiCard label="Followers" value={followers.toLocaleString()} />
        <KpiCard
          label="Rating"
          value={user?.rating_count ? `${user.rating_avg.toFixed(1)}★` : "—"}
          sub={
            user?.rating_count
              ? `${user.rating_count} review${user.rating_count === 1 ? "" : "s"}`
              : "no reviews yet"
          }
        />
      </div>

      <div className="grid grid-cols-[1fr_380px] items-start gap-4 max-xl:grid-cols-1">
        {/* Left column */}
        <div className="flex flex-col gap-4">
          <SectionCard>
            <CardTitle
              action={
                <Link
                  href="/studio/earnings"
                  className="text-xs font-semibold text-studio-link hover:text-studio-linkHover hover:underline"
                >
                  View earnings
                </Link>
              }
            >
              Weekly Earnings
            </CardTitle>
            <WeeklyEarningsChart data={weekly} />
          </SectionCard>

          <SectionCard>
            <CardTitle
              action={
                <Link
                  href="/studio/bookings"
                  className="text-xs font-semibold text-studio-link hover:text-studio-linkHover hover:underline"
                >
                  All bookings
                </Link>
              }
            >
              Upcoming Bookings
            </CardTitle>
            <div className="flex flex-col gap-2.5">
              {bookingsLoading ? (
                <div className="py-6 text-center text-xs text-studio-ink3">
                  Loading bookings…
                </div>
              ) : stats.upcoming.length === 0 ? (
                <EmptyState
                  icon={CalendarCheck}
                  title="No upcoming bookings"
                  detail="New requests from fans will show up here."
                />
              ) : (
                stats.upcoming.slice(0, 3).map((b) => {
                  const { day, month } = fmtDate(b.eventDate);
                  const amount = bookingAmount(b);
                  return (
                    <div
                      key={b.id}
                      className="flex items-center gap-3 rounded-xl border border-studio-line bg-white/[0.03] p-3"
                    >
                      <div className="w-[46px] flex-none rounded-lg border border-studio-line2 bg-studio-surface2 py-1 text-center">
                        <div className="text-[17px] font-extrabold leading-tight tabular-nums">
                          {day}
                        </div>
                        <div className="text-[9.5px] font-extrabold tracking-[0.12em] text-studio-pink">
                          {month}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-bold">
                          {b.eventType}
                          {b.venueName ? ` — ${b.venueName}` : ""}
                        </div>
                        <div className="text-[11.5px] text-studio-ink2">
                          {fmtTime(b.startTime)} · {b.endUserDisplayName}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="text-sm font-extrabold tabular-nums">
                          {amount ? fmtMoney(amount) : "—"}
                        </div>
                        <Pill tone={b.status === "confirmed" ? "good" : "warn"}>
                          {b.status === "confirmed" ? "Confirmed" : "Pending"}
                        </Pill>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </SectionCard>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          <SectionCard>
            <CardTitle>Quick Actions</CardTitle>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/studio/go-live"
                className="flex flex-col gap-2 rounded-xl bg-studio-grad p-3.5 text-left text-[12.5px] font-bold text-white hover:bg-studio-grad-hover"
              >
                <Radio size={18} /> Go Live
              </Link>
              <Link
                href="/studio/profile"
                className="flex flex-col gap-2 rounded-xl border border-studio-line bg-white/[0.03] p-3.5 text-left text-[12.5px] font-bold transition-colors hover:border-studio-violet hover:bg-studio-violet/10"
              >
                <User size={18} className="text-studio-violetB" /> Edit Profile
              </Link>
              <Link
                href="/studio/calendar"
                className="flex flex-col gap-2 rounded-xl border border-studio-line bg-white/[0.03] p-3.5 text-left text-[12.5px] font-bold transition-colors hover:border-studio-violet hover:bg-studio-violet/10"
              >
                <Calendar size={18} className="text-studio-violetB" /> Manage
                Calendar
              </Link>
              <Link
                href="/studio/earnings?withdraw=1"
                className="flex flex-col gap-2 rounded-xl border border-studio-line bg-white/[0.03] p-3.5 text-left text-[12.5px] font-bold transition-colors hover:border-studio-violet hover:bg-studio-violet/10"
              >
                <Wallet size={18} className="text-studio-violetB" /> Withdraw
                Earnings
              </Link>
            </div>
          </SectionCard>

          <SectionCard>
            <CardTitle>Pending Requests</CardTitle>
            <div className="space-y-1">
              {stats.pendingCount === 0 ? (
                <div className="flex gap-3 rounded-xl p-3">
                  <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-xl bg-studio-good/15 text-studio-good">
                    <CalendarCheck size={16} />
                  </span>
                  <div className="min-w-0 flex-1 text-[12.5px]">
                    <b>All caught up</b>
                    <div className="text-[10.5px] text-studio-ink3">
                      No booking requests waiting for review.
                    </div>
                  </div>
                </div>
              ) : (
                bookings
                  .filter((b) => b.status === "pending_dj_review")
                  .slice(0, 3)
                  .map((b) => (
                    <Link
                      key={b.id}
                      href="/studio/bookings"
                      className="flex gap-3 rounded-xl bg-studio-violet/10 p-3 hover:bg-studio-violet/15"
                    >
                      <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-xl bg-studio-violet/15 text-studio-violetB">
                        <CalendarCheck size={16} />
                      </span>
                      <div className="min-w-0 flex-1 text-[12.5px]">
                        <b>New booking request</b> — {b.endUserDisplayName},{" "}
                        {b.eventType}
                        <div className="text-[10.5px] text-studio-ink3">
                          {fmtDate(b.eventDate).month}{" "}
                          {fmtDate(b.eventDate).day} · {fmtTime(b.startTime)}
                        </div>
                      </div>
                      <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-studio-violetB" />
                    </Link>
                  ))
              )}
              {user && !user.is_live ? (
                <div className="flex gap-3 rounded-xl p-3">
                  <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-xl bg-studio-pink/15 text-studio-pink">
                    <Heart size={16} />
                  </span>
                  <div className="min-w-0 flex-1 text-[12.5px]">
                    <b>{followers.toLocaleString()} followers</b> waiting for
                    your next stream
                    <div className="text-[10.5px] text-studio-ink3">
                      Go live to notify them.
                    </div>
                  </div>
                </div>
              ) : null}
              {user?.is_live ? (
                <div className="flex gap-3 rounded-xl bg-studio-live/10 p-3">
                  <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-xl bg-studio-live/15 text-studio-live">
                    <DollarSign size={16} />
                  </span>
                  <div className="min-w-0 flex-1 text-[12.5px]">
                    <b>You&apos;re live right now</b>
                    <div className="text-[10.5px] text-studio-ink3">
                      Head to the Go Live studio to manage your stream.
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard>
            <CardTitle action={<Pill>Last 7 days</Pill>}>
              Performance Overview
            </CardTitle>
            {historyLoading ? (
              <div className="py-6 text-center text-xs text-studio-ink3">
                Loading stream stats…
              </div>
            ) : perf ? (
              perf.map((p) => (
                <div
                  key={p.label}
                  className="flex items-center justify-between border-b border-studio-line py-2 last:border-b-0"
                >
                  <span className="text-xs font-semibold text-studio-ink2">
                    {p.label}
                  </span>
                  <span className="text-[12.5px] font-extrabold tabular-nums">
                    {p.value}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState
                icon={Radio}
                title="No streams yet"
                detail="Go live to see your stream stats here."
              />
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
