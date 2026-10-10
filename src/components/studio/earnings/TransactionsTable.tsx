"use client";

import { Pill, PillTone } from "@/components/studio/ui";
import { Transaction, TransactionType } from "@/lib/studio/data";

const TYPE_TONE: Record<TransactionType, PillTone> = {
  Booking: "violet",
  Tip: "good",
  "Song request": "info",
  Withdrawal: "muted",
};

const STATUS_TONE: Record<Transaction["status"], PillTone> = {
  completed: "good",
  pending: "warn",
  failed: "bad",
};

const th =
  "border-b border-studio-line2 px-2.5 py-2 text-left text-[10px] font-extrabold uppercase tracking-[0.14em] text-studio-ink3";
const td = "border-b border-studio-line px-2.5 py-2.5";

function fmtDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function TransactionsTable({ rows }: { rows: Transaction[] }) {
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
                No transactions match these filters.
              </td>
            </tr>
          ) : (
            rows.map((tx) => (
              <tr key={tx.id} className="hover:bg-white/[0.03]">
                <td className={`${td} font-semibold tabular-nums`}>{tx.id}</td>
                <td className={`${td} tabular-nums text-studio-ink2`}>
                  {fmtDate(tx.date)}
                </td>
                <td className={td}>
                  <Pill tone={TYPE_TONE[tx.type]}>{tx.type}</Pill>
                </td>
                <td className={td}>
                  <Pill tone={STATUS_TONE[tx.status]} className="capitalize">
                    {tx.status}
                  </Pill>
                </td>
                <td
                  className={`${td} text-right font-extrabold tabular-nums ${tx.type === "Withdrawal" ? "text-studio-ink2" : ""}`}
                >
                  {tx.type === "Withdrawal" ? "−" : ""}$
                  {tx.amount.toLocaleString()}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
