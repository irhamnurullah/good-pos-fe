import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { SalesTrendChart } from "./sales-trend-chart"

describe("SalesTrendChart", () => {
  it("merender satu batang per hari dengan tinggi proporsional", () => {
    render(
      <SalesTrendChart
        data={[
          { date: "2026-10-01", total: 100000, transactions: 4 },
          { date: "2026-10-02", total: 50000, transactions: 2 },
          { date: "2026-10-03", total: 0, transactions: 0 },
        ]}
      />,
    )
    const bars = screen.getAllByTestId("trend-bar")
    expect(bars).toHaveLength(3)
    expect(bars[0].style.height).toBe("100%")
    expect(bars[1].style.height).toBe("50%")
    expect(bars[2].style.height).toBe("2px")
    expect(bars[0].className).toContain("bg-primary")
    expect(bars[2].className).toContain("bg-border-subtle")
  })

  it("menyediakan label aksesibel per batang", () => {
    render(<SalesTrendChart data={[{ date: "2026-10-05", total: 30303, transactions: 1 }]} />)
    expect(screen.getByRole("list", { name: "Tren penjualan harian" })).toBeInTheDocument()
    expect(screen.getByRole("listitem").getAttribute("aria-label")).toContain("Rp 30.303")
  })

  it("tetap aman ketika data kosong", () => {
    render(<SalesTrendChart data={[]} />)
    expect(screen.queryAllByTestId("trend-bar")).toHaveLength(0)
  })
})
