import { describe, expect, it } from "vitest"
import { calcOrderTotals, DEFAULT_PRICING } from "./order-calc"

describe("calcOrderTotals (cermin backend)", () => {
  it("contoh Figma: 50.000 + service 10% + PPN 11% → 61.100, pembulatan 50", () => {
    const t = calcOrderTotals([{ price: 50000, quantity: 1 }], "dine-in", {
      ...DEFAULT_PRICING,
      serviceChargePercent: 10,
    })
    expect(t).toEqual({
      subtotal: 50000,
      discountTotal: 0,
      serviceCharge: 5000,
      tax: 6050,
      rounding: 50,
      total: 61100,
    })
  })

  it("sama dengan hasil backend untuk varian + diskon (68.800)", () => {
    const t = calcOrderTotals(
      [
        { price: 25000, quantity: 2 },
        { price: 10000, quantity: 1, discountPercent: 10 },
      ],
      "dine-in",
    )
    expect(t.subtotal).toBe(59000)
    expect(t.discountTotal).toBe(1000)
    expect(t.serviceCharge).toBe(2950)
    expect(t.tax).toBe(6815)
    expect(t.total).toBe(68800)
  })

  it("takeaway tanpa service bila service hanya dine-in", () => {
    const t = calcOrderTotals([{ price: 25000, quantity: 1 }], "takeaway")
    expect(t.serviceCharge).toBe(0)
    expect(t.total).toBe(27800)
  })
})
