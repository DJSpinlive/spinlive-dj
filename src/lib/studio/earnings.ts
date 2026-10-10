import { RevenueSource, Transaction } from "@/lib/studio/data";

export type Granularity = "month" | "week" | "day";

export interface RevenueFilters {
  granularity: Granularity;
  source: RevenueSource | "all";
  eventType: string | "all";
}

export interface RevenuePoint {
  label: string;
  revenue: number;
}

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

/** Revenue (not withdrawals, not failed) matching the filters. */
export function revenueRows(
  txs: Transaction[],
  { source, eventType }: Pick<RevenueFilters, "source" | "eventType">
): Transaction[] {
  return txs.filter(
    (t) =>
      t.type !== "Withdrawal" &&
      t.status !== "failed" &&
      (source === "all" || t.type === source) &&
      (eventType === "all" || t.eventType === eventType)
  );
}

export function revenueSeries(
  txs: Transaction[],
  filters: RevenueFilters
): RevenuePoint[] {
  const g = filters.granularity;
  const current = bucketStart(new Date(), g);
  const keys = Array.from({ length: BUCKETS[g] }, (_, i) =>
    stepBack(current, g, BUCKETS[g] - 1 - i)
  );
  const totals = new Map(keys.map((k) => [toIso(k), 0]));
  revenueRows(txs, filters).forEach((t) => {
    const key = toIso(bucketStart(new Date(`${t.date}T00:00:00`), g));
    if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + t.amount);
  });
  return keys.map((k) => ({
    label: labelOf(k, g),
    revenue: totals.get(toIso(k)) ?? 0,
  }));
}

/* ---------- Export ---------- */

const HEADERS = ["ID", "Date", "Type", "Status", "Amount"] as const;

function rowsOf(txs: Transaction[]) {
  return txs.map((t) => [t.id, t.date, t.type, t.status, t.amount] as const);
}

function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportTransactionsCsv(txs: Transaction[], fileName: string) {
  const lines = [HEADERS, ...rowsOf(txs)].map((r) => r.map(csvCell).join(","));
  download(
    new Blob([`${lines.join("\n")}\n`], { type: "text/csv;charset=utf-8" }),
    `${fileName}.csv`
  );
}

export async function exportTransactionsXlsx(
  txs: Transaction[],
  fileName: string
) {
  const { default: writeExcelFile } =
    await import("write-excel-file/universal");
  const blob = await writeExcelFile(
    [
      HEADERS.map((h) => ({ value: h, fontWeight: "bold" as const })),
      ...rowsOf(txs).map(([id, date, type, status, amount]) => [
        id,
        date,
        type,
        status,
        { value: amount, type: Number, format: "$#,##0.00" },
      ]),
    ],
    {
      sheet: "Transactions",
      columns: [
        { width: 12 },
        { width: 12 },
        { width: 14 },
        { width: 11 },
        { width: 12 },
      ],
    }
  ).toBlob();
  download(blob, `${fileName}.xlsx`);
}
