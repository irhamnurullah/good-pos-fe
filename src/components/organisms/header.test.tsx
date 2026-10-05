import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { Header } from "./header"

describe("Header", () => {
  it("merender judul halaman dan info pengguna", () => {
    render(<Header title="Kasir" userName="Ayu Lestari" userRole="Supervisor" />)
    expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
    expect(screen.getByText("Ayu Lestari")).toBeInTheDocument()
    expect(screen.getByText("Supervisor")).toBeInTheDocument()
    expect(screen.getByText("AL")).toBeInTheDocument()
  })

  it("merender status sinkronisasi", () => {
    render(<Header syncStatus="Tersinkron · 18.05" />)
    expect(screen.getByText("Tersinkron · 18.05")).toBeInTheDocument()
  })

  it("menghitung inisial otomatis dari userName jika userInitials tidak disediakan", () => {
    render(<Header userName="Budi Santoso" />)
    expect(screen.getByText("Budi Santoso")).toBeInTheDocument()
    expect(screen.getByText("BS")).toBeInTheDocument()
  })

  it("memanggil onLogout ketika tombol Keluar diklik", () => {
    const handleLogout = vi.fn()
    render(<Header onLogout={handleLogout} />)

    const logoutBtn = screen.getByRole("button", { name: "Keluar sesi" })
    expect(logoutBtn).toBeInTheDocument()
    fireEvent.click(logoutBtn)
    expect(handleLogout).toHaveBeenCalledTimes(1)
  })
})
