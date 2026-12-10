import type { OrderData, OrderLineItem, OrderStatus } from "@/components/molecules/order-card"

/** Label status pesanan sesuai Figma: pending = "Ditahan". */
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  Menunggu: "Ditahan",
  Diproses: "Diproses",
  Selesai: "Selesai",
  Dibatalkan: "Dibatalkan",
}

/** "Cappuccino (Regular)" — nama produk + varian bila ada. */
export function formatItemName(item: Pick<OrderLineItem, "name" | "variantName">): string {
  if (!item.variantName || item.name.includes(`(${item.variantName})`)) return item.name
  return `${item.name} (${item.variantName})`
}

/** Total baris setelah diskon item. */
export function lineTotal(item: Pick<OrderLineItem, "price" | "quantity" | "discountPercent">) {
  const gross = item.price * item.quantity
  return gross - Math.round((gross * (item.discountPercent ?? 0)) / 100)
}

/** Label tipe order seperti di Figma ("Takeaway"). */
export function diningLabel(option: OrderData["diningOption"]): string {
  return option === "Take Away" ? "Takeaway" : option
}

/**
 * Status transaksi versi Figma (status bayar terpisah dari status pesanan):
 * - Lunas      = sudah dibayar (di awal maupun di akhir)
 * - Open Bill  = sedang diproses tetapi belum dibayar (bayar di akhir)
 * - Ditahan    = disimpan, belum diproses & belum dibayar
 * - Dibatalkan = cancelled
 */
export type TransactionStatus = "Lunas" | "Open Bill" | "Ditahan" | "Dibatalkan"

export function getTransactionStatus(order: OrderData): TransactionStatus {
  if (order.status === "Dibatalkan") return "Dibatalkan"
  if (order.isPaid) return "Lunas"
  return order.status === "Menunggu" ? "Ditahan" : "Open Bill"
}

/** Label metode bayar seperti Figma ("Transfer Bank"); kosong → "—". */
export function paymentLabel(method: string | undefined): string {
  if (!method || method === "-") return "—"
  return method === "Transfer/Bank" ? "Transfer Bank" : method
}

type StatusVariant = "warning" | "info" | "positive" | "danger"

/** Label gabungan status pesanan + status bayar (bayar di awal maupun di akhir). */
export function orderStatusInfo(order: OrderData): { label: string; variant: StatusVariant } {
  switch (order.status) {
    case "Menunggu":
      return { label: "Ditahan · Belum dibayar", variant: "warning" }
    case "Diproses":
      return order.isPaid
        ? { label: "Diproses · Lunas", variant: "info" }
        : { label: "Diproses · Belum dibayar", variant: "warning" }
    case "Selesai":
      return { label: "Selesai · Lunas", variant: "positive" }
    default:
      return { label: "Dibatalkan", variant: "danger" }
  }
}
