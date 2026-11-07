import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { PageLayout } from "./page-layout"

describe("PageLayout", () => {
  it("merender judul, sidebar, dan konten", () => {
    render(
      <PageLayout title="Inventori" activeMenu="inventory">
        <p>Isi halaman</p>
      </PageLayout>,
    )
    expect(screen.getByRole("heading", { name: "Inventori" })).toBeInTheDocument()
    expect(screen.getByText("Isi halaman")).toBeInTheDocument()
    expect(screen.getByText("Kopi Rembulan")).toBeInTheDocument()
  })

  it("menerapkan lebar sempit", () => {
    render(
      <PageLayout title="Profil" activeMenu="profile" contentWidth="narrow">
        <p>Form</p>
      </PageLayout>,
    )
    expect(screen.getByText("Form").parentElement?.className).toContain("max-w-[976px]")
  })
})
