import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CategoryPill } from "./category-pill"

describe("CategoryPill", () => {
  it("merender label dengan benar", () => {
    render(<CategoryPill label="Makanan" />)
    expect(screen.getByRole("button", { name: "Makanan" })).toBeInTheDocument()
  })

  it("menerapkan status active pada pill", () => {
    render(<CategoryPill label="Semua" active />)
    const btn = screen.getByRole("button", { name: "Semua" })
    expect(btn.className).toContain("border-primary")
    expect(btn.className).toContain("bg-primary-subtle")
    expect(btn.className).toContain("text-primary")
  })

  it("merespons aksi klik", () => {
    const handleClick = vi.fn()
    render(<CategoryPill label="Minuman" onClick={handleClick} />)
    fireEvent.click(screen.getByRole("button", { name: "Minuman" }))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })
})
