import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi, type MockInstance } from "vitest"
import { LaporanPage } from "./laporan-page"
import * as reportsApi from "@/lib/api/reports"
import * as csv from "./report-csv"
import type { ApiReport } from "@/lib/api/reports"
import { toApiDate } from "@/lib/format"

const zero = { transactions: 0, subtotal: 0, service_charge: 0, tax: 0, rounding: 0, total: 0 }

function makeReport(from: string, to: string, withData: boolean): ApiReport {
  const days: string[] = []
  const d = new Date(`${from}T00:00:00`)
  while (toApiDate(d) <= to) {
    days.push(toApiDate(d))
    d.setDate(d.getDate() + 1)
  }
  const bucket = withData
    ? { transactions: 2, subtotal: 50000, service_charge: 2500, tax: 5775, rounding: 25, total: 58300 }
    : zero
  return {
    range: { from, to },
    summary: { ...bucket, items_sold: withData ? 3 : 0, average: withData ? 29150 : 0 },
    daily: days.map((date, i) => ({ date, ...(i === days.length - 1 ? bucket : zero) })),
    payment_methods: withData ? [{ method: "qris", count: 2, total: 58300 }] : [],
    order_types: withData ? [{ type: "takeaway", count: 2, total: 58300 }] : [],
    products: withData ? [{ name: "Matcha Latte", qty: 3, total: 50000 }] : [],
  }
}

describe("LaporanPage", () => {
  let getReport: MockInstance<typeof reportsApi.getReportApi>

  beforeEach(() => {
    vi.restoreAllMocks()
    getReport = vi
      .spyOn(reportsApi, "getReportApi")
      .mockImplementation(async (p) => makeReport(p!.from!, p!.to!, true))
  })

  it("memuat laporan 7 hari secara default beserta seluruh bagian", async () => {
    render(<LaporanPage onSelectMenu={vi.fn()} />)
    expect(screen.getByRole("heading", { name: "Laporan" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "7 hari" })).toHaveAttribute("aria-pressed", "true")
    expect(await screen.findByText("Matcha Latte")).toBeInTheDocument()
    expect(screen.getByText("Ringkasan penjualan · 7 hari")).toBeInTheDocument()
    expect(screen.getByText("Service charge (5%)")).toBeInTheDocument()
    expect(screen.getByText("Pajak (11%)")).toBeInTheDocument()
    expect(screen.getByText("Tren penjualan harian")).toBeInTheDocument()
    expect(screen.getAllByTestId("trend-bar")).toHaveLength(7)
    expect(screen.getByText("QRIS")).toBeInTheDocument()
    expect(screen.getByText("Takeaway")).toBeInTheDocument()
    expect(screen.getByText("Delivery")).toBeInTheDocument()
    const firstCall = getReport.mock.calls[0][0]!
    expect(firstCall.to).toBe(toApiDate(new Date()))
  })

  it("mengganti periode ke Hari ini dan 30 hari", async () => {
    render(<LaporanPage onSelectMenu={vi.fn()} />)
    await screen.findByText("Matcha Latte")
    fireEvent.click(screen.getByRole("button", { name: "30 hari" }))
    await waitFor(() => expect(screen.getAllByTestId("trend-bar")).toHaveLength(30))
    expect(screen.getByText("Ringkasan penjualan · 30 hari")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Hari ini" }))
    await waitFor(() => expect(screen.getAllByTestId("trend-bar")).toHaveLength(1))
  })

  it("menampilkan indeks 14 hari dan klik tanggal memuat detail hari itu", async () => {
    render(<LaporanPage onSelectMenu={vi.fn()} />)
    const today = toApiDate(new Date())
    const weekday = new Date().toLocaleDateString("id-ID", { weekday: "long" })
    // Arsip urut terbaru dulu → tombol pertama dengan nama hari ini = tanggal hari ini.
    const [btn] = await screen.findAllByRole("button", { name: new RegExp(`^${weekday}`) })
    expect(screen.getAllByRole("button", { name: /^Unduh laporan / })).toHaveLength(14)
    fireEvent.click(btn)
    await waitFor(() => expect(getReport).toHaveBeenCalledWith({ from: today, to: today }))
    expect(screen.getByRole("button", { name: "7 hari" })).toHaveAttribute("aria-pressed", "false")
  })

  it("mengunduh laporan, per tanggal, dan semua", async () => {
    const download = vi.spyOn(csv, "downloadCsv").mockImplementation(() => {})
    render(<LaporanPage onSelectMenu={vi.fn()} />)
    await screen.findByText("Matcha Latte")
    fireEvent.click(screen.getByRole("button", { name: "Unduh Laporan" }))
    expect(download.mock.calls[0][1]).toContain("Matcha Latte")
    const today = toApiDate(new Date())
    fireEvent.click(await screen.findByRole("button", { name: `Unduh laporan ${today}` }))
    expect(download.mock.calls[1][0]).toBe(`laporan-${today}.csv`)
    fireEvent.click(screen.getByRole("button", { name: "Unduh semua" }))
    expect(download.mock.calls[2][1].split("\n")).toHaveLength(15)
  })

  it("menampilkan empty state dan menonaktifkan unduh bila tidak ada data", async () => {
    getReport.mockImplementation(async (p) => makeReport(p!.from!, p!.to!, false))
    render(<LaporanPage onSelectMenu={vi.fn()} />)
    expect(await screen.findByText("Belum ada data pada periode ini")).toBeInTheDocument()
    expect(screen.getByText("Pilih rentang tanggal lain untuk melihat laporan penjualan.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Unduh Laporan" })).toBeDisabled()
  })

  it("menampilkan pesan error dari server", async () => {
    getReport.mockRejectedValue(new Error("Akses ditolak"))
    render(<LaporanPage onSelectMenu={vi.fn()} />)
    expect(await screen.findByRole("alert")).toHaveTextContent("Akses ditolak")
  })
})
