import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { KasirLayout } from "./kasir-layout"

describe("KasirLayout", () => {
  it("merender layout dengan header, sidebar, konten utama, dan panel pesanan", () => {
    render(
      <KasirLayout
        orderPanel={<div data-testid="test-order-panel">Panel Pesanan</div>}
      >
        <div data-testid="test-content">Katalog Produk</div>
      </KasirLayout>,
    )
    expect(screen.getByText("Katalog Produk")).toBeInTheDocument()
    expect(screen.getByText("Panel Pesanan")).toBeInTheDocument()
    expect(screen.getByText("Kopi Rembulan")).toBeInTheDocument()
  })
})
