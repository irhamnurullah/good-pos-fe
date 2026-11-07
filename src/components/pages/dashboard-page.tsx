import { useCallback, useEffect, useState } from "react"
import { PageLayout } from "@/components/templates/page-layout"
import type { AppPageProps } from "@/components/pages/page-props"
import { Button } from "@/components/atoms/button"
import { ActionIcon } from "@/components/atoms/action-icon"
import { Avatar } from "@/components/atoms/avatar"
import { StatTile } from "@/components/molecules/stat-tile"
import { getDashboardApi, type ApiDashboard } from "@/lib/api/reports"
import { mapApiPaymentMethodToUi, mapApiTypeOrderToUi } from "@/lib/api/mappers"
import { formatLongDate, formatRupiah } from "@/lib/format"
import { getInitials } from "@/contexts/auth-context"
import { useTenant } from "@/contexts/tenant-context"
import { buildSummaryCsv, downloadCsv } from "./report-csv"

const rp = (value: number) => formatRupiah(value, { spaced: true })

function timeOf(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return "-"
  return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`
}

const cardClass = "rounded-control border border-border-subtle bg-background"

export function DashboardPage({ onSelectMenu, userName, userRole, onLogout }: AppPageProps) {
  const { tenant } = useTenant()
  const [data, setData] = useState<ApiDashboard | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      setData(await getDashboardApi())
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat dashboard")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const today = data?.today
  const greetingName = userName || tenant?.name || "Pengguna"

  const handleDownload = () => {
    if (!data) return
    downloadCsv(`laporan-${data.date}.csv`, buildSummaryCsv(data.date, data.today))
  }

  return (
    <PageLayout
      title="Dashboard"
      activeMenu="dashboard"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col">
          <p className="text-body text-subtle">
            Selamat datang kembali, <span className="font-medium text-foreground">{greetingName}</span>
          </p>
          <p className="text-body text-muted">{formatLongDate(data?.date ?? new Date())}</p>
        </div>
        <Button onClick={() => onSelectMenu("cashier")}>
          <ActionIcon name="scan" />
          Buka Kasir
        </Button>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-input border border-danger bg-danger-subtle px-4 py-3 text-body text-danger-foreground"
        >
          <span>{error}</span>
          <Button variant="tertiary" size="xsmall" onClick={load}>
            Coba lagi
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-label="Penjualan hari ini" className={`${cardClass} p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-body text-subtle">Penjualan hari ini</span>
              <span className="text-[32px] leading-10 font-bold text-foreground">
                {isLoading && !today ? "…" : rp(today?.total ?? 0)}
              </span>
            </div>
            <div className="flex gap-10">
              <div className="flex flex-col gap-1">
                <span className="text-body text-subtle">Transaksi</span>
                <span className="text-title font-semibold text-foreground">{today?.transactions ?? 0}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-body text-subtle">Rata-rata</span>
                <span className="text-title font-semibold text-foreground">{rp(today?.average ?? 0)}</span>
              </div>
            </div>
          </div>
          <p className="mt-6 text-caption text-muted">
            {today?.items_sold ?? 0} item terjual hari ini
          </p>
        </section>

        <section aria-labelledby="dash-top-products" className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between">
            <h2 id="dash-top-products" className="text-body font-semibold text-foreground">
              Produk terlaris
            </h2>
            <span className="text-caption text-muted">7 hari</span>
          </div>
          {data && data.top_products.length === 0 ? (
            <p className="mt-4 text-body text-subtle">Belum ada penjualan dalam 7 hari terakhir.</p>
          ) : (
            <ol className="mt-4 flex flex-col gap-3">
              {(data?.top_products ?? []).map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="w-4 text-body text-subtle">{i + 1}</span>
                  <Avatar shape="rounded" size="medium" variant="subtle" className="size-10">
                    {getInitials(p.name)}
                  </Avatar>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-body font-medium text-foreground">{p.name}</span>
                    <span className="text-caption text-subtle">
                      {p.qty} terjual · {rp(p.total)}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section aria-labelledby="dash-report" className={`${cardClass} flex flex-col gap-4 p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="dash-report" className="text-body font-semibold text-foreground">
              Laporan hari ini
            </h2>
            <p className="text-caption text-subtle">Ringkasan berjalan yang sama dengan halaman Laporan.</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="tertiary"
              size="small"
              onClick={handleDownload}
              disabled={!today || today.transactions === 0}
            >
              <ActionIcon name="download" />
              Unduh CSV
            </Button>
            <Button size="small" onClick={() => onSelectMenu("reports")}>
              Laporan lengkap
              <ActionIcon name="arrow-right" />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Subtotal produk" value={rp(today?.subtotal ?? 0)} />
          <StatTile label="Service charge" value={rp(today?.service_charge ?? 0)} />
          <StatTile label="Pajak" value={rp(today?.tax ?? 0)} />
          <StatTile label="Total diterima" value={rp(today?.total ?? 0)} variant="highlight" />
        </div>
      </section>

      <section aria-labelledby="dash-recent" className={`${cardClass} p-5`}>
        <div className="flex items-center justify-between">
          <h2 id="dash-recent" className="text-body font-semibold text-foreground">
            Transaksi terakhir
          </h2>
          <Button variant="link" size="small" onClick={() => onSelectMenu("transactions")}>
            Lihat semua
          </Button>
        </div>
        {data && data.recent_orders.length === 0 ? (
          <p className="mt-4 text-body text-subtle">Belum ada transaksi.</p>
        ) : (
          <ul className="mt-2 flex flex-col divide-y divide-border-subtle">
            {(data?.recent_orders ?? []).map((o) => (
              <li key={o.id} className="flex items-center gap-4 py-3">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body font-medium text-foreground">
                    {o.customer_name || "Tamu"}
                  </span>
                  <span className="text-caption text-subtle">
                    {o.invoice ?? "-"} · {timeOf(o.created_at)} · {mapApiTypeOrderToUi(o.type_order)}
                  </span>
                </div>
                <span className="w-28 text-body text-subtle">{mapApiPaymentMethodToUi(o.method_payment)}</span>
                <span className="w-28 text-right text-body font-semibold text-foreground">
                  {rp(o.payment_amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageLayout>
  )
}
