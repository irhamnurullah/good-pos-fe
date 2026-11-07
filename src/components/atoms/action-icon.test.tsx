import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ActionIcon } from "./action-icon"

describe("ActionIcon", () => {
  it.each(["plus", "edit", "download", "arrow-right", "shield", "scan", "printer", "database"] as const)(
    "merender ikon %s tersembunyi dari pembaca layar",
    (name) => {
      const { container } = render(<ActionIcon name={name} />)
      const svg = container.querySelector("svg")!
      expect(svg.getAttribute("data-icon")).toBe(name)
      expect(svg.getAttribute("aria-hidden")).toBe("true")
      expect(svg.getAttribute("class")).toContain("size-5")
    },
  )

  it("menerima className tambahan", () => {
    const { container } = render(<ActionIcon name="plus" className="size-4" />)
    expect(container.querySelector("svg")!.getAttribute("class")).toContain("size-4")
  })
})
