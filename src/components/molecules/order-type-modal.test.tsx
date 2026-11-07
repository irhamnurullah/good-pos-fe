import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderTypeModal } from "./order-type-modal"

describe("OrderTypeModal", () => {
  it("merender tiga tipe order dengan pilihan awal aktif", () => {
    render(<OrderTypeModal isOpen initialOption="Dine In" onSave={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByText("Tipe Order")).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Dine In" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("radio", { name: "Takeaway" })).toHaveAttribute("aria-checked", "false")
    expect(screen.getByRole("radio", { name: "Delivery" })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Dine In" }).className).toContain("border-primary")
  })

  it("menyimpan tipe Delivery beserta catatan platform", () => {
    const handleSave = vi.fn()
    render(<OrderTypeModal isOpen onSave={handleSave} onClose={vi.fn()} />)
    fireEvent.click(screen.getByRole("radio", { name: "Delivery" }))
    expect(screen.getByPlaceholderText("Contoh: Shopee Food")).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: " Shopee Food " } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(handleSave).toHaveBeenCalledWith("Delivery", "Shopee Food")
  })

  it("Takeaway dipetakan ke DiningOption 'Take Away'", () => {
    const handleSave = vi.fn()
    render(<OrderTypeModal isOpen onSave={handleSave} onClose={vi.fn()} />)
    fireEvent.click(screen.getByRole("radio", { name: "Takeaway" }))
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(handleSave).toHaveBeenCalledWith("Take Away", "")
  })
})
