import { useCallback, useEffect, useMemo, useState } from "react"
import { PageLayout } from "@/components/templates/page-layout"
import type { AppPageProps } from "@/components/pages/page-props"
import { Button } from "@/components/atoms/button"
import { ActionIcon } from "@/components/atoms/action-icon"
import { StatTile } from "@/components/molecules/stat-tile"
import { SalesTrendChart } from "@/components/molecules/sales-trend-chart"
import { getReportApi, type ApiReport, type ApiReportBucket } from "@/lib/api/reports"
import { mapApiPaymentMethodToUi } from "@/lib/api/mappers"
import { formatRupiah, toApiDate } from "@/lib/format"
import { useTenant } from "@/contexts/tenant-context"
import { cn } from "@/lib/utils"
import { buildDailyCsv, buildReportCsv, downloadCsv } from "./report-csv"

const rp = (value: number) => formatRupiah(value, { spaced: true })

type PresetId = "today" | "7d" | "30d"
type Range = { from: string; to: string; preset: PresetId | null }

const PRESETS: { id: PresetId; label: string; days: number }[] = [
  { id: "today", label: "Hari ini", days: 1 },
  { id: "7d", label: "7 hari", days: 7 },
  { id: "30d", label: "30 hari", days: 30 },
]

const ARCHIVE_DAYS = 14

function daysAgo(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d
}

function presetRange(id: PresetId): Range {
  const days = PRESETS.find((p) => p.id === id)!.days
  return { from: toApiDate(daysAgo(days - 1)), to: toApiDate(new Date()), preset: id }
}

/** "Senin, 05 Okt 2026" */
function formatArchiveDate(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  if (isNaN(d.getTime())) return date
  return d.toLocaleDateString("id-ID", { weekday: "long", day: "2-digit", month: "short", year: "numeric" })
}

const ORDER_TYPES = [
  { type: "dine-in", label: "Dine In" },
  { type: "takeaway", label: "Takeaway" },
  { type: "delivery", label: "Delivery" },
]

const cardClass = "rounded-control border border-border-subtle bg-background"

export function LaporanPage({ onSelectMenu, userName, userRole, onLogout }: AppPageProps) {
  const { pricing } = useTenant()
  const [range, setRange] = useState<Range>(() => presetRange("7d"))
  const [report, setReport] = useState<ApiReport | null>(null)
  const [archive, setArchive] = useState<(ApiReportBucket & { date: string })[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const loadReport = useCallback(async (r: Range) => {
    setIsLoading(true)
    setError("")
    try {
      setReport(await getReportApi({ from: r.from, to: r.to }))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat laporan")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReport(range)
  }, [range, loadReport])

  useEffect(() => {
    let active = true
    getReportApi({ from: toApiDate(daysAgo(ARCHIVE_DAYS - 1)), to: toApiDate(new Date()) })
      .then((r) => {
        if (active) setArchive([...r.daily].reverse())
      })
      .catch((err) => console.error("Gagal memuat arsip laporan:", err))
    return () => {
      active = false
    }
  }, [])

  const periodLabel = useMemo(() => {
    if (range.preset) return PRESETS.find((p) => p.id === range.preset)!.label
    return range.from === range.to
      ? formatArchiveDate(range.from)
      : `${formatArchiveDate(range.from)} – ${formatArchiveDate(range.to)}`
  }, [range])

  const summary = report?.summary
  const hasData = (summary?.transactions ?? 0) > 0

  const selectDate = (date: string) => {
    if (!date) return
    setRange({ from: date, to: date, preset: null })
  }

  const handleDownloadReport = () => {
    if (!report) return
    downloadCsv(`laporan-${report.range.from}_${report.range.to}.csv`, buildReportCsv(report))
  }

  const methodMax = Math.max(0, ...(report?.payment_methods ?? []).map((m) => m.total))

  return (
    <PageLayout
      title="Laporan"
      activeMenu="reports"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Periode laporan" className="flex gap-2">
          {PRESETS.map((p) => {
            const active = range.preset === p.id
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(presetRange(p.id))}
                className={cn(
                  "h-10 rounded-control border px-4 text-body transition-colors",
                  active
                    ? "border-primary bg-primary-subtle font-medium text-primary"
                    : "border-border-subtle bg-background text-foreground hover:bg-surface",
                )}
              >
                {p.label}
              </button>
            )
          })}
        </div>
        <div className="flex gap-2">
          <input
            type="date"
            aria-label="Pilih tanggal"
            max={toApiDate(new Date())}
            value={range.preset ? "" : range.to}
            onChange={(e) => selectDate(e.target.value)}
            className="h-11 rounded-control border border-border-subtle bg-background px-3 text-body text-foreground outline-none focus:border-primary"
          />
          <Button variant="tertiary" onClick={handleDownloadReport} disabled={!hasData}>
            <ActionIcon name="download" />
            Unduh Laporan
          </Button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-input border border-danger bg-danger-subtle px-4 py-3 text-body text-danger-foreground"
        >
          <span>{error}</span>
          <Button variant="tertiary" size="xsmall" onClick={() => loadReport(range)}>
            Coba lagi
          </Button>
        </div>
      ) : null}

      <section aria-label="Ringkasan penjualan" className={cn(cardClass, "flex flex-col gap-5 p-6")}>
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-body text-subtle">Ringkasan penjualan · {periodLabel}</span>
            <span className="text-[32px] leading-10 font-bold text-foreground">
              {isLoading && !summary ? "…" : rp(summary?.total ?? 0)}
            </span>
          </div>
          <div className="flex gap-10">
            <div className="flex flex-col gap-1">
              <span className="text-body text-subtle">Transaksi</span>
              <span className="text-title font-semibold text-foreground">{summary?.transactions ?? 0}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-body text-subtle">Rata-rata</span>
              <span className="text-title font-semibold text-foreground">{rp(summary?.average ?? 0)}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-body text-subtle">Item terjual</span>
              <span className="text-title font-semibold text-foreground">{summary?.items_sold ?? 0}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Subtotal produk" value={rp(summary?.subtotal ?? 0)} />
          <StatTile
            label={`Service charge (${pricing.serviceChargePercent}%)`}
            value={rp(summary?.service_charge ?? 0)}
          />
          <StatTile label={`Pajak (${pricing.taxPercent}%)`} value={rp(summary?.tax ?? 0)} />
          <StatTile label="Total diterima" value={rp(summary?.total ?? 0)} variant="highlight" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="rep-trend" className={cn(cardClass, "flex flex-col gap-4 p-5")}>
          <h2 id="rep-trend" className="text-body font-semibold text-foreground">
            Tren penjualan harian
          </h2>
          <SalesTrendChart data={report?.daily ?? []} />
        </section>

        <div className="flex flex-col gap-4">
          <section aria-labelledby="rep-methods" className={cn(cardClass, "flex flex-col gap-3 p-5")}>
            <h2 id="rep-methods" className="text-body font-semibold text-foreground">
              Metode pembayaran
            </h2>
            {(report?.payment_methods ?? []).length === 0 ? (
              <p className="text-caption text-muted">Belum ada pembayaran.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {report!.payment_methods.map((m) => (
                  <li key={m.method} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-body">
                      <span className="text-subtle">
                        {mapApiPaymentMethodToUi(m.method)} <span className="text-muted">· {m.count}</span>
                      </span>
                      <span className="font-semibold text-foreground">{rp(m.total)}</span>
                    </div>
                    <div className="h-1.5 rounded-pill bg-surface">
                      <div
                        className="h-full rounded-pill bg-primary"
                        style={{ width: `${methodMax > 0 ? Math.round((m.total / methodMax) * 100) : 0}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="rep-types" className={cn(cardClass, "flex flex-col gap-3 p-5")}>
            <h2 id="rep-types" className="text-body font-semibold text-foreground">
              Mode transaksi
            </h2>
            <ul className="flex flex-col gap-2">
              {ORDER_TYPES.map(({ type, label }) => {
                const row = report?.order_types.find((t) => t.type === type)
                return (
                  <li key={type} className="flex items-center justify-between text-body">
                    <span className="text-subtle">{label}</span>
                    <span className="font-semibold text-foreground">{row?.count ?? 0}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>

      <section aria-labelledby="rep-archive" className={cn(cardClass, "flex flex-col gap-4 p-5")}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="rep-archive" className="text-body font-semibold text-foreground">
              Indeks laporan harian
            </h2>
            <p className="text-caption text-subtle">
              Arsip {ARCHIVE_DAYS} hari terakhir — klik tanggal untuk melihat detailnya di atas.
            </p>
          </div>
          <Button
            variant="tertiary"
            size="small"
            disabled={archive.length === 0}
            onClick={() => downloadCsv("laporan-harian-14-hari.csv", buildDailyCsv([...archive].reverse()))}
          >
            <ActionIcon name="download" />
            Unduh semua
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-body">
            <thead>
              <tr className="border-b border-border-subtle text-caption text-subtle">
                <th className="py-2 font-medium">Tanggal</th>
                <th className="py-2 text-right font-medium">Transaksi</th>
                <th className="py-2 text-right font-medium">Subtotal</th>
                <th className="py-2 text-right font-medium">Service</th>
                <th className="py-2 text-right font-medium">Pajak</th>
                <th className="py-2 text-right font-medium">Total</th>
                <th className="py-2 text-right font-medium">Unduh</th>
              </tr>
            </thead>
            <tbody>
              {archive.map((d) => {
                const selected = !range.preset && range.from === d.date && range.to === d.date
                return (
                  <tr key={d.date} className={cn("border-b border-border-subtle last:border-0", selected && "bg-primary-subtle")}>
                    <td className="py-2">
                      <button
                        type="button"
                        onClick={() => selectDate(d.date)}
                        className="text-left font-medium text-primary hover:underline"
                      >
                        {formatArchiveDate(d.date)}
                      </button>
                    </td>
                    <td className="py-2 text-right text-foreground">{d.transactions}</td>
                    <td className="py-2 text-right text-foreground">{rp(d.subtotal)}</td>
                    <td className="py-2 text-right text-foreground">{rp(d.service_charge)}</td>
                    <td className="py-2 text-right text-foreground">{rp(d.tax)}</td>
                    <td className="py-2 text-right font-semibold text-foreground">{rp(d.total)}</td>
                    <td className="py-2 text-right">
                      <Button
                        variant="tertiary"
                        size="xsmall"
                        iconOnly
                        aria-label={`Unduh laporan ${d.date}`}
                        onClick={() => downloadCsv(`laporan-${d.date}.csv`, buildDailyCsv([d]))}
                      >
                        <ActionIcon name="download" className="size-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="rep-products" className={cn(cardClass, "flex flex-col gap-4 p-5")}>
        <h2 id="rep-products" className="text-body font-semibold text-foreground">
          Laporan penjualan per produk
        </h2>
        {!isLoading && (report?.products ?? []).length === 0 ? (
          <div className="flex flex-col items-center gap-1 py-10 text-center">
            <p className="text-body font-semibold text-foreground">Belum ada data pada periode ini</p>
            <p className="max-w-xs text-caption text-subtle">
              Pilih rentang tanggal lain untuk melihat laporan penjualan.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-body">
            <thead>
              <tr className="border-b border-border-subtle text-caption text-subtle">
                <th className="py-2 font-medium">Produk</th>
                <th className="py-2 text-right font-medium">Terjual</th>
                <th className="py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {(report?.products ?? []).map((p) => (
                <tr key={p.name} className="border-b border-border-subtle last:border-0">
                  <td className="py-2 text-foreground">{p.name}</td>
                  <td className="py-2 text-right text-foreground">{p.qty}</td>
                  <td className="py-2 text-right font-semibold text-foreground">{rp(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </PageLayout>
  )
}
