import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Avatar } from "./avatar"

describe("Avatar", () => {
  it("merender inisial teks avatar", () => {
    render(<Avatar>AL</Avatar>)
    expect(screen.getByText("AL")).toBeInTheDocument()
  })

  it("menerapkan bentuk rounded untuk logo", () => {
    render(<Avatar shape="rounded" size="medium">KO</Avatar>)
    const el = screen.getByText("KO")
    expect(el.className).toContain("rounded-control")
    expect(el.className).toContain("size-9")
  })
})
