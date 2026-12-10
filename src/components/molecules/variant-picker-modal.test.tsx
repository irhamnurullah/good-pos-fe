import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { VariantPickerModal } from "./variant-picker-modal"

const variants = [
  { id: "v1", name: "Regular", priceDelta: 0 },
  { id: "v2", name: "Large", priceDelta: 5000 },
]

describe("VariantPickerModal", () => {
  it("merender varian beserta tambahan harga", () => {
    render(
      <VariantPickerModal isOpen productName="Kopi Susu" basePrice={20000} variants={variants} onSelect={vi.fn()} onClose={vi.fn()} />,
    )
    expect(screen.getByText("Pilih Varian")).toBeInTheDocument()
    expect(screen.getByText("Kopi Susu")).toBeInTheDocument()
    expect(screen.getByText("+Rp0")).toBeInTheDocument()
    expect(screen.getByText("+Rp5.000")).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /Regular/ })).toHaveAttribute("aria-checked", "true")
  })

  it("memilih varian lalu menambah ke pesanan", () => {
    const handleSelect = vi.fn()
    render(
      <VariantPickerModal isOpen productName="Kopi Susu" basePrice={20000} variants={variants} onSelect={handleSelect} onClose={vi.fn()} />,
    )
    fireEvent.click(screen.getByRole("radio", { name: /Large/ }))
    const addBtn = screen.getByRole("button", { name: /Tambah ke Pesanan/ })
    expect(addBtn).toHaveTextContent("Rp25.000")
    fireEvent.click(addBtn)
    expect(handleSelect).toHaveBeenCalledWith(variants[1])
  })
})
