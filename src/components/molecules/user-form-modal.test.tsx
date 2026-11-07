import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { UserFormModal } from "./user-form-modal"
import type { ApiUser } from "@/lib/api/users"

const user: ApiUser = {
  id: "enc:1",
  name: "Ayu Lestari",
  email: "supervisor@pos.com",
  phone_number: "0812",
  role: "Supervisor",
  is_active: true,
  last_active_at: null,
  created_at: "2026-03-20T08:00:00Z",
  updated_at: "2026-03-20T08:00:00Z",
}

function setup(props: Partial<Parameters<typeof UserFormModal>[0]> = {}) {
  const onCreate = vi.fn().mockResolvedValue(undefined)
  const onUpdate = vi.fn().mockResolvedValue(undefined)
  const onClose = vi.fn()
  render(<UserFormModal isOpen onClose={onClose} onCreate={onCreate} onUpdate={onUpdate} {...props} />)
  return { onCreate, onUpdate, onClose }
}

describe("UserFormModal", () => {
  it("tidak merender apa pun saat tertutup", () => {
    render(<UserFormModal isOpen={false} onClose={vi.fn()} onCreate={vi.fn()} onUpdate={vi.fn()} />)
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("menampilkan error validasi saat tambah dengan form kosong", async () => {
    const { onCreate } = setup()
    fireEvent.click(screen.getByRole("button", { name: "Tambah Pengguna" }))
    expect(await screen.findByText("Nama wajib diisi")).toBeInTheDocument()
    expect(screen.getByText("Email wajib diisi")).toBeInTheDocument()
    expect(screen.getByText("Password wajib diisi")).toBeInTheDocument()
    expect(screen.getByText("PIN wajib diisi")).toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })

  it("membuat pengguna baru dengan data valid", async () => {
    const { onCreate, onClose } = setup()
    fireEvent.change(screen.getByLabelText("Nama"), { target: { value: "Doni" } })
    fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: "doni@pos.com" } })
    fireEvent.change(screen.getByLabelText(/^Peran/), { target: { value: "Kasir" } })
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "rahasia1" } })
    fireEvent.change(screen.getByLabelText(/^PIN/), { target: { value: "12a34" } })
    fireEvent.click(screen.getByRole("button", { name: "Tambah Pengguna" }))
    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith({
        name: "Doni",
        email: "doni@pos.com",
        phone_number: undefined,
        role: "Kasir",
        password: "rahasia1",
        pin: "1234",
      }),
    )
    expect(onClose).toHaveBeenCalled()
  })

  it("menolak PIN dan password yang terlalu pendek", async () => {
    setup({ user })
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "123" } })
    fireEvent.change(screen.getByLabelText(/^PIN/), { target: { value: "12" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }))
    expect(await screen.findByText("Password minimal 6 karakter")).toBeInTheDocument()
    expect(screen.getByText("PIN harus 4 digit angka")).toBeInTheDocument()
  })

  it("mode ubah hanya mengirim field yang berubah dan email tidak bisa diedit", async () => {
    const { onUpdate } = setup({ user })
    expect(screen.getByLabelText(/^Email/)).toBeDisabled()
    fireEvent.change(screen.getByLabelText(/^Peran/), { target: { value: "Kasir" } })
    fireEvent.click(screen.getByLabelText("Akun aktif"))
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }))
    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith("enc:1", { role: "Kasir", is_active: false }))
  })

  it("akun sendiri tidak bisa mengubah peran dan status", () => {
    setup({ user, isSelf: true })
    expect(screen.getByLabelText(/^Peran/)).toBeDisabled()
    expect(screen.getByLabelText("Akun aktif")).toBeDisabled()
  })

  it("menampilkan pesan error dari server", async () => {
    const onCreate = vi.fn().mockRejectedValue(new Error("Email sudah terdaftar"))
    render(<UserFormModal isOpen onClose={vi.fn()} onCreate={onCreate} onUpdate={vi.fn()} />)
    fireEvent.change(screen.getByLabelText("Nama"), { target: { value: "Doni" } })
    fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: "kasir@pos.com" } })
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: "rahasia1" } })
    fireEvent.change(screen.getByLabelText(/^PIN/), { target: { value: "1234" } })
    fireEvent.click(screen.getByRole("button", { name: "Tambah Pengguna" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Email sudah terdaftar")
  })
})
