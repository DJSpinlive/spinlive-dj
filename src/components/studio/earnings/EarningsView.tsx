"use client";

import { ArrowDownToLine } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";

import {
  MonthlyComparisonChart,
  RevenueTrendChart,
  SourceDonut,
} from "@/components/studio/charts";
import {
  PayoutHistory,
  WithdrawDialog,
} from "@/components/studio/earnings/Payouts";
import TransactionsTable from "@/components/studio/earnings/TransactionsTable";
import {
  CardTitle,
  GlassButton,
  KpiCard,
  SectionCard,
} from "@/components/studio/ui";
import {
  fillTrend,
  fmtMinor,
  Granularity,
  localTimezone,
  trendFrom,
} from "@/lib/studio/earnings";
import { cn } from "@/lib/utils";
import {
  useGetConnectStatusQuery,
  useGetEarningsQuery,
  useGetEarningsTransactionsQuery,
  useGetEarningsTrendQuery,
  useGetPayoutsQuery,
  useGetWalletQuery,
} from "@/store/api";
import { EarningsTrendPoint, TransactionType } from "@/types/payments.types";

const GRANULARITIES: { key: Granularity; label: string }[] = [
  { key: "month", label: "Month" },
  { key: "week", label: "Week" },
  { key: "day", label: "Day" },
];

const RANGE_LABEL: Record<Granularity, string> = {
  month: "last 12 months",
  week: "last 12 weeks",
  day: "last 30 days",
};

const selectCls =
  "rounded-lg border border-studio-line bg-studio-surface px-2.5 py-1.5 text-xs font-semibold text-studio-ink focus:border-studio-violet focus:outline-none disabled:opacity-50";

function WithdrawParamListener({ onOpen }: { onOpen: () => void }) {
  const params = useSearchParams();
  useEffect(() => {
    if (params.get("withdraw") === "1") onOpen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);
  return null;
}

const TZ = localTimezone();
/** 6 months shown + the same 6 months a year earlier. */
const COMPARE_MONTHS = 18;

const sumNet = (pts: EarningsTrendPoint[]) =>
  pts.reduce((s, p) => s + p.netMinor, 0) / 100;

export default function EarningsView() {
  const router = useRouter();
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [granularity, setGranularity] = useState<Granularity>("month");
  const [source, setSource] = useState<TransactionType | "all">("all");

  const { data: earnings, refetch: refetchEarnings } = useGetEarningsQuery();
  const { data: connect } = useGetConnectStatusQuery();
  const { data: wallet, refetch: refetchWallet } = useGetWalletQuery();
  const [pollPayouts, setPollPayouts] = useState(false);
  // Poll while a payout is "pending" so Processing resolves on its own
  const { data: payoutList, isLoading: payoutsLoading } = useGetPayoutsQuery(
    undefined,
    { pollingInterval: pollPayouts ? 5000 : 0 }
  );
  // Memoised so the "from" arg (and so the cache key) is stable across renders.
  const ranges = useMemo(
    () => ({
      trend: trendFrom(granularity),
      year: trendFrom("month"),
      compare: trendFrom("month", COMPARE_MONTHS),
    }),
    [granularity]
  );
  const { data: trendPoints = [], isFetching: trendLoading } =
    useGetEarningsTrendQuery({
      groupBy: granularity,
      type: source === "all" ? undefined : source,
      from: ranges.trend,
      timezone: TZ,
    });
  const { data: bookingYear = [] } = useGetEarningsTrendQuery({
    groupBy: "month",
    type: "booking",
    from: ranges.year,
    timezone: TZ,
  });
  const { data: tipYear = [] } = useGetEarningsTrendQuery({
    groupBy: "month",
    type: "tip",
    from: ranges.year,
    timezone: TZ,
  });
  const { data: compareRaw = [] } = useGetEarningsTrendQuery({
    groupBy: "month",
    from: ranges.compare,
    timezone: TZ,
  });
  const { data: recent, isFetching: recentLoading } =
    useGetEarningsTransactionsQuery({ page: 0, size: 8 });

  const trend = useMemo(
    () => fillTrend(trendPoints, granularity),
    [trendPoints, granularity]
  );
  const sources = useMemo(
    () => [
      { name: "Bookings", value: sumNet(bookingYear) },
      { name: "Tips", value: sumNet(tipYear) },
    ],
    [bookingYear, tipYear]
  );
  const comparison = useMemo(() => {
    const series = fillTrend(compareRaw, "month", COMPARE_MONTHS);
    return series.slice(-6).map((p, i) => ({
      month: p.label,
      thisYear: p.revenue,
      lastYear: series[i].revenue,
    }));
  }, [compareRaw]);

  const currency = (
    connect?.defaultCurrency ??
    earnings?.defaultCurrency ??
    "USD"
  ).toUpperCase();
  const balances = (wallet?.balances ?? earnings?.walletBalances ?? []).map(
    (b) => ({ ...b, currency: b.currency.toUpperCase() })
  );
  const funded = balances.filter((b) => b.availableBalanceMinor > 0);
  const balanceMinor =
    balances.find((b) => b.currency === currency)?.availableBalanceMinor ??
    earnings?.availableBalanceMinor ??
    0;
  const otherBalances = funded.filter((b) => b.currency !== currency);
  const money = (minor?: number) =>
    earnings ? fmtMinor(minor ?? 0, currency) : "—";
  // Withdraw needs finished Stripe Connect onboarding (server re-checks)
  const payoutEligible = connect?.payoutEligible ?? false;
  const pendingPayouts = (payoutList?.payouts ?? []).filter(
    (p) => p.status === "pending"
  );
  const hasPending = pendingPayouts.length > 0;

  // ?withdraw=1 from the dashboard: not set up yet → onboarding instead
  useEffect(() => {
    if (withdrawOpen && connect && !connect.payoutEligible) {
      setWithdrawOpen(false);
      router.push("/studio/settings?section=bank");
    }
  }, [withdrawOpen, connect, router]);

  useEffect(() => setPollPayouts(hasPending), [hasPending]);

  // A pending payout settling (esp. failing → refund) moves the balance
  const hadPending = useRef(false);
  useEffect(() => {
    if (hadPending.current && !hasPending) {
      refetchWallet();
      refetchEarnings();
    }
    hadPending.current = hasPending;
  }, [hasPending, refetchWallet, refetchEarnings]);

  const balanceSub = (() => {
    if (connect && !payoutEligible) return "set up payouts to withdraw";
    if (hasPending) {
      const minor = pendingPayouts.reduce((t, p) => t + p.amountMinor, 0);
      return `${fmtMinor(minor, pendingPayouts[0].currency)} processing`;
    }
    if (otherBalances.length) {
      return `+ ${otherBalances
        .map((b) => fmtMinor(b.availableBalanceMinor, b.currency))
        .join(", ")}`;
    }
    return "available now";
  })();

  return (
    <div>
      <Suspense fallback={null}>
        <WithdrawParamListener onOpen={() => setWithdrawOpen(true)} />
      </Suspense>

      <div className="mb-5 flex flex-wrap items-end gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">Earnings</h1>
          <p className="mt-0.5 text-[13px] text-studio-ink2">
            Revenue across bookings, tips and song requests. Payouts go to your
            bank account.
          </p>
        </div>
        <div className="ml-auto">
          {connect && !payoutEligible ? (
            <GlassButton
              variant="primary"
              onClick={() => router.push("/studio/settings?section=bank")}
            >
              <ArrowDownToLine size={15} /> Set up payouts
            </GlassButton>
          ) : (
            <GlassButton
              variant="primary"
              disabled={!payoutEligible || funded.length === 0}
              onClick={() => setWithdrawOpen(true)}
            >
              <ArrowDownToLine size={15} /> Withdraw Funds
            </GlassButton>
          )}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-3.5 max-xl:grid-cols-2">
        <KpiCard
          hero
          label="Total Earnings"
          value={money(earnings?.totalEarnedMinor)}
          sub="all time"
        />
        <KpiCard label="Balance" value={money(balanceMinor)} sub={balanceSub} />
        <KpiCard
          label="Paid Out"
          value={money(earnings?.totalPaidOutMinor)}
          sub="all time"
        />
        <KpiCard
          label="Tips"
          value={(earnings?.tipsSucceededCount ?? 0).toLocaleString()}
          sub="received"
        />
      </div>

      <SectionCard className="mb-4">
        <CardTitle
          className="flex-wrap"
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-0.5 rounded-xl border border-studio-line bg-white/[0.03] p-0.5">
                {GRANULARITIES.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setGranularity(g.key)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-bold",
                      granularity === g.key
                        ? "bg-studio-surface2 text-studio-ink shadow"
                        : "text-studio-ink2 hover:text-studio-ink"
                    )}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <select
                aria-label="Revenue source"
                className={selectCls}
                value={source}
                onChange={(e) =>
                  setSource(e.target.value as TransactionType | "all")
                }
              >
                <option value="all">All sources</option>
                <option value="booking">Bookings</option>
                <option value="tip">Tips</option>
              </select>
            </div>
          }
        >
          Revenue Trend{" "}
          <span className="text-[11.5px] font-semibold text-studio-ink3">
            · {RANGE_LABEL[granularity]}
            {trendLoading ? " · loading…" : ""}
          </span>
        </CardTitle>
        <RevenueTrendChart data={trend} />
      </SectionCard>

      <div className="mb-4 grid grid-cols-2 gap-4 max-xl:grid-cols-1">
        <SectionCard>
          <CardTitle>
            Earnings by Source{" "}
            <span className="text-[11.5px] font-semibold text-studio-ink3">
              · last 12 months
            </span>
          </CardTitle>
          <SourceDonut data={sources} />
        </SectionCard>
        <SectionCard>
          <CardTitle>Monthly Comparison</CardTitle>
          <MonthlyComparisonChart data={comparison} />
        </SectionCard>
      </div>

      <SectionCard>
        <CardTitle
          action={
            <Link
              href="/studio/earnings/transactions"
              className="text-xs font-semibold text-studio-link hover:text-studio-linkHover hover:underline"
            >
              View all transactions
            </Link>
          }
        >
          Recent Transactions
        </CardTitle>
        <TransactionsTable rows={recent?.items ?? []} loading={recentLoading} />
      </SectionCard>

      <PayoutHistory
        payouts={payoutList?.payouts ?? []}
        loading={payoutsLoading}
      />

      <WithdrawDialog
        open={withdrawOpen && payoutEligible}
        onClose={() => setWithdrawOpen(false)}
        balances={funded}
        defaultCurrency={currency}
        minPayoutMinor={payoutList?.minPayoutMinor ?? 1000}
        pending={hasPending}
      />
    </div>
  );
}
