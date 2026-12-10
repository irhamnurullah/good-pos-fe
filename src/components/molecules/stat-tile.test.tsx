import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { StatTile } from "./stat-tile"

describe("StatTile", () => {
  it("merender label dan nilai", () => {
    render(<StatTile label="Pajak" value="Rp 1.100" />)
    expect(screen.getByText("Pajak")).toBeInTheDocument()
    expect(screen.getByText("Rp 1.100")).toBeInTheDocument()
  })

  it("varian default memakai latar surface-alt", () => {
    const { container } = render(<StatTile label="Pajak" value="Rp 0" />)
    expect((container.firstChild as HTMLElement).className).toContain("bg-surface-alt")
  })

  it("varian highlight memakai token info", () => {
    const { container } = render(<StatTile label="Total diterima" value="Rp 0" variant="highlight" />)
    const root = container.firstChild as HTMLElement
    expect(root.className).toContain("bg-info-subtle")
    expect(screen.getByText("Rp 0").className).toContain("text-info-foreground")
  })
})
