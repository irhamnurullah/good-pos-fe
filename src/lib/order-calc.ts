/**
 * Cermin perhitungan total di backend (`BE-DEV/src/common/utils/order-calc.util.ts`).
 * Dipakai untuk PREVIEW di layar kasir; nilai final tetap dari respons server.
 *
 * Urutan: subtotal (setelah diskon item) → service charge → PPN atas (subtotal + service)
 * → pembulatan ke atas ke kelipatan `roundingUnit`.
 */
export interface PricingSettings {
  taxPercent: number
  serviceChargePercent: number
  serviceDineInOnly: boolean
  roundingUnit: number
}

export const DEFAULT_PRICING: PricingSettings = {
  taxPercent: 11,
  serviceChargePercent: 5,
  serviceDineInOnly: true,
  roundingUnit: 100,
}

export interface CalcLine {
  price: number
  quantity: number
  discountPercent?: number
}

export interface OrderTotals {
  subtotal: number
  discountTotal: number
  serviceCharge: number
  tax: number
  rounding: number
  total: number
}

export function calcOrderTotals(
  lines: CalcLine[],
  orderType: "dine-in" | "takeaway" | "delivery" | string,
  settings: PricingSettings = DEFAULT_PRICING,
): OrderTotals {
  let subtotal = 0
  let discountTotal = 0
  for (const line of lines) {
    const gross = line.price * line.quantity
    const discount = Math.round((gross * (line.discountPercent ?? 0)) / 100)
    subtotal += Math.max(0, gross - discount)
    discountTotal += discount
  }

  const serviceApplies = !settings.serviceDineInOnly || orderType === "dine-in"
  const serviceCharge = serviceApplies
    ? Math.round((subtotal * settings.serviceChargePercent) / 100)
    : 0
  const tax = Math.round(((subtotal + serviceCharge) * settings.taxPercent) / 100)
  const raw = subtotal + serviceCharge + tax
  const unit = settings.roundingUnit > 0 ? settings.roundingUnit : 1
  const total = Math.ceil(raw / unit) * unit

  return { subtotal, discountTotal, serviceCharge, tax, rounding: total - raw, total }
}
