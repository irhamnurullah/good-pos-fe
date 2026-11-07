import { http } from "./client"

export interface ApiReportBucket {
  transactions: number
  subtotal: number
  service_charge: number
  tax: number
  rounding: number
  total: number
}

export interface ApiReport {
  range: { from: string; to: string }
  summary: ApiReportBucket & { items_sold: number; average: number }
  daily: (ApiReportBucket & { date: string })[]
  payment_methods: { method: string; count: number; total: number }[]
  order_types: { type: string; count: number; total: number }[]
  products: { name: string; qty: number; total: number }[]
}

export interface ApiDashboard {
  date: string
  today: ApiReport["summary"]
  top_products: ApiReport["products"]
  recent_orders: {
    id: string
    invoice: string | null
    customer_name: string
    type_order: string
    method_payment: string | null
    status: string | null
    payment_status?: "unpaid" | "paid" | string
    payment_amount: number
    created_at: string
  }[]
}

/**
 * Laporan penjualan (GET /report) — Pemilik/Supervisor.
 * Hanya pesanan paid/completed. Tanggal yyyy-mm-dd; default hari ini.
 */
export async function getReportApi(params?: { from?: string; to?: string }): Promise<ApiReport> {
  return http.get<ApiReport>("/report", { params })
}

/** Ringkasan dashboard (GET /report/dashboard) — Pemilik/Supervisor. */
export async function getDashboardApi(): Promise<ApiDashboard> {
  return http.get<ApiDashboard>("/report/dashboard")
}
