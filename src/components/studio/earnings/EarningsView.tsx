"use client";

import { ArrowDownToLine, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import {
  MonthlyComparisonChart,
  RevenueTrendChart,
  SourceDonut,
} from "@/components/studio/charts";
import TransactionsTable from "@/components/studio/earnings/TransactionsTable";
import {
  CardTitle,
  GlassButton,
  KpiCard,
  SectionCard,
} from "@/components/studio/ui";
import { EVENT_TYPES, kpis, transactions } from "@/lib/studio/data";
import {
  Granularity,
  RevenueFilters,
  revenueSeries,
} from "@/lib/studio/earnings";
import { cn } from "@/lib/utils";
import { useGetUserQuery } from "@/store/api";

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

export default function EarningsView() {
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [amount, setAmount] = useState(String(kpis.balance));
  const [confirmed, setConfirmed] = useState(false);
  const [filters, setFilters] = useState<RevenueFilters>({
    granularity: "month",
    source: "all",
    eventType: "all",
  });
  const trend = useMemo(() => revenueSeries(transactions, filters), [filters]);
  const { data: user } = useGetUserQuery();
  const kycBlocked = !!user && !user.kyc_verified;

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
          <GlassButton
            variant="primary"
            disabled={kycBlocked}
            onClick={() => setWithdrawOpen(true)}
          >
            <ArrowDownToLine size={15} /> Withdraw Funds
          </GlassButton>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-5 gap-3.5 max-xl:grid-cols-3 max-md:grid-cols-2">
        <KpiCard
          hero
          label="Total Earnings"
          value={`$${kpis.totalEarnings.toLocaleString()}`}
          delta="+12.4%"
          deltaUp
          sub="vs last month"
        />
        <KpiCard
          label="Balance"
          value={`$${kpis.balance.toLocaleString()}`}
          sub={kycBlocked ? "complete KYC to withdraw" : "available now"}
        />
        <KpiCard
          label="Pending Payouts"
          value={`$${kpis.pendingPayout.toLocaleString()}`}
          sub="arrives Mon, Jul 7"
        />
        <KpiCard
          label="Tips"
          value={`$${kpis.tipsTotal.toLocaleString()}`}
          delta="+31%"
          deltaUp
          sub="this quarter"
        />
        <KpiCard
          label="Booking Revenue"
          value={`$${kpis.bookingRevenue.toLocaleString()}`}
          delta="+9%"
          deltaUp
          sub="this quarter"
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
                    onClick={() =>
                      setFilters((f) => ({ ...f, granularity: g.key }))
                    }
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-bold",
                      filters.granularity === g.key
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
                value={filters.source}
                onChange={(e) => {
                  const source = e.target.value as RevenueFilters["source"];
                  setFilters((f) => ({
                    ...f,
                    source,
                    eventType:
                      source === "all" || source === "Booking"
                        ? f.eventType
                        : "all",
                  }));
                }}
              >
                <option value="all">All sources</option>
                <option value="Booking">Bookings</option>
                <option value="Tip">Tips</option>
                <option value="Song request">Song requests</option>
              </select>
              <select
                aria-label="Event type"
                className={selectCls}
                value={filters.eventType}
                disabled={
                  filters.source !== "all" && filters.source !== "Booking"
                }
                onChange={(e) =>
                  setFilters((f) => ({ ...f, eventType: e.target.value }))
                }
              >
                <option value="all">All event types</option>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          }
        >
          Revenue Trend{" "}
          <span className="text-[11.5px] font-semibold text-studio-ink3">
            · {RANGE_LABEL[filters.granularity]}
          </span>
        </CardTitle>
        <RevenueTrendChart data={trend} />
      </SectionCard>

      <div className="mb-4 grid grid-cols-2 gap-4 max-xl:grid-cols-1">
        <SectionCard>
          <CardTitle>Earnings by Source</CardTitle>
          <SourceDonut />
        </SectionCard>
        <SectionCard>
          <CardTitle>Monthly Comparison</CardTitle>
          <MonthlyComparisonChart />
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
        <TransactionsTable rows={transactions.slice(0, 8)} />
      </SectionCard>

      {/* ---------- Withdraw modal ---------- */}
      <div
        className={cn(
          "fixed inset-0 z-[150] grid place-items-center bg-black/65 backdrop-blur-sm",
          withdrawOpen ? "" : "hidden"
        )}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close withdraw dialog"
          onClick={() => setWithdrawOpen(false)}
          className="absolute inset-0 cursor-default"
        />
        <div
          role="dialog"
          aria-label="Withdraw funds"
          className="relative w-[420px] max-w-[92vw] rounded-2xl border border-studio-line2 bg-studio-surface2 p-5 shadow-2xl"
        >
          <div className="flex items-start">
            <div>
              <h3 className="text-base font-bold">Withdraw Funds</h3>
              <p className="mt-0.5 text-[12.5px] text-studio-ink2">
                Transfers arrive in your bank account in 1–2 business days.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => {
                setWithdrawOpen(false);
                setConfirmed(false);
              }}
              className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-studio-ink2 hover:bg-white/5"
            >
              <X size={16} />
            </button>
          </div>

          {confirmed ? (
            <div className="mt-4 rounded-xl border border-studio-good/30 bg-studio-good/10 p-4 text-center">
              <div className="text-lg font-extrabold text-studio-good">
                ${Number(amount).toLocaleString()} on the way
              </div>
              <p className="mt-1 text-xs text-studio-ink2">
                Sent to Chase •••• 4821. We&apos;ll notify you when it lands.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-4 rounded-xl border border-studio-violet/30 bg-studio-violet/10 p-4 text-center">
                <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-studio-ink3">
                  Balance
                </div>
                <div className="text-[28px] font-extrabold tabular-nums">
                  ${kpis.balance.toLocaleString()}
                </div>
              </div>
              <label
                htmlFor="withdraw-amount"
                className="mt-4 flex flex-col gap-1.5"
              >
                <span className="text-xs font-bold text-studio-ink2">
                  Amount
                </span>
                <input
                  id="withdraw-amount"
                  type="number"
                  max={kpis.balance}
                  min={10}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-studio-line bg-studio-surface px-3 py-2 text-[13px] tabular-nums focus:border-studio-violet focus:outline-none"
                />
              </label>
              <div className="mt-2 flex justify-between text-[12.5px]">
                <span className="text-studio-ink2">Destination</span>
                <span className="font-bold">Chase •••• 4821</span>
              </div>
            </>
          )}

          <div className="mt-4 flex gap-2.5">
            <GlassButton
              className="flex-1"
              onClick={() => {
                setWithdrawOpen(false);
                setConfirmed(false);
              }}
            >
              {confirmed ? "Done" : "Cancel"}
            </GlassButton>
            {!confirmed ? (
              <GlassButton
                variant="primary"
                className="flex-1"
                disabled={
                  !amount ||
                  Number(amount) <= 0 ||
                  Number(amount) > kpis.balance
                }
                onClick={() => setConfirmed(true)}
              >
                Withdraw ${Number(amount || 0).toLocaleString()}
              </GlassButton>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
