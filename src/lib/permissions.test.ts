import { describe, expect, it } from "vitest"
import { canAccessMenu, canManageCatalog, defaultMenuForRole, isOwner } from "./permissions"

describe("permissions", () => {
  it("Kasir hanya kasir, pesanan, inventori, transaksi, profil", () => {
    expect(canAccessMenu("Kasir", "cashier")).toBe(true)
    expect(canAccessMenu("Kasir", "inventory")).toBe(true)
    expect(canAccessMenu("Kasir", "transactions")).toBe(true)
    expect(canAccessMenu("Kasir", "dashboard")).toBe(false)
    expect(canAccessMenu("Kasir", "reports")).toBe(false)
    expect(canAccessMenu("Kasir", "products")).toBe(false)
    expect(canAccessMenu("Kasir", "users")).toBe(false)
  })

  it("Supervisor tidak bisa kelola akun tapi bisa lihat daftar & laporan", () => {
    expect(canAccessMenu("Supervisor", "reports")).toBe(true)
    expect(canAccessMenu("Supervisor", "users")).toBe(true)
    expect(isOwner("Supervisor")).toBe(false)
    expect(canManageCatalog("Supervisor")).toBe(true)
  })

  it("Pemilik akses penuh", () => {
    expect(canAccessMenu("Pemilik", "users")).toBe(true)
    expect(isOwner("Pemilik")).toBe(true)
  })

  it("menu default per role", () => {
    expect(defaultMenuForRole("Kasir")).toBe("cashier")
    expect(defaultMenuForRole("Pemilik")).toBe("dashboard")
  })
})
