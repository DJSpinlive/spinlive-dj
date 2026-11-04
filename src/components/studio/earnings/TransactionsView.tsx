"use client";

import { ChevronLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import TransactionsTable from "@/components/studio/earnings/TransactionsTable";
import { GlassButton, Micro, SectionCard } from "@/components/studio/ui";
import {
  dayBoundIso,
  downloadCsv,
  exportTransactionsXlsx,
  STATUS_LABEL,
  TYPE_LABEL,
} from "@/lib/studio/earnings";
import {
  useExportEarningsCsvMutation,
  useGetEarningsTransactionsQuery,
  useLazyGetEarningsTransactionsQuery,
} from "@/store/api";
import {
  TransactionFilters,
  TransactionStatus,
  TransactionType,
} from "@/types/payments.types";

const TYPES = Object.keys(TYPE_LABEL) as TransactionType[];
const STATUSES = Object.keys(STATUS_LABEL) as TransactionStatus[];
const PAGE_SIZE = 25;
/** Upper bound for a client-built XLSX; CSV is generated server-side. */
const XLSX_MAX_ROWS = 5000;

const selectCls =
  "rounded-lg border border-studio-line bg-studio-surface px-2.5 py-1.5 text-xs font-semibold text-studio-ink focus:border-studio-violet focus:outline-none";

export default function TransactionsView() {
  const [type, setType] = useState<TransactionType | "all">("all");
  const [status, setStatus] = useState<TransactionStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const filters = useMemo<TransactionFilters>(
    () => ({
      type: type === "all" ? undefined : type,
      status: status === "all" ? undefined : status,
      from: dayBoundIso(from),
      to: dayBoundIso(to, true),
    }),
    [type, status, from, to]
  );

  const { data, isFetching, isError } = useGetEarningsTransactionsQuery({
    ...filters,
    page,
    size: PAGE_SIZE,
  });
  const [exportCsv, { isLoading: exportingCsv }] =
    useExportEarningsCsvMutation();
  const [fetchAll] = useLazyGetEarningsTransactionsQuery();

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const fileName = `spinlive-transactions-${new Date().toISOString().slice(0, 10)}`;

  const onCsv = async () => {
    setExportError(null);
    try {
      downloadCsv(await exportCsv(filters).unwrap(), fileName);
    } catch {
      setExportError("CSV export failed. Please try again.");
    }
  };

  const onXlsx = async () => {
    setExportError(null);
    setExporting(true);
    try {
      const all = await fetchAll({
        ...filters,
        page: 0,
        size: XLSX_MAX_ROWS,
      }).unwrap();
      await exportTransactionsXlsx(all.items, fileName);
    } catch {
      setExportError("XLSX export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const resetPage = () => setPage(0);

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
            Every booking, tip and refund.
          </p>
        </div>
        <div className="ml-auto flex gap-2.5">
          <GlassButton disabled={total === 0 || exportingCsv} onClick={onCsv}>
            {exportingCsv ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            Export CSV
          </GlassButton>
          <GlassButton
            variant="primary"
            disabled={total === 0 || exporting}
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
              resetPage();
            }}
          >
            <option value="all">All types</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABEL[t]}
              </option>
            ))}
          </select>
          <select
            aria-label="Status"
            className={selectCls}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as TransactionStatus | "all");
              resetPage();
            }}
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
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
              resetPage();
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
              resetPage();
            }}
          />
          <span className="ml-auto text-xs font-semibold text-studio-ink3">
            {total.toLocaleString()} transactions
          </span>
        </div>

        {isError ? (
          <Micro className="mb-2">Could not load transactions.</Micro>
        ) : null}
        {exportError ? <Micro className="mb-2">{exportError}</Micro> : null}

        <TransactionsTable rows={rows} loading={isFetching} />

        {pages > 1 ? (
          <div className="mt-3.5 flex items-center justify-end gap-2.5 text-xs font-semibold text-studio-ink2">
            <GlassButton
              className="!px-3 !py-1.5 text-xs"
              disabled={page === 0 || isFetching}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </GlassButton>
            Page {page + 1} of {pages}
            <GlassButton
              className="!px-3 !py-1.5 text-xs"
              disabled={page >= pages - 1 || isFetching}
              onClick={() => setPage(page + 1)}
            >
              Next
            </GlassButton>
          </div>
        ) : null}
      </SectionCard>
    </div>
  );
}
