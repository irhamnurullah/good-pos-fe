import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { PinPage } from "./pin-page"
import { AuthProvider } from "@/contexts/auth-context"
import { ApiError } from "@/lib/api/client"

describe("PinPage", () => {
  it("merender identitas tenant, subjudul, 4 titik, keypad, dan footer dengan benar", () => {
    render(
      <PinPage
        tenantName="Kopi Rembulan"
        tenantInitials="KO"
      />,
    )

    // Identitas tenant
    expect(screen.getByText("KO")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Kopi Rembulan" })).toBeInTheDocument()
    expect(
      screen.getByText("Masukkan PIN pemilik untuk membuka kasir"),
    ).toBeInTheDocument()

    // 4 titik indikator
    expect(screen.getByLabelText("Indikator PIN")).toBeInTheDocument()
    expect(screen.getAllByLabelText(/Digit \d kosong/)).toHaveLength(4)

    // Keypad angka
    for (let i = 0; i <= 9; i++) {
      expect(screen.getByRole("button", { name: new RegExp(String(i)) })).toBeInTheDocument()
    }
    expect(screen.getByRole("button", { name: "Hapus" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Hapus satu digit" })).toBeInTheDocument()

    // Badge dan tombol sinkron
    expect(screen.getByText("Tersinkron")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Sinkron" })).toBeInTheDocument()

    // Footer
    expect(
      screen.getByText("Data transaksi tersimpan di perangkat ini"),
    ).toBeInTheDocument()

    // Pastikan tidak ada teks demo PIN
    expect(screen.queryByText(/Demo PIN/i)).not.toBeInTheDocument()
  })

  it("mengisi titik saat angka ditekan tanpa menampilkan angka mentah", () => {
    render(<PinPage />)

    const btn1 = screen.getByRole("button", { name: "Angka 1" })
    const btn2 = screen.getByRole("button", { name: "Angka 2" })

    fireEvent.click(btn1)
    expect(screen.getAllByLabelText(/Digit \d terisi/)).toHaveLength(1)
    expect(screen.getAllByLabelText(/Digit \d kosong/)).toHaveLength(3)

    fireEvent.click(btn2)
    expect(screen.getAllByLabelText(/Digit \d terisi/)).toHaveLength(2)
    expect(screen.getAllByLabelText(/Digit \d kosong/)).toHaveLength(2)

    // Digit tidak pernah ditampilkan sebagai teks angka di layar
    expect(screen.queryByText("12")).not.toBeInTheDocument()
  })

  it("menghapus satu digit dengan tombol backspace dan semua digit dengan tombol Hapus", () => {
    render(<PinPage />)

    const btn1 = screen.getByRole("button", { name: "Angka 1" })
    const btn2 = screen.getByRole("button", { name: "Angka 2" })
    const backspaceBtn = screen.getByRole("button", { name: "Hapus satu digit" })
    const clearBtn = screen.getByRole("button", { name: "Hapus" })

    fireEvent.click(btn1)
    fireEvent.click(btn2)
    expect(screen.getAllByLabelText(/Digit \d terisi/)).toHaveLength(2)

    // Backspace hapus 1 digit
    fireEvent.click(backspaceBtn)
    expect(screen.getAllByLabelText(/Digit \d terisi/)).toHaveLength(1)

    // Masukkan lagi digit
    fireEvent.click(btn2)
    expect(screen.getAllByLabelText(/Digit \d terisi/)).toHaveLength(2)

    // Hapus semua
    fireEvent.click(clearBtn)
    expect(screen.getAllByLabelText(/Digit \d kosong/)).toHaveLength(4)
  })

  it("langsung memanggil verifikasi pada digit ke-4 dan menonaktifkan keypad selama request", async () => {
    let resolveVerify: (val?: unknown) => void = () => {}
    const verifyPromise = new Promise((resolve) => {
      resolveVerify = resolve
    })
    const mockVerify = vi.fn().mockReturnValue(verifyPromise)
    const mockSuccess = vi.fn()

    render(<PinPage onVerifyPin={mockVerify} onSuccess={mockSuccess} />)

    const btn1 = screen.getByRole("button", { name: "Angka 1" })
    const btn2 = screen.getByRole("button", { name: "Angka 2" })
    const btn3 = screen.getByRole("button", { name: "Angka 3" })
    const btn4 = screen.getByRole("button", { name: "Angka 4" })

    fireEvent.click(btn1)
    fireEvent.click(btn2)
    fireEvent.click(btn3)
    expect(mockVerify).not.toHaveBeenCalled()

    fireEvent.click(btn4)
    expect(mockVerify).toHaveBeenCalledWith("1234")

    // Selama loading, keypad dinonaktifkan
    expect(btn1).toBeDisabled()
    expect(btn2).toBeDisabled()

    // Selesaikan verifikasi
    resolveVerify()
    await waitFor(() => {
      expect(mockSuccess).toHaveBeenCalled()
    })
  })

  it("menampilkan pesan 'PIN tidak sesuai' dan mengosongkan titik saat gagal", async () => {
    const mockVerify = vi.fn().mockRejectedValue(new ApiError("PIN tidak sesuai", 401))

    render(<PinPage onVerifyPin={mockVerify} />)

    const btn1 = screen.getByRole("button", { name: "Angka 1" })

    // Klik 4 kali
    fireEvent.click(btn1)
    fireEvent.click(btn1)
    fireEvent.click(btn1)
    fireEvent.click(btn1)

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("PIN tidak sesuai")
      // Titik dikosongkan kembali
      expect(screen.getAllByLabelText(/Digit \d kosong/)).toHaveLength(4)
    })
  })

  it("menggunakan data tenant dari AuthContext saat tersedia", () => {
    const mockUser = {
      id: "u-1",
      name: "Ayu Lestari",
      email: "kasir@pos.com",
      role: "Kasir",
      tenant: {
        id: "t-1",
        name: "Kedai Kopi Senja",
        initials: "KS",
      },
    }

    render(
      <AuthProvider initialUser={mockUser} skipInitialCheck>
        <PinPage />
      </AuthProvider>,
    )

    expect(screen.getByText("KS")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Kedai Kopi Senja" })).toBeInTheDocument()
  })
})
