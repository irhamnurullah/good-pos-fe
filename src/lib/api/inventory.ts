import { http } from "./client"

export type ApiStockStatus = "safe" | "low" | "out"

export interface ApiInventoryItem {
  id: string
  name: string
  sku?: string | null
  stock: number
  low_stock_threshold: number
  is_active: boolean
  image_url?: string | null
  category_id?: string | null
  master_category?: { id: string; name: string } | null
  stock_status: ApiStockStatus
}

export interface ApiInventoryResponse {
  items: ApiInventoryItem[]
  summary: {
    total: number
    low_count: number
    out_count: number
    /** Hitungan produk per kategori (dari seluruh produk, sebelum filter). */
    categories: { id: string; name: string; count: number }[]
  }
}

export interface InventoryQuery {
  [key: string]: string | number | boolean | null | undefined
  search?: string
  category_id?: string
  low_only?: boolean
}

export interface AdjustStockInput {
  /** add: tambah/kurangi sebesar qty (boleh negatif); set: stok menjadi qty. */
  mode: "add" | "set"
  qty: number
  note?: string
}

export interface ApiStockMovement {
  id: string
  product_id: string
  type: "sale" | "cancel" | "adjust" | "restock" | string
  qty_change: number
  stock_after: number
  note?: string | null
  created_at: string
  master_user?: { id: string; name: string } | null
  customer_order?: { id: string; invoice: string | null } | null
}

/** Daftar stok + ringkasan menipis/habis (GET /inventory). */
export async function getInventoryApi(params?: InventoryQuery): Promise<ApiInventoryResponse> {
  return http.get<ApiInventoryResponse>("/inventory", { params })
}

/** Sesuaikan stok (POST /inventory/:productId/adjust). */
export async function adjustStockApi(
  productId: string,
  data: AdjustStockInput,
): Promise<{ id: string; stock: number; stock_status: ApiStockStatus }> {
  return http.post(`/inventory/${productId}/adjust`, data)
}

/** Ubah batas stok menipis (PATCH /inventory/:productId/threshold) — Pemilik/Supervisor. */
export async function setLowStockThresholdApi(
  productId: string,
  lowStockThreshold: number,
): Promise<{ id: string; low_stock_threshold: number }> {
  return http.patch(`/inventory/${productId}/threshold`, {
    low_stock_threshold: lowStockThreshold,
  })
}

/** Riwayat pergerakan stok (GET /inventory/:productId/movements). */
export async function getStockMovementsApi(productId: string): Promise<ApiStockMovement[]> {
  return http.get<ApiStockMovement[]>(`/inventory/${productId}/movements`)
}
