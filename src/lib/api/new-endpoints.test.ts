import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { tokenStorage } from "./client"
import { createCategoryApi, deleteCategoryApi, getCategoriesApi, updateCategoryApi } from "./categories"
import { adjustStockApi, getInventoryApi, getStockMovementsApi, setLowStockThresholdApi } from "./inventory"
import { getDashboardApi, getReportApi } from "./reports"
import { getTenantProfileApi, updateTenantProfileApi } from "./tenant"
import { createUserApi, getUsersApi, updateUserApi } from "./users"

function mockOk(data: unknown = {}) {
  const fn = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => ({ status: 200, data }),
  })
  globalThis.fetch = fn
  return fn
}

const call = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls[0] as [string, RequestInit]

describe("API endpoint baru", () => {
  beforeEach(() => tokenStorage.set("tkn"))
  afterEach(() => vi.restoreAllMocks())

  it("kategori CRUD", async () => {
    let f = mockOk([])
    await getCategoriesApi()
    expect(call(f)[0]).toBe("http://localhost:3001/category")

    f = mockOk()
    await createCategoryApi({ name: "Snack" })
    expect(call(f)[1].method).toBe("POST")

    f = mockOk()
    await updateCategoryApi("c1", { name: "Kopi" })
    expect(call(f)[0]).toBe("http://localhost:3001/category/c1")
    expect(call(f)[1].method).toBe("PATCH")

    f = mockOk()
    await deleteCategoryApi("c1")
    expect(call(f)[1].method).toBe("DELETE")
  })

  it("inventori", async () => {
    let f = mockOk({ items: [], summary: {} })
    await getInventoryApi({ low_only: true, search: "kopi" })
    expect(call(f)[0]).toBe("http://localhost:3001/inventory?low_only=true&search=kopi")

    f = mockOk()
    await adjustStockApi("p1", { mode: "add", qty: 5, note: "Restock" })
    expect(call(f)[0]).toBe("http://localhost:3001/inventory/p1/adjust")
    expect(call(f)[1].body).toBe(JSON.stringify({ mode: "add", qty: 5, note: "Restock" }))

    f = mockOk()
    await setLowStockThresholdApi("p1", 3)
    expect(call(f)[1].body).toBe(JSON.stringify({ low_stock_threshold: 3 }))

    f = mockOk([])
    await getStockMovementsApi("p1")
    expect(call(f)[0]).toBe("http://localhost:3001/inventory/p1/movements")
  })

  it("laporan & dashboard", async () => {
    let f = mockOk({})
    await getReportApi({ from: "2026-11-01", to: "2026-11-07" })
    expect(call(f)[0]).toBe("http://localhost:3001/report?from=2026-11-01&to=2026-11-07")
    f = mockOk({})
    await getDashboardApi()
    expect(call(f)[0]).toBe("http://localhost:3001/report/dashboard")
  })

  it("profil usaha", async () => {
    let f = mockOk({})
    await getTenantProfileApi()
    expect(call(f)[0]).toBe("http://localhost:3001/tenant/profile")
    f = mockOk({})
    await updateTenantProfileApi({ tax_percent: 10 })
    expect(call(f)[1].method).toBe("PATCH")
  })

  it("pengguna", async () => {
    let f = mockOk([])
    await getUsersApi()
    expect(call(f)[0]).toBe("http://localhost:3001/user")
    f = mockOk({})
    await createUserApi({ name: "A", email: "a@pos.com", role: "Kasir", password: "rahasia", pin: "1111" })
    expect(call(f)[1].method).toBe("POST")
    f = mockOk({})
    await updateUserApi("u1", { is_active: false })
    expect(call(f)[0]).toBe("http://localhost:3001/user/u1")
  })
})
