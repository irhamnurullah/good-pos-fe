import type { ApiReport, ApiReportBucket } from "@/lib/api/reports"
import { mapApiPaymentMethodToUi, mapApiTypeOrderToUi } from "@/lib/api/mappers"

type Cell = string | number | null | undefined

/** Escape satu sel CSV (koma, kutip, baris baru). */
export function csvCell(value: Cell): string {
  const text = value === null || value === undefined ? "" : String(value)
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(rows: Cell[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\n")
}

const DAILY_HEADER = ["Tanggal", "Transaksi", "Subtotal", "Service", "Pajak", "Pembulatan", "Total"]

function bucketRow(label: string, b: ApiReportBucket): Cell[] {
  return [label, b.transactions, b.subtotal, b.service_charge, b.tax, b.rounding, b.total]
}

/** CSV harian (satu baris per tanggal) — dipakai "Unduh" per tanggal dan "Unduh semua". */
export function buildDailyCsv(days: (ApiReportBucket & { date: string })[]): string {
  return toCsv([DAILY_HEADER, ...days.map((d) => bucketRow(d.date, d))])
}

/** CSV laporan lengkap: ringkasan, harian, metode, mode transaksi, per produk. */
export function buildReportCsv(report: ApiReport): string {
  const { range, summary } = report
  const rows: Cell[][] = [
    ["Laporan Penjualan", `${range.from} s/d ${range.to}`],
    [],
    ["Ringkasan"],
    ["Transaksi", summary.transactions],
    ["Item terjual", summary.items_sold],
    ["Rata-rata", summary.average],
    ["Subtotal produk", summary.subtotal],
    ["Service charge", summary.service_charge],
    ["Pajak", summary.tax],
    ["Pembulatan", summary.rounding],
    ["Total diterima", summary.total],
    [],
    ["Harian"],
    DAILY_HEADER,
    ...report.daily.map((d) => bucketRow(d.date, d)),
    [],
    ["Metode pembayaran", "Jumlah", "Total"],
    ...report.payment_methods.map((m) => [mapApiPaymentMethodToUi(m.method), m.count, m.total]),
    [],
    ["Mode transaksi", "Jumlah", "Total"],
    ...report.order_types.map((t) => [mapApiTypeOrderToUi(t.type), t.count, t.total]),
    [],
    ["Produk", "Qty", "Total"],
    ...report.products.map((p) => [p.name, p.qty, p.total]),
  ]
  return toCsv(rows)
}

/** CSV ringkasan satu hari (Dashboard "Unduh CSV"). */
export function buildSummaryCsv(date: string, summary: ApiReport["summary"]): string {
  return toCsv([
    ["Laporan hari ini", date],
    ["Transaksi", summary.transactions],
    ["Item terjual", summary.items_sold],
    ["Rata-rata", summary.average],
    ["Subtotal produk", summary.subtotal],
    ["Service charge", summary.service_charge],
    ["Pajak", summary.tax],
    ["Pembulatan", summary.rounding],
    ["Total diterima", summary.total],
  ])
}

/** Unduh teks CSV lewat Blob + link sementara. BOM agar Excel membaca UTF-8. */
export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
