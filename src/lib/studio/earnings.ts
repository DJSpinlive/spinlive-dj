import {
  EarningsTrendPoint,
  Transaction,
  TransactionStatus,
  TransactionType,
  TrendGroupBy,
} from "@/types/payments.types";

export type Granularity = TrendGroupBy;

export interface RevenuePoint {
  label: string;
  revenue: number;
}

export const TYPE_LABEL: Record<TransactionType, string> = {
  booking: "Booking",
  tip: "Tip",
  refund: "Refund",
};

export const STATUS_LABEL: Record<TransactionStatus, string> = {
  succeeded: "Completed",
  processing: "Processing",
  requires_payment_method: "Pending",
  failed: "Failed",
  canceled: "Canceled",
};

/** Viewer's IANA zone so day/week buckets match their calendar. */
export function localTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

/** Minor units (cents) → "$1,234.50". */
export function fmtMinor(minor: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(minor / 100);
  } catch {
    return `$${(minor / 100).toLocaleString()}`;
  }
}

/** Signed amount the DJ actually received; refunds count against them. */
export function txAmountMinor(t: Transaction): number {
  const v = t.netToDjMinor ?? t.amountMinor;
  return t.type === "refund" ? -Math.abs(v) : v;
}

/** YYYY-MM-DD (local) → ISO date-time at local start/end of that day. */
export function dayBoundIso(date: string, end = false): string | undefined {
  if (!date) return undefined;
  return new Date(`${date}T${end ? "23:59:59.999" : "00:00:00"}`).toISOString();
}

/* ---------- Trend buckets ---------- */

const BUCKETS: Record<Granularity, number> = { month: 12, week: 12, day: 30 };

function toIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function bucketStart(d: Date, g: Granularity): Date {
  const out = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (g === "month") out.setDate(1);
  if (g === "week") out.setDate(out.getDate() - out.getDay());
  return out;
}

function stepBack(d: Date, g: Granularity, n: number): Date {
  const out = new Date(d);
  if (g === "month") out.setMonth(out.getMonth() - n, 1);
  else out.setDate(out.getDate() - n * (g === "week" ? 7 : 1));
  return out;
}

function labelOf(d: Date, g: Granularity): string {
  return g === "month"
    ? d.toLocaleDateString("en-US", { month: "short" })
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Bucket starts (oldest first) for the last `count` periods. */
export function trendKeys(g: Granularity, count = BUCKETS[g]): Date[] {
  const current = bucketStart(new Date(), g);
  return Array.from({ length: count }, (_, i) =>
    stepBack(current, g, count - 1 - i)
  );
}

/** ISO date-time to request the trend from, covering `trendKeys(g, count)`. */
export function trendFrom(g: Granularity, count = BUCKETS[g]): string {
  return trendKeys(g, count)[0].toISOString();
}

/**
 * Map API points onto a gap-free series. Points are re-bucketed locally so a
 * Monday-start backend week still lands on the matching local week.
 */
export function fillTrend(
  points: EarningsTrendPoint[],
  g: Granularity,
  count = BUCKETS[g]
): RevenuePoint[] {
  const keys = trendKeys(g, count);
  const totals = new Map(keys.map((k) => [toIso(k), 0]));
  points.forEach((p) => {
    const key = toIso(bucketStart(new Date(`${p.bucketStart}T00:00:00`), g));
    if (totals.has(key)) {
      totals.set(key, (totals.get(key) ?? 0) + p.netMinor / 100);
    }
  });
  return keys.map((k) => ({
    label: labelOf(k, g),
    revenue: Math.round((totals.get(toIso(k)) ?? 0) * 100) / 100,
  }));
}

/* ---------- Export ---------- */

function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

/** Save the backend's CSV export as-is. */
export function downloadCsv(csv: string, fileName: string) {
  download(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
    `${fileName}.csv`
  );
}

const HEADERS = ["ID", "Date", "Type", "Status", "Amount", "Currency"] as const;

export async function exportTransactionsXlsx(
  txs: Transaction[],
  fileName: string
) {
  const { default: writeExcelFile } =
    await import("write-excel-file/universal");
  const blob = await writeExcelFile(
    [
      HEADERS.map((h) => ({ value: h, fontWeight: "bold" as const })),
      ...txs.map((t) => [
        { value: t.id },
        { value: t.createdAt.slice(0, 10) },
        { value: TYPE_LABEL[t.type] },
        { value: STATUS_LABEL[t.status] },
        { value: txAmountMinor(t) / 100, type: Number, format: "#,##0.00" },
        { value: t.currency.toUpperCase() },
      ]),
    ],
    {
      sheet: "Transactions",
      columns: [
        { width: 38 },
        { width: 12 },
        { width: 10 },
        { width: 12 },
        { width: 12 },
        { width: 9 },
      ],
    }
  ).toBlob();
  download(blob, `${fileName}.xlsx`);
}
