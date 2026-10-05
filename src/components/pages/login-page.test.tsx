import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { LoginPage } from "./login-page"
import { AuthProvider } from "@/contexts/auth-context"
import * as authApi from "@/lib/api/auth"
import { ApiError } from "@/lib/api/client"

describe("LoginPage", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("merender form login dengan judul dan field input", () => {
    render(<LoginPage />)

    expect(screen.getByRole("heading", { name: "Kopi Rembulan" })).toBeInTheDocument()
    expect(screen.getByText("Masuk ke Sistem Point of Sale (POS)")).toBeInTheDocument()
    expect(screen.getByLabelText("Email Kasir")).toBeInTheDocument()
    expect(screen.getByLabelText("Kata Sandi")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Masuk ke Kasir" })).toBeInTheDocument()
  })

  it("mengisi email dan kata sandi saat tombol akun bawaan diklik", () => {
    render(<LoginPage />)

    const demoBtn = screen.getByRole("button", { name: "Gunakan Akun Bawaan" })
    fireEvent.click(demoBtn)

    const emailInput = screen.getByLabelText("Email Kasir") as HTMLInputElement
    const passInput = screen.getByLabelText("Kata Sandi") as HTMLInputElement

    expect(emailInput.value).toBe("kasir@pos.com")
    expect(passInput.value).toBe("kasir123")
  })

  it("menampilkan pesan error jika login gagal dengan ApiError", async () => {
    vi.spyOn(authApi, "loginApi").mockRejectedValue(
      new ApiError("Email atau password salah", 401),
    )

    render(
      <AuthProvider skipInitialCheck>
        <LoginPage />
      </AuthProvider>,
    )

    const emailInput = screen.getByLabelText("Email Kasir")
    const passInput = screen.getByLabelText("Kata Sandi")
    const submitBtn = screen.getByRole("button", { name: "Masuk ke Kasir" })

    fireEvent.change(emailInput, { target: { value: "wrong@pos.com" } })
    fireEvent.change(passInput, { target: { value: "wrongpass" } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument()
      expect(screen.getByText("Email atau password salah")).toBeInTheDocument()
    })
  })

  it("memanggil onLoginSuccess saat login berhasil", async () => {
    vi.spyOn(authApi, "loginApi").mockResolvedValue({
      access_token: "test-token",
      user: { id: "1", name: "Ayu Lestari", email: "kasir@pos.com" },
    })
    vi.spyOn(authApi, "getProfileApi").mockResolvedValue({
      id: "1",
      name: "Ayu Lestari",
      email: "kasir@pos.com",
    })

    const handleSuccess = vi.fn()
    render(
      <AuthProvider skipInitialCheck>
        <LoginPage onLoginSuccess={handleSuccess} />
      </AuthProvider>,
    )

    const emailInput = screen.getByLabelText("Email Kasir")
    const passInput = screen.getByLabelText("Kata Sandi")
    const submitBtn = screen.getByRole("button", { name: "Masuk ke Kasir" })

    fireEvent.change(emailInput, { target: { value: "kasir@pos.com" } })
    fireEvent.change(passInput, { target: { value: "kasir123" } })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(handleSuccess).toHaveBeenCalledTimes(1)
    })
  })
})
