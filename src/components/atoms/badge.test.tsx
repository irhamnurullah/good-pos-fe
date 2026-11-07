import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Badge } from "./badge"

describe("Badge", () => {
  it("merender konten badge dengan benar", () => {
    render(<Badge>Tersinkron</Badge>)
    expect(screen.getByText("Tersinkron")).toBeInTheDocument()
  })

  it("menerapkan varian positive dengan tepat", () => {
    render(<Badge variant="positive">Aktif</Badge>)
    const el = screen.getByText("Aktif")
    expect(el.className).toContain("bg-positive-subtle")
    expect(el.className).toContain("text-positive-foreground")
  })

  it("menerapkan varian brand dengan tepat", () => {
    render(<Badge variant="brand" size="small">5</Badge>)
    const el = screen.getByText("5")
    expect(el.className).toContain("bg-primary")
    expect(el.className).toContain("text-primary-foreground")
  })

  it.each([
    ["warning", "bg-warning-subtle", "text-warning"],
    ["danger", "bg-danger-subtle", "text-danger-foreground"],
    ["info", "bg-info-subtle", "text-info-foreground"],
  ] as const)("menerapkan varian %s dengan token yang benar", (variant, bg, text) => {
    render(<Badge variant={variant} size="small">{variant}</Badge>)
    const el = screen.getByText(variant)
    expect(el.className).toContain(bg)
    expect(el.className).toContain(text)
  })
})
