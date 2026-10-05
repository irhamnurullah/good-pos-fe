import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { ProductItem } from "./product-table-row"
import { ProductTableRow } from "./product-table-row"

const dummyProduct: ProductItem = {
  id: "p1",
  name: "Iced Matcha",
  sku: "MTC-001",
  category: "Minuman",
  price: 25000,
  stock: 24,
  status: "active",
}

describe("ProductTableRow", () => {
  it("merender informasi produk dengan benar", () => {
    render(
      <table>
        <tbody>
          <ProductTableRow product={dummyProduct} />
        </tbody>
      </table>,
    )

    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("MTC-001")).toBeInTheDocument()
    expect(screen.getByText("Minuman")).toBeInTheDocument()
    expect(screen.getByText("Rp 25.000")).toBeInTheDocument()
    expect(screen.getByText("24 porsi")).toBeInTheDocument()
    expect(screen.getByText("Tersedia")).toBeInTheDocument()
    expect(screen.getByText("Aktif")).toBeInTheDocument()
  })

  it("menampilkan status stok menipis jika stok <= 5", () => {
    const lowStockProduct: ProductItem = {
      ...dummyProduct,
      stock: 3,
    }

    render(
      <table>
        <tbody>
          <ProductTableRow product={lowStockProduct} />
        </tbody>
      </table>,
    )

    expect(screen.getByText("3 porsi")).toBeInTheDocument()
    expect(screen.getByText("Stok Menipis")).toBeInTheDocument()
  })

  it("memicu onEdit saat tombol Ubah diklik", () => {
    const handleEdit = vi.fn()
    render(
      <table>
        <tbody>
          <ProductTableRow product={dummyProduct} onEdit={handleEdit} />
        </tbody>
      </table>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Ubah" }))
    expect(handleEdit).toHaveBeenCalledWith(dummyProduct)
  })

  it("memicu onDelete saat tombol Hapus diklik", () => {
    const handleDelete = vi.fn()
    render(
      <table>
        <tbody>
          <ProductTableRow product={dummyProduct} onDelete={handleDelete} />
        </tbody>
      </table>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Hapus" }))
    expect(handleDelete).toHaveBeenCalledWith(dummyProduct)
  })

  it("memicu onToggleStatus saat badge status diklik", () => {
    const handleToggle = vi.fn()
    render(
      <table>
        <tbody>
          <ProductTableRow product={dummyProduct} onToggleStatus={handleToggle} />
        </tbody>
      </table>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Aktif" }))
    expect(handleToggle).toHaveBeenCalledWith(dummyProduct)
  })
})
