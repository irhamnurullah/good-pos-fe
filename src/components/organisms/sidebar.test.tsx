import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { Sidebar } from "./sidebar"

describe("Sidebar", () => {
  it("merender info bisnis dan menu-menu kasir", () => {
    render(<Sidebar />)
    expect(screen.getByText("Kopi Rembulan")).toBeInTheDocument()
    expect(screen.getByText("Dashboard")).toBeInTheDocument()
    expect(screen.getByText("Kasir")).toBeInTheDocument()
    expect(screen.getByText("Pesanan")).toBeInTheDocument()
    expect(screen.getByText("Kunci Kasir")).toBeInTheDocument()
  })

  it("dapat memilih item menu yang berbeda", () => {
    const handleSelect = vi.fn()
    render(<Sidebar activeId="cashier" onSelectMenu={handleSelect} />)
    fireEvent.click(screen.getByText("Pesanan"))
    expect(handleSelect).toHaveBeenCalledWith("orders")
  })

  it("merespons tombol collapse sidebar", () => {
    const handleToggle = vi.fn()
    render(<Sidebar collapsed={false} onToggleCollapse={handleToggle} />)
    const toggleBtn = screen.getByRole("button", { name: "Tutup sidebar" })
    fireEvent.click(toggleBtn)
    expect(handleToggle).toHaveBeenCalledTimes(1)
  })
})
