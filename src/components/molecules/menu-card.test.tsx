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
})
