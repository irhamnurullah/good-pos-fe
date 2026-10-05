import { http } from "./client"
import type { ApiProduct, ApiMasterPrice } from "./mappers"

export interface SearchProductParams {
  [key: string]: string | number | boolean | null | undefined
  search?: string
  category?: string
}

export interface CreateProductInput {
  name: string
  sku?: string
  description?: string
  category: string
  stock?: number
  is_active?: boolean
  image_url?: string
  price: number
}

export interface UpdateProductInput {
  name?: string
  sku?: string
  description?: string
  category?: string
  stock?: number
  is_active?: boolean
  image_url?: string
}

export interface CreatePriceInput {
  price: number
}

/**
 * Mengambil daftar produk dari backend (GET /product).
 * Mendukung filter opsional untuk search atau category.
 */
export async function getProductsApi(
  params?: SearchProductParams,
): Promise<ApiProduct[]> {
  return http.get<ApiProduct[]>("/product", { params })
}

/**
 * Mengambil detail produk beserta riwayat harga berdasarkan ID (GET /product/:id).
 */
export async function getProductByIdApi(id: string): Promise<ApiProduct> {
  return http.get<ApiProduct>(`/product/${id}`)
}

/**
 * Membuat produk baru beserta harga awal (POST /product).
 */
export async function createProductApi(
  data: CreateProductInput,
): Promise<ApiProduct> {
  return http.post<ApiProduct>("/product", data)
}

/**
 * Memperbarui data produk (PATCH /product/:id).
 * Catatan: Perubahan harga produk dikelola terpisah via setProductPriceApi.
 */
export async function updateProductApi(
  id: string,
  data: UpdateProductInput,
): Promise<ApiProduct> {
  return http.patch<ApiProduct>(`/product/${id}`, data)
}

/**
 * Menetapkan harga baru untuk produk (POST /product/:id/price).
 */
export async function setProductPriceApi(
  id: string,
  price: number,
): Promise<ApiMasterPrice> {
  return http.post<ApiMasterPrice>(`/product/${id}/price`, { price })
}

/**
 * Menghapus produk berdasarkan ID (DELETE /product/:id).
 */
export async function deleteProductApi(id: string): Promise<unknown> {
  return http.delete(`/product/${id}`)
}
