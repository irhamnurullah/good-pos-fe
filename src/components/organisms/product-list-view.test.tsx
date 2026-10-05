import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { ProductItem } from "@/components/molecules/product-table-row"
import { ProductListView } from "./product-list-view"

const dummyProducts: ProductItem[] = [
  {
    id: "p1",
    name: "Iced Matcha",
    sku: "MTC-001",
    category: "Minuman",
    price: 25000,
    stock: 24,
    status: "active",
  },
  {
    id: "p2",
    name: "Roti Bakar Cokelat",
    sku: "RTB-002",
    category: "Makanan",
    price: 18000,
    stock: 4,
    status: "active",
  },
  {
    id: "p3",
    name: "Cheesecake Slice",
    sku: "CHK-003",
    category: "Dessert",
    price: 32000,
    stock: 12,
    status: "inactive",
  },
]

describe("ProductListView", () => {
  it("merender tabel produk dan seluruh kolom dengan benar", () => {
    render(
      <ProductListView
        products={dummyProducts}
        onAddProduct={vi.fn()}
        onEditProduct={vi.fn()}
        onDeleteProduct={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    )

    expect(screen.getByText("Daftar Produk")).toBeInTheDocument()
    expect(screen.getAllByText("Kategori").length).toBeGreaterThan(0)
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
    expect(screen.getByText("Cheesecake Slice")).toBeInTheDocument()
  })

  it("memicu onAddProduct saat tombol Tambah Produk diklik", () => {
    const handleAdd = vi.fn()
    render(
      <ProductListView
        products={dummyProducts}
        onAddProduct={handleAdd}
        onEditProduct={vi.fn()}
        onDeleteProduct={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: "+ Tambah Produk" }))
    expect(handleAdd).toHaveBeenCalledTimes(1)
  })

  it("memfilter produk berdasarkan pencarian input", () => {
    render(
      <ProductListView
        products={dummyProducts}
        onAddProduct={vi.fn()}
        onEditProduct={vi.fn()}
        onDeleteProduct={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    )

    const searchInput = screen.getByPlaceholderText("Cari nama produk atau SKU...")
    fireEvent.change(searchInput, { target: { value: "Matcha" } })

    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.queryByText("Roti Bakar Cokelat")).not.toBeInTheDocument()
  })

  it("memfilter produk berdasarkan chip kategori", () => {
    render(
      <ProductListView
        products={dummyProducts}
        onAddProduct={vi.fn()}
        onEditProduct={vi.fn()}
        onDeleteProduct={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: "Makanan" }))

    expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
    expect(screen.queryByText("Iced Matcha")).not.toBeInTheDocument()
  })

  it("menampilkan empty state jika produk kosong dan tombol tambah produk", () => {
    const handleAdd = vi.fn()
    render(
      <ProductListView
        products={[]}
        onAddProduct={handleAdd}
        onEditProduct={vi.fn()}
        onDeleteProduct={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    )

    expect(screen.getByText("Belum Ada Produk")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "+ Tambah Produk Sekarang" }))
    expect(handleAdd).toHaveBeenCalledTimes(1)
  })
})
