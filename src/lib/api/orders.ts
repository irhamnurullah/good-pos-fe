import { http } from "./client"
import type { ApiOrder } from "./mappers"
export type { ApiOrder } from "./mappers"

export interface CreateOrderItemInput {
  product_id: string | number
  qty: number
  discount_percent?: number
  notes?: string
}

export interface CreateOrderInput {
  customer_name: string
  type_order: "dine-in" | "takeaway" | string
  table_number?: string
  status?: "pending" | "paid" | "completed" | "cancelled" | string
  method_payment?: "cash" | "qris" | "transfer" | string
  amount_paid?: number
  change_amount?: number
  bank_name?: string
  notes?: string
  items: CreateOrderItemInput[]
}

export interface QueryOrderParams {
  [key: string]: string | number | boolean | null | undefined
  status?: string
  date?: string
}

export interface UpdateOrderStatusInput {
  status: "pending" | "paid" | "completed" | "cancelled" | string
}

export interface UpdateOrderPaymentInput {
  method_payment: "cash" | "qris" | "transfer" | string
  amount_paid?: number
  change_amount?: number
  bank_name?: string
}

/**
 * Membuat pesanan baru (POST /order).
 * - Tombol Bayar: menyertakan status 'paid' dan data pembayaran.
 * - Tombol Simpan: menyertakan status 'pending' tanpa data pembayaran.
 */
export async function createOrderApi(data: CreateOrderInput): Promise<ApiOrder> {
  return http.post<ApiOrder>("/order", data)
}

/**
 * Mengambil daftar pesanan (GET /order).
 * Mendukung filter opsional berdasarkan status atau tanggal.
 */
export async function getOrdersApi(params?: QueryOrderParams): Promise<ApiOrder[]> {
  return http.get<ApiOrder[]>("/order", { params })
}

/**
 * Mengambil detail pesanan lengkap berdasarkan ID (GET /order/:id).
 */
export async function getOrderByIdApi(id: string): Promise<ApiOrder> {
  return http.get<ApiOrder>(`/order/${id}`)
}

/**
 * Memperbarui status pesanan (PATCH /order/:id/status).
 * Nilai status: 'pending' | 'paid' | 'completed' | 'cancelled'.
 */
export async function updateOrderStatusApi(
  id: string,
  status: string,
): Promise<ApiOrder> {
  return http.patch<ApiOrder>(`/order/${id}/status`, { status })
}

/**
 * Memperbarui pembayaran pesanan (PATCH /order/:id/payment).
 * Catatan: Backend mensyaratkan status pesanan sudah 'paid'.
 */
export async function updateOrderPaymentApi(
  id: string,
  payment: UpdateOrderPaymentInput,
): Promise<ApiOrder> {
  return http.patch<ApiOrder>(`/order/${id}/payment`, payment)
}

/**
 * Alur pembayaran pesanan draft (Menunggu -> Diproses):
 * 1. Ubah status pesanan menjadi 'paid' lewat PATCH /order/:id/status.
 * 2. Simpan rincian pembayaran lewat PATCH /order/:id/payment.
 * 3. Mengembalikan detail order terbaru.
 */
export async function payDraftOrderApi(
  id: string,
  payment: UpdateOrderPaymentInput,
): Promise<ApiOrder> {
  await updateOrderStatusApi(id, "paid")
  await updateOrderPaymentApi(id, payment)
  return getOrderByIdApi(id)
}
