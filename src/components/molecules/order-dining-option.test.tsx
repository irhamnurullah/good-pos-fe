import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderDiningOption } from "./order-dining-option"

describe("OrderDiningOption", () => {
  it("merender opsi bersantap Dine In secara default", () => {
    render(<OrderDiningOption />)
    expect(screen.getByText("Dine In")).toBeInTheDocument()
    expect(screen.getByText("Tambah customer")).toBeInTheDocument()
  })

  it("dapat mengganti opsi bersantap saat diklik", () => {
    const handleChange = vi.fn()
    render(<OrderDiningOption diningOption="Dine In" onDiningOptionChange={handleChange} />)
    fireEvent.click(screen.getByText("Dine In"))
    expect(handleChange).toHaveBeenCalledWith("Take Away")
  })
})
