import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { LineIcon } from "./line-icon"

describe("LineIcon", () => {
  it("merender ikon sesuai nama dan class tambahan", () => {
    const { container } = render(<LineIcon name="trash" className="size-6" />)
    const svg = container.querySelector("svg")
    expect(svg).toHaveAttribute("data-icon", "trash")
    expect(svg?.getAttribute("class")).toContain("size-6")
    expect(svg).toHaveAttribute("aria-hidden")
  })
})
