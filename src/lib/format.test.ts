import { describe, expect, it } from "vitest"
import { formatDateTime, formatRupiah, toApiDate } from "./format"

describe("format", () => {
  it("formatRupiah memakai pemisah ribuan id-ID", () => {
    expect(formatRupiah(61050)).toBe("Rp61.050")
    expect(formatRupiah(61050, { spaced: true })).toBe("Rp 61.050")
    expect(formatRupiah(-50000)).toBe("-Rp50.000")
    expect(formatRupiah(0)).toBe("Rp0")
  })

  it("toApiDate memakai tanggal lokal", () => {
    expect(toApiDate(new Date(2026, 10, 7, 23, 30))).toBe("2026-11-07")
  })

  it("formatDateTime menghasilkan jam dengan titik", () => {
    expect(formatDateTime(new Date(2026, 7, 19, 16, 49))).toMatch(/19 Agu.* 2026, 16\.49/)
    expect(formatDateTime(null)).toBe("-")
  })
})
