import { http } from "./client"
import type { ApiOrder } from "./mappers"
export type { ApiOrder } from "./mappers"

export interface CreateOrderItemInput {
  product_id: string | number
  variant_id?: string
  qty: number
  discount_percent?: number
  notes?: string
}

export type ApiOrderType = "dine-in" | "takeaway" | "delivery"
export type ApiPaymentMethod = "cash" | "qris" | "transfer" | "debit" | "credit"

export interface CreateOrderInput {
  customer_name: string
  customer_phone?: string
  type_order: ApiOrderType | string
  table_number?: string
  pax?: number
  delivery_platform?: string
  /** Tanpa pembayaran: "pending" (ditahan, default) atau "processing" (diproses, bayar di akhir). */
  status?: "pending" | "processing" | string
  method_payment?: ApiPaymentMethod | string
  amount_paid?: number
  change_amount?: number
  bank_name?: string
  notes?: string
  items: CreateOrderItemInput[]
}

export interface QueryOrderParams {
  [key: string]: string | number | boolean | null | undefined
  status?: string
  /** yyyy-mm-dd (satu hari). Diabaikan bila from/to diisi. */
  date?: string
  from?: string
  to?: string
  /** Cari invoice, nama pelanggan, atau nomor meja. */
  search?: string
  method_payment?: string
  payment_status?: "unpaid" | "paid"
  type_order?: string
  limit?: number
}

export interface UpdateOrderDetailsInput {
  customer_name?: string
  customer_phone?: string
  type_order?: ApiOrderType | string
  table_number?: string
  pax?: number
  delivery_platform?: string
  notes?: string
}

export interface UpdateOrderStatusInput {
  status: "pending" | "processing" | "completed" | "cancelled" | string
}

export interface UpdateOrderPaymentInput {
  method_payment: ApiPaymentMethod | string
  amount_paid?: number
  change_amount?: number
  bank_name?: string
}

/**
 * Membuat pesanan baru (POST /order).
 * - Tombol Bayar: menyertakan data pembayaran → lunas & langsung diproses.
 * - Tombol Proses: status 'processing' tanpa pembayaran (bayar di akhir).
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
 * Nilai status: 'pending' | 'processing' | 'completed' | 'cancelled'.
 * `completed` ditolak server bila pesanan belum lunas.
 */
export async function updateOrderStatusApi(
  id: string,
  status: string,
): Promise<ApiOrder> {
  return http.patch<ApiOrder>(`/order/${id}/status`, { status })
}

/**
 * Menyimpan pembayaran (PATCH /order/:id/payment).
 * Pesanan pending otomatis menjadi paid; pesanan paid hanya diperbarui rinciannya.
 * Kembalian tunai dihitung server; nominal tunai kurang dari total ditolak (400).
 */
export async function updateOrderPaymentApi(
  id: string,
  payment: UpdateOrderPaymentInput,
): Promise<ApiOrder> {
  return http.patch<ApiOrder>(`/order/${id}/payment`, payment)
}

/**
 * Mengubah data header pesanan: pelanggan, meja, pax, tipe order (PATCH /order/:id).
 * Tipe order hanya bisa diubah selama pesanan masih pending.
 */
export async function updateOrderDetailsApi(
  id: string,
  data: UpdateOrderDetailsInput,
): Promise<ApiOrder> {
  return http.patch<ApiOrder>(`/order/${id}`, data)
}

/**
 * Mengganti seluruh item pesanan yang masih pending (PUT /order/:id/items).
 * Total, service, pajak & pembulatan dihitung ulang oleh server.
 */
export async function replaceOrderItemsApi(
  id: string,
  items: CreateOrderItemInput[],
): Promise<ApiOrder> {
  return http.put<ApiOrder>(`/order/${id}/items`, { items })
}

/**
 * Membatalkan pesanan (PATCH /order/:id/status → cancelled).
 * Bila pesanan sudah dibayar, stok dikembalikan otomatis oleh server.
 */
export async function cancelOrderApi(id: string): Promise<ApiOrder> {
  return updateOrderStatusApi(id, "cancelled")
}

/**
 * Membayar pesanan draft (pending → paid) dalam satu panggilan.
 * Server memotong stok dan menghitung kembalian (tunai).
 */
export async function payDraftOrderApi(
  id: string,
  payment: UpdateOrderPaymentInput,
): Promise<ApiOrder> {
  return updateOrderPaymentApi(id, payment)
}
