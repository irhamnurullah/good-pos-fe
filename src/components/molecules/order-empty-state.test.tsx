import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { OrderEmptyState } from "./order-empty-state"

describe("OrderEmptyState", () => {
  it("merender ilustrasi dan teks keranjang kosong secara default", () => {
    const { container } = render(<OrderEmptyState />)
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
    expect(screen.getByText("Tambah produk untuk membuat pesanan.")).toBeInTheDocument()
    expect(container.querySelector('img[src="/assets/kasir/empty-cart.svg"]')).not.toBeNull()
  })

  it("mendukung judul, deskripsi, dan aksi kustom", () => {
    render(
      <OrderEmptyState
        title="Belum ada produk"
        description="Buat produk untuk memulai transaksi."
        action={<button type="button">Tambah Produk</button>}
      />,
    )
    expect(screen.getByText("Belum ada produk")).toBeInTheDocument()
    expect(screen.getByText("Buat produk untuk memulai transaksi.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Tambah Produk" })).toBeInTheDocument()
  })
})
