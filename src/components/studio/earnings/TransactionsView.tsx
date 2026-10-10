"use client";

import { ChevronLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import TransactionsTable from "@/components/studio/earnings/TransactionsTable";
import { GlassButton, SectionCard } from "@/components/studio/ui";
import { Transaction, transactions, TransactionType } from "@/lib/studio/data";
import {
  exportTransactionsCsv,
  exportTransactionsXlsx,
} from "@/lib/studio/earnings";

const TYPES: TransactionType[] = [
  "Booking",
  "Tip",
  "Song request",
  "Withdrawal",
];
const STATUSES: Transaction["status"][] = ["completed", "pending", "failed"];
const PAGE_SIZE = 25;

const selectCls =
  "rounded-lg border border-studio-line bg-studio-surface px-2.5 py-1.5 text-xs font-semibold text-studio-ink focus:border-studio-violet focus:outline-none";

export default function TransactionsView() {
  const [type, setType] = useState<TransactionType | "all">("all");
  const [status, setStatus] = useState<Transaction["status"] | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState(false);

  const rows = useMemo(
    () =>
      transactions.filter(
        (t) =>
          (type === "all" || t.type === type) &&
          (status === "all" || t.status === status) &&
          (!from || t.date >= from) &&
          (!to || t.date <= to)
      ),
    [type, status, from, to]
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const fileName = `spinlive-transactions-${new Date().toISOString().slice(0, 10)}`;

  const onXlsx = async () => {
    setExporting(true);
    try {
      await exportTransactionsXlsx(rows, fileName);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <Link
        href="/studio/earnings"
        className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-studio-link hover:text-studio-linkHover"
      >
        <ChevronLeft size={14} /> Earnings
      </Link>
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">Transactions</h1>
          <p className="mt-0.5 text-[13px] text-studio-ink2">
            Every booking, tip, song request and withdrawal.
          </p>
        </div>
        <div className="ml-auto flex gap-2.5">
          <GlassButton
            disabled={rows.length === 0}
            onClick={() => exportTransactionsCsv(rows, fileName)}
          >
            <Download size={14} /> Export CSV
          </GlassButton>
          <GlassButton
            variant="primary"
            disabled={rows.length === 0 || exporting}
            onClick={onXlsx}
          >
            {exporting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            Export XLSX
          </GlassButton>
        </div>
      </div>

      <SectionCard>
        <div className="mb-3.5 flex flex-wrap items-center gap-2">
          <select
            aria-label="Transaction type"
            className={selectCls}
            value={type}
            onChange={(e) => {
              setType(e.target.value as TransactionType | "all");
              setPage(0);
            }}
          >
            <option value="all">All types</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            aria-label="Status"
            className={`${selectCls} capitalize`}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as Transaction["status"] | "all");
              setPage(0);
            }}
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="date"
            aria-label="From date"
            className={selectCls}
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(0);
            }}
          />
          <span className="text-xs text-studio-ink3">to</span>
          <input
            type="date"
            aria-label="To date"
            className={selectCls}
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(0);
            }}
          />
          <span className="ml-auto text-xs font-semibold text-studio-ink3">
            {rows.length.toLocaleString()} transactions
          </span>
        </div>

        <TransactionsTable
          rows={rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)}
        />

        {pages > 1 ? (
          <div className="mt-3.5 flex items-center justify-end gap-2.5 text-xs font-semibold text-studio-ink2">
            <GlassButton
              className="!px-3 !py-1.5 text-xs"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
            >
              Previous
            </GlassButton>
            Page {current + 1} of {pages}
            <GlassButton
              className="!px-3 !py-1.5 text-xs"
              disabled={current >= pages - 1}
              onClick={() => setPage(current + 1)}
            >
              Next
            </GlassButton>
          </div>
        ) : null}
      </SectionCard>
    </div>
  );
}
