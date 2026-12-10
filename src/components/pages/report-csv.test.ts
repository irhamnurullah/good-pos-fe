import { afterEach, describe, expect, it, vi } from "vitest"
import type { ApiReport } from "@/lib/api/reports"
import { buildDailyCsv, buildReportCsv, buildSummaryCsv, csvCell, downloadCsv, toCsv } from "./report-csv"

const bucket = { transactions: 2, subtotal: 50000, service_charge: 2500, tax: 5775, rounding: 25, total: 58300 }

const report: ApiReport = {
  range: { from: "2026-10-01", to: "2026-10-02" },
  summary: { ...bucket, items_sold: 3, average: 29150 },
  daily: [
    { date: "2026-10-01", ...bucket },
    { date: "2026-10-02", transactions: 0, subtotal: 0, service_charge: 0, tax: 0, rounding: 0, total: 0 },
  ],
  payment_methods: [{ method: "cash", count: 2, total: 58300 }],
  order_types: [{ type: "takeaway", count: 2, total: 58300 }],
  products: [{ name: 'Kopi "Susu", Aren', qty: 3, total: 50000 }],
}

describe("report-csv", () => {
  afterEach(() => vi.restoreAllMocks())

  it("meng-escape sel yang mengandung koma atau kutip", () => {
    expect(csvCell("biasa")).toBe("biasa")
    expect(csvCell('a,"b"')).toBe('"a,""b"""')
    expect(csvCell(null)).toBe("")
    expect(toCsv([["a", 1], ["b", 2]])).toBe("a,1\nb,2")
  })

  it("membuat CSV harian dengan header", () => {
    const csv = buildDailyCsv(report.daily)
    const lines = csv.split("\n")
    expect(lines[0]).toBe("Tanggal,Transaksi,Subtotal,Service,Pajak,Pembulatan,Total")
    expect(lines[1]).toBe("2026-10-01,2,50000,2500,5775,25,58300")
    expect(lines).toHaveLength(3)
  })

  it("membuat CSV laporan lengkap dengan label UI", () => {
    const csv = buildReportCsv(report)
    expect(csv).toContain("2026-10-01 s/d 2026-10-02")
    expect(csv).toContain("Total diterima,58300")
    expect(csv).toContain("Tunai,2,58300")
    expect(csv).toContain("Take Away,2,58300")
    expect(csv).toContain('"Kopi ""Susu"", Aren",3,50000')
  })

  it("membuat CSV ringkasan harian", () => {
    expect(buildSummaryCsv("2026-10-05", report.summary)).toContain("Subtotal produk,50000")
  })

  it("mengunduh CSV melalui link sementara", () => {
    const create = vi.fn(() => "blob:x")
    const revoke = vi.fn()
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    downloadCsv("laporan.csv", "a,b")
    expect(create).toHaveBeenCalledTimes(1)
    expect(click).toHaveBeenCalledTimes(1)
    expect(revoke).toHaveBeenCalledWith("blob:x")
    expect(document.querySelector("a[download]")).toBeNull()
  })
})
