import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { MenuCard } from "./menu-card"

describe("MenuCard", () => {
  it("merender nama dan harga produk", () => {
    render(<MenuCard name="Iced Matcha" price="Rp25.000" />)
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("Rp25.000")).toBeInTheDocument()
  })

  it("memanggil onSelect ketika kartu produk diklik", () => {
    const handleSelect = vi.fn()
    render(<MenuCard name="Iced Matcha" price="Rp25.000" onSelect={handleSelect} />)
    fireEvent.click(screen.getByRole("button"))
    expect(handleSelect).toHaveBeenCalledTimes(1)
  })

  it("menampilkan caption varian bila diberikan", () => {
    render(<MenuCard name="Kopi Susu" price="Rp20.000" caption="2 varian" />)
    expect(screen.getByText("2 varian")).toBeInTheDocument()
  })

  it("stok habis: label Habis tampil dan kartu tidak bisa dipilih", () => {
    const handleSelect = vi.fn()
    render(<MenuCard name="Iced Matcha" price="Rp25.000" soldOut onSelect={handleSelect} />)
    expect(screen.getByText("Habis")).toBeInTheDocument()
    const btn = screen.getByRole("button")
    expect(btn).toBeDisabled()
    fireEvent.click(btn)
    expect(handleSelect).not.toHaveBeenCalled()
  })
})
