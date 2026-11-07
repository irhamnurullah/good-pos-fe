import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { ProductItem } from "./product-table-row"
import { ProductTableRow } from "./product-table-row"

const product: ProductItem = {
  id: "p1",
  name: "Kopi Susu Gula Aren",
  sku: "KPI-001",
  category: "Minuman",
  price: 22000,
  stock: 64,
  status: "active",
  variants: [
    { id: "v1", name: "Panas", priceDelta: 0, isActive: true },
    { id: "v2", name: "Es", priceDelta: 2000, isActive: true },
  ],
}

describe("ProductTableRow", () => {
  it("merender kolom sesuai Figma: nama, SKU, kategori, harga, variant, stok", () => {
    render(<ProductTableRow product={product} />)
    expect(screen.getByText("Kopi Susu Gula Aren")).toBeInTheDocument()
    expect(screen.getByText("KPI-001")).toBeInTheDocument()
    expect(screen.getByText("Minuman")).toBeInTheDocument()
    expect(screen.getByText("Rp22.000")).toBeInTheDocument()
    expect(screen.getByText("2 Variant")).toBeInTheDocument()
    expect(screen.getByText("64")).toBeInTheDocument()
    expect(screen.getByText("KO")).toBeInTheDocument()
  })

  it("menampilkan '-' bila tanpa varian dan label Nonaktif", () => {
    render(<ProductTableRow product={{ ...product, variants: [], status: "inactive" }} />)
    expect(screen.getByText("-")).toBeInTheDocument()
    expect(screen.getByText("Nonaktif")).toBeInTheDocument()
  })

  it("memanggil onEdit dan onDelete", () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    render(<ProductTableRow product={product} onEdit={onEdit} onDelete={onDelete} />)
    fireEvent.click(screen.getByRole("button", { name: "Ubah Kopi Susu Gula Aren" }))
    fireEvent.click(screen.getByRole("button", { name: "Hapus Kopi Susu Gula Aren" }))
    expect(onEdit).toHaveBeenCalledWith(product)
    expect(onDelete).toHaveBeenCalledWith(product)
  })

  it("menyembunyikan tindakan bila tidak berhak mengelola", () => {
    render(<ProductTableRow product={product} canManage={false} />)
    expect(screen.queryByRole("button", { name: /Ubah/ })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Hapus/ })).not.toBeInTheDocument()
  })
})
