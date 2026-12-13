"use client";

import { Landmark, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  CardTitle,
  GlassButton,
  Pill,
  PillTone,
  SectionCard,
} from "@/components/studio/ui";
import { fmtMinor } from "@/lib/studio/earnings";
import { cn } from "@/lib/utils";
import { useCreatePayoutMutation } from "@/store/api";
import { Payout, PayoutStatus, WalletBalance } from "@/types/payments.types";
import { getErrorMessage } from "@/utilities/helpers";

const STATUS_TONE: Record<PayoutStatus, PillTone> = {
  completed: "good",
  pending: "warn",
  failed: "bad",
};

const STATUS_LABEL: Record<PayoutStatus, string> = {
  completed: "Sent",
  pending: "Processing",
  failed: "Failed",
};

const th =
  "border-b border-studio-line2 px-2.5 py-2 text-left text-[10px] font-extrabold uppercase tracking-[0.14em] text-studio-ink3";
const td = "border-b border-studio-line px-2.5 py-2.5";
const inputCls =
  "w-full rounded-xl border border-studio-line bg-studio-surface px-3 py-2 text-[13px] tabular-nums focus:border-studio-violet focus:outline-none disabled:opacity-50";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/* ------------------------------------------------------------------ */

const RESULT_COPY: Record<
  PayoutStatus,
  { box: string; title: string; body: (_p: Payout) => string }
> = {
  completed: {
    box: "border-studio-good/30 bg-studio-good/10 text-studio-good",
    title: "Payout sent",
    body: () =>
      "It's in your Stripe account. Stripe pays your bank on its own schedule — usually 2–7 days.",
  },
  pending: {
    box: "border-studio-warn/30 bg-studio-warn/10 text-studio-warn",
    title: "Processing",
    body: () =>
      "We're finishing this transfer — no need to retry. The status below updates automatically.",
  },
  failed: {
    box: "border-studio-bad/30 bg-studio-bad/10 text-studio-bad",
    title: "Payout failed",
    body: (p) =>
      `${p.failureMessage ?? "Stripe rejected the transfer."} The money is back in your balance.`,
  },
};

/**
 * Shown when a DJ hits Withdraw before Stripe Connect payouts are enabled.
 * `detailsSubmitted` = onboarding done, Stripe still verifying.
 */
export function SetupPayoutsDialog({
  open,
  onClose,
  onSetup,
  detailsSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  onSetup: () => void;
  detailsSubmitted: boolean;
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[150] grid place-items-center bg-black/65 backdrop-blur-sm",
        open ? "" : "hidden"
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close payout setup dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Set up payouts"
        className="relative w-[400px] max-w-[92vw] rounded-2xl border border-studio-line2 bg-studio-surface2 p-5 text-center shadow-2xl"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg text-studio-ink2 hover:bg-white/5"
        >
          <X size={16} />
        </button>
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-studio-violet/15 text-studio-violetB">
          <Landmark size={22} />
        </span>
        <h3 className="mt-3 text-base font-bold">
          {detailsSubmitted
            ? "Payouts aren't enabled yet"
            : "Set up payouts to withdraw"}
        </h3>
        <p className="mt-1.5 text-[12.5px] text-studio-ink2">
          {detailsSubmitted
            ? "Stripe is still verifying your details, or needs a bit more information. Check your payout account to see what's outstanding."
            : "Connect a bank account through Stripe so we can send your earnings. It takes a few minutes."}
        </p>
        <div className="mt-5 flex gap-2.5">
          <GlassButton className="flex-1" onClick={onClose}>
            Not now
          </GlassButton>
          <GlassButton variant="primary" className="flex-1" onClick={onSetup}>
            {detailsSubmitted ? "Check payout account" : "Set up payouts"}
          </GlassButton>
        </div>
      </div>
    </div>
  );
}

/**
 * Withdraw flow per the payouts guide: one Idempotency-Key per deliberate
 * withdrawal (kept across retries of the same request, rotated when the
 * request changes or completes), one currency at a time, "all" omits amount.
 */
export function WithdrawDialog({
  open,
  onClose,
  balances,
  defaultCurrency,
  minPayoutMinor,
  pending,
}: {
  open: boolean;
  onClose: () => void;
  /** Wallet balances with money in them */
  balances: WalletBalance[];
  defaultCurrency: string;
  minPayoutMinor: number;
  /** A payout is still processing — the guide forbids starting another */
  pending: boolean;
}) {
  const [currency, setCurrency] = useState(defaultCurrency);
  const [amount, setAmount] = useState("");
  const [withdrawAll, setWithdrawAll] = useState(false);
  const [result, setResult] = useState<Payout | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    crypto.randomUUID()
  );
  const [createPayout, { isLoading }] = useCreatePayoutMutation();

  // Reusing a key with a different body is a 409, so rotate on any change
  useEffect(() => {
    setIdempotencyKey(crypto.randomUUID());
  }, [currency, amount, withdrawAll]);

  useEffect(() => {
    const has = balances.some((b) => b.currency === currency);
    if (!has && balances[0]) setCurrency(balances[0].currency);
  }, [balances, currency]);

  const balanceMinor =
    balances.find((b) => b.currency === currency)?.availableBalanceMinor ?? 0;
  const amountMinor = withdrawAll
    ? balanceMinor
    : Math.round(Number(amount || 0) * 100);
  const tooSmall = amountMinor < minPayoutMinor;
  const invalid =
    amountMinor <= 0 || tooSmall || amountMinor > balanceMinor || pending;

  const close = () => {
    onClose();
    setResult(null);
    setError(null);
    setAmount("");
    setWithdrawAll(false);
  };

  const submit = async () => {
    setError(null);
    try {
      const res = await createPayout({
        amountMinor: withdrawAll ? undefined : amountMinor,
        currency,
        idempotencyKey,
      }).unwrap();
      setResult(res);
      setIdempotencyKey(crypto.randomUUID());
    } catch (err: unknown) {
      // Keep the same key: retrying this exact request must not double-pay
      setError(
        getErrorMessage(err, {
          fallbackMessage: "Unable to request payout. Please try again.",
        })
      );
    }
  };

  const copy = result ? RESULT_COPY[result.status] : null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[150] grid place-items-center bg-black/65 backdrop-blur-sm",
        open ? "" : "hidden"
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close withdraw dialog"
        onClick={close}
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
              Sent to your Stripe account, then paid to your bank in 2–7 days.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-studio-ink2 hover:bg-white/5"
          >
            <X size={16} />
          </button>
        </div>

        {result && copy ? (
          <div
            role="status"
            className={cn("mt-4 rounded-xl border p-4 text-center", copy.box)}
          >
            <div className="text-sm font-extrabold">
              {copy.title} · {fmtMinor(result.amountMinor, result.currency)}
            </div>
            <p className="mt-1 text-xs text-studio-ink2">{copy.body(result)}</p>
          </div>
        ) : (
          <>
            <div className="mt-4 rounded-xl border border-studio-violet/30 bg-studio-violet/10 p-4 text-center">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-studio-ink3">
                Available
              </div>
              <div className="text-[28px] font-extrabold tabular-nums">
                {fmtMinor(balanceMinor, currency)}
              </div>
            </div>

            {pending ? (
              <p className="mt-3 rounded-lg border border-studio-warn/30 bg-studio-warn/10 p-2.5 text-xs font-semibold text-studio-warn">
                A payout is still processing. You can withdraw again once it
                finishes.
              </p>
            ) : null}

            {balances.length > 1 ? (
              <label
                htmlFor="withdraw-currency"
                className="mt-4 flex flex-col gap-1.5"
              >
                <span className="text-xs font-bold text-studio-ink2">
                  Currency
                </span>
                <select
                  id="withdraw-currency"
                  className={inputCls}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  {balances.map((b) => (
                    <option key={b.currency} value={b.currency}>
                      {b.currency.toUpperCase()} ·{" "}
                      {fmtMinor(b.availableBalanceMinor, b.currency)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <label
              htmlFor="withdraw-amount"
              className="mt-4 flex flex-col gap-1.5"
            >
              <span className="flex items-center text-xs font-bold text-studio-ink2">
                Amount
                <button
                  type="button"
                  onClick={() => setWithdrawAll((v) => !v)}
                  className={cn(
                    "ml-auto rounded-md px-2 py-0.5 text-[11px] font-bold",
                    withdrawAll
                      ? "bg-studio-violet/20 text-studio-violetB"
                      : "text-studio-link hover:underline"
                  )}
                >
                  {withdrawAll ? "Withdrawing all" : "Withdraw all"}
                </button>
              </span>
              <input
                id="withdraw-amount"
                type="number"
                min={Math.max(minPayoutMinor, 1) / 100}
                max={balanceMinor / 100}
                step="0.01"
                placeholder={(balanceMinor / 100).toFixed(2)}
                disabled={withdrawAll}
                value={withdrawAll ? (balanceMinor / 100).toFixed(2) : amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputCls}
              />
            </label>
            <p
              className={cn(
                "mt-1.5 text-[11.5px]",
                amountMinor > 0 && tooSmall
                  ? "font-semibold text-studio-warn"
                  : "text-studio-ink3"
              )}
            >
              Minimum payout {fmtMinor(minPayoutMinor, currency)}
            </p>
            {error ? (
              <p
                role="alert"
                className="mt-2 text-xs font-semibold text-studio-bad"
              >
                {error}
              </p>
            ) : null}
          </>
        )}

        <div className="mt-4 flex gap-2.5">
          <GlassButton className="flex-1" onClick={close}>
            {result ? "Done" : "Cancel"}
          </GlassButton>
          {!result ? (
            <GlassButton
              variant="primary"
              className="flex-1"
              disabled={isLoading || invalid}
              onClick={submit}
            >
              {isLoading
                ? "Requesting…"
                : `Withdraw ${fmtMinor(amountMinor, currency)}`}
            </GlassButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function PayoutHistory({
  payouts,
  loading,
}: {
  payouts: Payout[];
  loading: boolean;
}) {
  const rows = useMemo(
    () =>
      [...payouts].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [payouts]
  );

  return (
    <SectionCard className="mt-4">
      <CardTitle>Payout History</CardTitle>
      {rows.length === 0 ? (
        <div className="py-6 text-center text-xs text-studio-ink3">
          {loading ? "Loading…" : "No payouts yet."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-[12.5px]">
            <thead>
              <tr>
                <th className={th}>Requested</th>
                <th className={th}>Amount</th>
                <th className={th}>Status</th>
                <th className={th}>Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className={cn(td, "tabular-nums")}>
                    {fmtDate(p.createdAt)}
                  </td>
                  <td className={cn(td, "font-bold tabular-nums")}>
                    {fmtMinor(p.amountMinor, p.currency)}
                  </td>
                  <td className={td}>
                    <Pill tone={STATUS_TONE[p.status]}>
                      {STATUS_LABEL[p.status]}
                    </Pill>
                  </td>
                  <td className={cn(td, "text-studio-ink2")}>
                    {(() => {
                      if (p.status === "failed") {
                        return p.failureMessage ?? "Returned to balance";
                      }
                      if (p.completedAt) {
                        return `Sent ${fmtDate(p.completedAt)}`;
                      }
                      return "In progress";
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
