/**
 * Hak akses per peran (sumber: Figma "Pengguna & Hak Akses").
 * - Pemilik: akses penuh termasuk laporan, profil usaha, dan pengelolaan akun.
 * - Supervisor: kelola produk, inventori, dan laporan; tidak bisa mengubah akun.
 * - Kasir: fokus transaksi — kasir, pesanan tersimpan, inventori, dan riwayat.
 * Backend tetap menjadi penentu akhir (RolesGuard).
 */
export type MenuId =
  | "dashboard"
  | "cashier"
  | "orders"
  | "products"
  | "inventory"
  | "transactions"
  | "reports"
  | "users"
  | "profile"

export const ROLE_OWNER = "Pemilik"
export const ROLE_SUPERVISOR = "Supervisor"
export const ROLE_CASHIER = "Kasir"

const MENU_ACCESS: Record<MenuId, string[]> = {
  dashboard: [ROLE_OWNER, ROLE_SUPERVISOR],
  cashier: [ROLE_OWNER, ROLE_SUPERVISOR, ROLE_CASHIER],
  orders: [ROLE_OWNER, ROLE_SUPERVISOR, ROLE_CASHIER],
  products: [ROLE_OWNER, ROLE_SUPERVISOR],
  inventory: [ROLE_OWNER, ROLE_SUPERVISOR, ROLE_CASHIER],
  transactions: [ROLE_OWNER, ROLE_SUPERVISOR, ROLE_CASHIER],
  reports: [ROLE_OWNER, ROLE_SUPERVISOR],
  users: [ROLE_OWNER, ROLE_SUPERVISOR],
  profile: [ROLE_OWNER, ROLE_SUPERVISOR, ROLE_CASHIER],
}

/** Role kosong/tidak dikenal (mis. di test tanpa auth) dianggap boleh semua. */
export function canAccessMenu(role: string | null | undefined, menu: MenuId): boolean {
  if (!role) return true
  const allowed = MENU_ACCESS[menu]
  if (!allowed) return false
  if (![ROLE_OWNER, ROLE_SUPERVISOR, ROLE_CASHIER].includes(role)) return true
  return allowed.includes(role)
}

/** Boleh tambah/ubah/hapus produk & kategori, ubah batas stok. */
export function canManageCatalog(role: string | null | undefined): boolean {
  return !role || role === ROLE_OWNER || role === ROLE_SUPERVISOR
}

/** Boleh ubah profil usaha, pajak, dan akun pengguna. */
export function isOwner(role: string | null | undefined): boolean {
  return !role || role === ROLE_OWNER
}

/** Menu pertama yang boleh dibuka setelah PIN (Kasir → kasir; lainnya → dashboard). */
export function defaultMenuForRole(role: string | null | undefined): MenuId {
  return canAccessMenu(role, "dashboard") && role ? "dashboard" : "cashier"
}
