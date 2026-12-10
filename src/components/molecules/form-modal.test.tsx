import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { FormModal } from "./form-modal"

describe("FormModal", () => {
  it("tidak merender apa pun saat tertutup", () => {
    const { container } = render(
      <FormModal isOpen={false} title="Judul" onClose={vi.fn()}>
        isi
      </FormModal>,
    )
    expect(container.firstChild).toBeNull()
  })

  it("merender judul, isi, footer, dan menutup lewat tombol X / Escape", () => {
    const handleClose = vi.fn()
    render(
      <FormModal isOpen title="Tipe Order" closeLabel="Tutup" onClose={handleClose} footer={<span>footer</span>}>
        <p>isi modal</p>
      </FormModal>,
    )
    expect(screen.getByRole("dialog", { name: "Tipe Order" })).toBeInTheDocument()
    expect(screen.getByText("isi modal")).toBeInTheDocument()
    expect(screen.getByText("footer")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }))
    fireEvent.keyDown(window, { key: "Escape" })
    expect(handleClose).toHaveBeenCalledTimes(2)
  })
})
