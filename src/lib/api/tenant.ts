import { http } from "./client"

export interface ApiTenantProfile {
  id: string
  name: string
  initials: string
  address?: string | null
  phone_number?: string | null
  logo_url?: string | null
  receipt_footer?: string | null
  /** Persen bulat, mis. 11 */
  tax_percent: number
  service_charge_percent: number
  service_dine_in_only: boolean
  /** Kelipatan pembulatan ke atas (0 = tanpa pembulatan). */
  rounding_unit: number
  updated_at?: string
}

export type UpdateTenantInput = Partial<Omit<ApiTenantProfile, "id" | "updated_at">>

/** Profil usaha & setting pajak (GET /tenant/profile). */
export async function getTenantProfileApi(): Promise<ApiTenantProfile> {
  return http.get<ApiTenantProfile>("/tenant/profile")
}

/** Ubah profil usaha (PATCH /tenant/profile) — Pemilik. */
export async function updateTenantProfileApi(data: UpdateTenantInput): Promise<ApiTenantProfile> {
  return http.patch<ApiTenantProfile>("/tenant/profile", data)
}
