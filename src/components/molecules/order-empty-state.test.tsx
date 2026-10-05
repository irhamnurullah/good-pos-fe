import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { OrderEmptyState } from "./order-empty-state"

describe("OrderEmptyState", () => {
  it("merender ilustrasi dan teks keranjang kosong", () => {
    render(<OrderEmptyState />)
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
    expect(screen.getByText("Tambah produk untuk membuat pesanan.")).toBeInTheDocument()
    expect(screen.getByAltText("Keranjang kosong")).toBeInTheDocument()
  })
})
