import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderSummaryFooter } from "./order-summary-footer"

const breakdown = { subtotal: 50000, serviceCharge: 5000, tax: 6050, taxPercent: 11, rounding: 50 }

describe("OrderSummaryFooter", () => {
  it("merender total Rp0 dan tombol dalam status disabled jika keranjang kosong", () => {
    render(<OrderSummaryFooter total={0} />)
    expect(screen.getByText("Rp0")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Bayar" })).toBeDisabled()
  })

  it("merender total terformat dan tombol aktif jika ada nilai total", () => {
    const handlePay = vi.fn()
    const handleSave = vi.fn()
    render(<OrderSummaryFooter total={62000} onPay={handlePay} onSave={handleSave} />)
    expect(screen.getByText("Rp62.000")).toBeInTheDocument()

    const payButton = screen.getByRole("button", { name: "Bayar" })
    expect(payButton).not.toBeDisabled()
    expect(payButton.className).toContain("bg-primary")
    fireEvent.click(payButton)
    expect(handlePay).toHaveBeenCalledTimes(1)

    const saveButton = screen.getByRole("button", { name: "Simpan" })
    expect(saveButton.className).toContain("border-primary")
    fireEvent.click(saveButton)
    expect(handleSave).toHaveBeenCalledTimes(1)
  })

  it("membuka rincian Subtotal / Service Charge / PPN / Pembulatan", () => {
    render(<OrderSummaryFooter total={62000} breakdown={breakdown} />)
    expect(screen.queryByText("Service Charge")).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan rincian total" }))
    expect(screen.getByText("Subtotal")).toBeInTheDocument()
    expect(screen.getByText("Rp50.000")).toBeInTheDocument()
    expect(screen.getByText("Service Charge")).toBeInTheDocument()
    expect(screen.getByText("PPN (11%)")).toBeInTheDocument()
    expect(screen.getByText("Rp6.050")).toBeInTheDocument()
    expect(screen.getByText("Pembulatan")).toBeInTheDocument()
    expect(screen.getByText("Rp50")).toBeInTheDocument()
  })

  it("menonaktifkan tombol saat sedang mengirim", () => {
    render(<OrderSummaryFooter total={62000} isSubmitting />)
    expect(screen.getByRole("button", { name: "Bayar" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled()
  })
})
