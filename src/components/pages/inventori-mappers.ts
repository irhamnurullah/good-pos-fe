import type { InventoryItem, StockMovementItem } from "@/components/molecules/inventory-row"
import type { ApiInventoryItem, ApiStockMovement } from "@/lib/api"

/**
 * ID terenkripsi memakai IV acak sehingga berubah tiap respons; kunci baris memakai nama+SKU
 * (ditambah urutan bila kembar) agar status buka/riwayat tetap stabil setelah data dimuat ulang.
 */
export function mapInventoryItems(items: ApiInventoryItem[]): InventoryItem[] {
  const seen = new Map<string, number>()
  return items.map((i) => {
    const base = `${i.name}|${i.sku ?? ""}`
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return {
      id: i.id,
      rowKey: n === 0 ? base : `${base}|${n}`,
      name: i.name,
      sku: i.sku || "-",
      category: i.master_category?.name ?? "Tanpa kategori",
      stock: i.stock,
      lowStockThreshold: i.low_stock_threshold,
      status: i.stock_status,
    }
  })
}

export function mapStockMovement(m: ApiStockMovement): StockMovementItem {
  return {
    id: m.id,
    type: m.type,
    qtyChange: m.qty_change,
    stockAfter: m.stock_after,
    note: m.note ?? undefined,
    createdAt: m.created_at,
    userName: m.master_user?.name ?? undefined,
    invoice: m.customer_order?.invoice ?? undefined,
  }
}
