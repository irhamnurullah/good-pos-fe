import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { PenggunaPage } from "./pengguna-page"
import * as usersApi from "@/lib/api/users"
import { AuthProvider } from "@/contexts/auth-context"
import type { ApiUser } from "@/lib/api/users"

const base = { phone_number: "", updated_at: "2026-01-01T00:00:00Z" }
const users: ApiUser[] = [
  { ...base, id: "enc:a", name: "Rina Kartika", email: "pemilik@pos.com", role: "Pemilik", is_active: true, last_active_at: "2026-10-05T12:59:00", created_at: "2026-01-01T00:00:00Z" },
  { ...base, id: "enc:b", name: "Ayu Lestari", email: "supervisor@pos.com", role: "Supervisor", is_active: true, last_active_at: null, created_at: "2026-03-20T15:00:00" },
  { ...base, id: "enc:c", name: "Doni Saputra", email: "kasir@pos.com", role: "Kasir", is_active: false, last_active_at: null, created_at: "2026-03-20T15:00:00" },
]

function renderAs(role: string, email = "pemilik@pos.com") {
  return render(
    <AuthProvider
      skipInitialCheck
      initialUser={{ id: "enc:berbeda-iv", name: "Rina Kartika", email, role }}
    >
      <PenggunaPage onSelectMenu={vi.fn()} userName="Rina Kartika" userRole={role} />
    </AuthProvider>,
  )
}

describe("PenggunaPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(usersApi, "getUsersApi").mockResolvedValue(users)
  })

  it("merender daftar pengguna dengan penanda (Anda) via email, peran, dan status", async () => {
    renderAs("Pemilik")
    expect(screen.getByRole("heading", { name: "Pengguna & Hak Akses" })).toBeInTheDocument()
    expect(await screen.findByText("Ayu Lestari")).toBeInTheDocument()
    expect(screen.getByText(/3 akun terdaftar/)).toBeInTheDocument()
    const list = screen.getByRole("region", { name: "Daftar pengguna" })
    expect(within(list).getAllByText("(Anda)")).toHaveLength(1)
    expect(within(list).getByText("Terakhir aktif 05 Okt 2026, 12.59")).toBeInTheDocument()
    expect(within(list).getAllByText("Dibuat 20 Mar 2026, 15.00")).toHaveLength(2)
    expect(within(list).getByText("Nonaktif")).toBeInTheDocument()
    expect(within(list).getByText("Pemilik").className).toContain("bg-info-subtle")
    expect(within(list).getAllByText("••••")).toHaveLength(3)
  })

  it("menampilkan kartu hak akses per peran", async () => {
    renderAs("Pemilik")
    await screen.findByText("Ayu Lestari")
    expect(screen.getByText("Akses penuh termasuk laporan, profil usaha, dan pengelolaan akun.")).toBeInTheDocument()
    expect(screen.getByText("Kelola produk, inventori, dan laporan. Tidak bisa mengubah akun.")).toBeInTheDocument()
    const kasir = screen.getByRole("list", { name: "Menu Kasir" })
    expect(within(kasir).queryByText("Dashboard")).toBeNull()
    expect(within(kasir).getByText("Transaksi")).toBeInTheDocument()
  })

  it("Pemilik dapat menambah pengguna baru", async () => {
    const created: ApiUser = { ...base, id: "enc:d", name: "Budi", email: "budi@pos.com", role: "Kasir", is_active: true, last_active_at: null, created_at: "2026-10-06T09:00:00" }
    const create = vi.spyOn(usersApi, "createUserApi").mockResolvedValue(created)
    renderAs("Pemilik")
    await screen.findByText("Ayu Lestari")
    fireEvent.click(screen.getByRole("button", { name: "Tambah Pengguna" }))
    const dialog = screen.getByRole("dialog")
    fireEvent.change(within(dialog).getByLabelText("Nama"), { target: { value: "Budi" } })
    fireEvent.change(within(dialog).getByLabelText(/^Email/), { target: { value: "budi@pos.com" } })
    fireEvent.change(within(dialog).getByLabelText(/^Password/), { target: { value: "rahasia1" } })
    fireEvent.change(within(dialog).getByLabelText(/^PIN/), { target: { value: "5678" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Tambah Pengguna" }))
    await waitFor(() => expect(create).toHaveBeenCalled())
    expect(await screen.findByText("Budi")).toBeInTheDocument()
    expect(screen.getByText(/4 akun terdaftar/)).toBeInTheDocument()
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("Pemilik mengubah pengguna lain; akun sendiri terkunci peran/statusnya", async () => {
    const update = vi.spyOn(usersApi, "updateUserApi").mockResolvedValue({ ...users[2], id: "enc:c2", is_active: true })
    renderAs("Pemilik")
    await screen.findByText("Ayu Lestari")
    fireEvent.click(screen.getByRole("button", { name: "Ubah Rina Kartika" }))
    expect(within(screen.getByRole("dialog")).getByLabelText(/^Peran/)).toBeDisabled()
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Batal" }))

    fireEvent.click(screen.getByRole("button", { name: "Ubah Doni Saputra" }))
    fireEvent.click(within(screen.getByRole("dialog")).getByLabelText("Akun aktif"))
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan perubahan" }))
    await waitFor(() => expect(update).toHaveBeenCalledWith("enc:c", { is_active: true }))
    await waitFor(() => expect(screen.queryByText("Nonaktif")).toBeNull())
  })

  it("Supervisor hanya melihat daftar tanpa aksi", async () => {
    renderAs("Supervisor", "supervisor@pos.com")
    await screen.findByText("Ayu Lestari")
    expect(screen.queryByRole("button", { name: "Tambah Pengguna" })).toBeNull()
    expect(screen.queryByRole("button", { name: /^Ubah / })).toBeNull()
  })

  it("menampilkan error saat gagal memuat", async () => {
    vi.spyOn(usersApi, "getUsersApi").mockRejectedValue(new Error("Gagal koneksi"))
    renderAs("Pemilik")
    expect(await screen.findByRole("alert")).toHaveTextContent("Gagal koneksi")
  })
})
