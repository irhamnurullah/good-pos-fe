import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ProductEditModal } from "./product-edit-modal"
import type { ProductItem } from "./product-table-row"

const dummyProduct: ProductItem = {
  id: "p1",
  name: "Iced Matcha",
  sku: "MTC-001",
  category: "Minuman",
  price: 25000,
  stock: 24,
  status: "active",
}

describe("ProductEditModal", () => {
  it("tidak merender apa pun saat isOpen false", () => {
    const { container } = render(
      <ProductEditModal isOpen={false} onClose={vi.fn()} onSave={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it("merender modal mode tambah produk saat product null", () => {
    render(
      <ProductEditModal isOpen={true} product={null} onClose={vi.fn()} onSave={vi.fn()} />,
    )

    expect(screen.getByText("Tambah Produk Baru")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Simpan Produk" })).toBeInTheDocument()
  })

  it("merender modal mode ubah data produk saat product diberikan", () => {
    render(
      <ProductEditModal
        isOpen={true}
        product={dummyProduct}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />
    )

    expect(screen.getByText("Ubah Data Produk")).toBeInTheDocument()
    expect(screen.getByDisplayValue("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByDisplayValue("MTC-001")).toBeInTheDocument()
    expect(screen.getByDisplayValue(25000)).toBeInTheDocument()
    expect(screen.getByDisplayValue(24)).toBeInTheDocument()
  })

  it("memanggil onSave dengan data yang diisi saat form disubmit", () => {
    const handleSave = vi.fn()
    render(
      <ProductEditModal
        isOpen={true}
        product={dummyProduct}
        onClose={vi.fn()}
        onSave={handleSave}
      />
    )

    const priceInput = screen.getByDisplayValue(25000)
    fireEvent.change(priceInput, { target: { value: "30000" } })

    fireEvent.click(screen.getByRole("button", { name: "Simpan Produk" }))

    expect(handleSave).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "p1",
        name: "Iced Matcha",
        price: 30000,
      }),
    )
  })

  it("memanggil onClose saat tombol Batal diklik", () => {
    const handleClose = vi.fn()
    render(
      <ProductEditModal
        isOpen={true}
        product={null}
        onClose={handleClose}
        onSave={vi.fn()}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: "Batal" }))
    expect(handleClose).toHaveBeenCalled()
  })
})
