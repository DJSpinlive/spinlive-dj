"use client";

import { Pill, PillTone } from "@/components/studio/ui";
import {
  fmtMinor,
  STATUS_LABEL,
  txAmountMinor,
  TYPE_LABEL,
} from "@/lib/studio/earnings";
import {
  Transaction,
  TransactionStatus,
  TransactionType,
} from "@/types/payments.types";

const TYPE_TONE: Record<TransactionType, PillTone> = {
  booking: "violet",
  tip: "good",
  refund: "muted",
};

const STATUS_TONE: Record<TransactionStatus, PillTone> = {
  succeeded: "good",
  processing: "warn",
  requires_payment_method: "warn",
  failed: "bad",
  canceled: "bad",
};

const th =
  "border-b border-studio-line2 px-2.5 py-2 text-left text-[10px] font-extrabold uppercase tracking-[0.14em] text-studio-ink3";
const td = "border-b border-studio-line px-2.5 py-2.5";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function TransactionsTable({
  rows,
  loading = false,
}: {
  rows: Transaction[];
  loading?: boolean;
}) {
  return (
    <div className="studio-scroll overflow-x-auto">
      <table className="w-full border-collapse text-[12.5px]">
        <thead>
          <tr>
            <th className={th}>ID</th>
            <th className={th}>Date</th>
            <th className={th}>Type</th>
            <th className={th}>Status</th>
            <th className={`${th} text-right`}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="py-8 text-center text-xs text-studio-ink3"
              >
                {loading
                  ? "Loading transactions…"
                  : "No transactions match these filters."}
              </td>
            </tr>
          ) : (
            rows.map((tx) => {
              const amount = txAmountMinor(tx);
              return (
                <tr key={tx.id} className="hover:bg-white/[0.03]">
                  <td
                    className={`${td} font-semibold tabular-nums`}
                    title={tx.id}
                  >
                    {tx.id.slice(0, 8)}
                  </td>
                  <td className={`${td} tabular-nums text-studio-ink2`}>
                    {fmtDate(tx.createdAt)}
                  </td>
                  <td className={td}>
                    <Pill tone={TYPE_TONE[tx.type]}>{TYPE_LABEL[tx.type]}</Pill>
                  </td>
                  <td className={td}>
                    <Pill tone={STATUS_TONE[tx.status]}>
                      {STATUS_LABEL[tx.status]}
                    </Pill>
                  </td>
                  <td
                    className={`${td} text-right font-extrabold tabular-nums ${amount < 0 ? "text-studio-ink2" : ""}`}
                  >
                    {amount < 0 ? "−" : ""}
                    {fmtMinor(Math.abs(amount), tx.currency)}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
