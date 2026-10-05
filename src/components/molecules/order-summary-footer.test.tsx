import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderSummaryFooter } from "./order-summary-footer"

describe("OrderSummaryFooter", () => {
  it("merender total Rp0 dan tombol dalam status disabled jika keranjang kosong", () => {
    render(<OrderSummaryFooter total={0} />)
    expect(screen.getByText("Rp0")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Bayar" })).toBeDisabled()
  })

  it("merender total terformat dan tombol aktif jika ada nilai total", () => {
    const handlePay = vi.fn()
    render(<OrderSummaryFooter total={50000} onPay={handlePay} />)
    expect(screen.getByText("Rp 50.000")).toBeInTheDocument()

    const payButton = screen.getByRole("button", { name: "Bayar" })
    expect(payButton).not.toBeDisabled()
    fireEvent.click(payButton)
    expect(handlePay).toHaveBeenCalledTimes(1)
  })
})
