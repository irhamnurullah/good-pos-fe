import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { DialogShell } from "./dialog-shell"

describe("DialogShell", () => {
  it("merender judul, isi, dan footer", () => {
    render(
      <DialogShell title="Judul" description="Deskripsi" onClose={vi.fn()} footer={<button>OK</button>}>
        <p>Isi</p>
      </DialogShell>,
    )
    expect(screen.getByRole("dialog", { name: "Judul" })).toBeInTheDocument()
    expect(screen.getByText("Deskripsi")).toBeInTheDocument()
    expect(screen.getByText("Isi")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "OK" })).toBeInTheDocument()
  })

  it("menutup lewat tombol dan tombol Escape", () => {
    const onClose = vi.fn()
    render(
      <DialogShell title="Judul" onClose={onClose} size="large">
        <p>Isi</p>
      </DialogShell>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }))
    fireEvent.keyDown(window, { key: "Escape" })
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
