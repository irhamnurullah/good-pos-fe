import { http } from "./client"

export interface ApiCategory {
  id: string
  tenant_id?: string
  name: string
  sort_order: number
  product_count?: number
  created_at?: string
  updated_at?: string
}

export interface CategoryInput {
  name: string
  sort_order?: number
}

/** Daftar kategori tenant (GET /category). */
export async function getCategoriesApi(): Promise<ApiCategory[]> {
  return http.get<ApiCategory[]>("/category")
}

/** Tambah kategori (POST /category) — Pemilik/Supervisor. */
export async function createCategoryApi(data: CategoryInput): Promise<ApiCategory> {
  return http.post<ApiCategory>("/category", data)
}

/** Ubah kategori (PATCH /category/:id) — Pemilik/Supervisor. */
export async function updateCategoryApi(
  id: string,
  data: Partial<CategoryInput>,
): Promise<ApiCategory> {
  return http.patch<ApiCategory>(`/category/${id}`, data)
}

/** Hapus kategori (DELETE /category/:id). Ditolak (400) bila masih dipakai produk. */
export async function deleteCategoryApi(id: string): Promise<unknown> {
  return http.delete(`/category/${id}`)
}
