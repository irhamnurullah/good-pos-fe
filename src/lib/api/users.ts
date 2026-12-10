import { http } from "./client"

export type UserRole = "Pemilik" | "Supervisor" | "Kasir"

export interface ApiUser {
  id: string
  name: string
  email: string
  phone_number: string
  role: UserRole | string
  is_active: boolean
  last_active_at: string | null
  created_at: string
  updated_at: string
}

export interface CreateUserInput {
  name: string
  email: string
  phone_number?: string
  role: UserRole
  password: string
  pin: string
}

export interface UpdateUserInput {
  name?: string
  phone_number?: string
  role?: UserRole
  is_active?: boolean
  password?: string
  pin?: string
}

/** Daftar pengguna tenant (GET /user) — Pemilik/Supervisor. */
export async function getUsersApi(): Promise<ApiUser[]> {
  return http.get<ApiUser[]>("/user")
}

/** Tambah pengguna (POST /user) — Pemilik. */
export async function createUserApi(data: CreateUserInput): Promise<ApiUser> {
  return http.post<ApiUser>("/user", data)
}

/** Ubah pengguna: peran, status aktif, reset PIN/password (PATCH /user/:id) — Pemilik. */
export async function updateUserApi(id: string, data: UpdateUserInput): Promise<ApiUser> {
  return http.patch<ApiUser>(`/user/${id}`, data)
}
