import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Button } from "./button"

describe("Button", () => {
  it("merender teks dengan benar", () => {
    render(<Button>Simpan</Button>)
    expect(screen.getByRole("button", { name: "Simpan" })).toBeInTheDocument()
  })

  it("menerapkan status disabled", () => {
    render(<Button disabled>Nonaktif</Button>)
    expect(screen.getByRole("button", { name: "Nonaktif" })).toBeDisabled()
  })
})
