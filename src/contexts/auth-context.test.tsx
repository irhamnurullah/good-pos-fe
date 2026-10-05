import { render, screen, act, waitFor } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { AuthProvider, useAuth, getInitials } from "./auth-context"
import * as authApi from "@/lib/api/auth"
import { tokenStorage } from "@/lib/api/client"

function TestConsumer() {
  const { user, isAuthenticated, isPinVerified, isLoading, login, verifyPin, logout } = useAuth()
  return (
    <div>
      <div data-testid="loading">{isLoading ? "loading" : "idle"}</div>
      <div data-testid="auth-status">{isAuthenticated ? "authenticated" : "guest"}</div>
      <div data-testid="pin-status">{isPinVerified ? "pin-verified" : "pin-unverified"}</div>
      <div data-testid="user-name">{user?.name || "none"}</div>
      <button onClick={() => login("kasir@pos.com", "kasir123")}>Do Login</button>
      <button onClick={() => verifyPin("3456")}>Do Verify Pin</button>
      <button onClick={() => logout()}>Do Logout</button>
    </div>
  )
}

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("calculates user initials correctly with getInitials", () => {
    expect(getInitials("Ayu Lestari")).toBe("AL")
    expect(getInitials("Budi")).toBe("BU")
    expect(getInitials("")).toBe("AL")
    expect(getInitials(null)).toBe("AL")
  })

  it("starts in guest state when no token is in storage", () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )

    expect(screen.getByTestId("loading").textContent).toBe("idle")
    expect(screen.getByTestId("auth-status").textContent).toBe("guest")
    expect(screen.getByTestId("pin-status").textContent).toBe("pin-unverified")
    expect(screen.getByTestId("user-name").textContent).toBe("none")
  })

  it("loads profile automatically when token exists in storage", async () => {
    const verifiedToken = authApi.createMockJwt({ pin_verified: true })
    tokenStorage.set(verifiedToken)
    vi.spyOn(authApi, "getProfileApi").mockResolvedValue({
      id: "user-1",
      name: "Ayu Lestari",
      email: "kasir@pos.com",
    })

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId("loading").textContent).toBe("idle")
      expect(screen.getByTestId("auth-status").textContent).toBe("authenticated")
      expect(screen.getByTestId("pin-status").textContent).toBe("pin-verified")
      expect(screen.getByTestId("user-name").textContent).toBe("Ayu Lestari")
    })
  })

  it("clears token and remains guest if initial profile fetch fails", async () => {
    tokenStorage.set("expired-token")
    vi.spyOn(authApi, "getProfileApi").mockRejectedValue(new Error("Unauthorized"))

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId("loading").textContent).toBe("idle")
      expect(screen.getByTestId("auth-status").textContent).toBe("guest")
      expect(screen.getByTestId("pin-status").textContent).toBe("pin-unverified")
      expect(tokenStorage.get()).toBeNull()
    })
  })

  it("handles login flow and calls getProfileApi with pin_verified remaining false", async () => {
    vi.spyOn(authApi, "loginApi").mockResolvedValue({
      access_token: authApi.createMockJwt({ pin_verified: false }),
      user: { id: "user-1", name: "Ayu Lestari", email: "kasir@pos.com" },
    })
    vi.spyOn(authApi, "getProfileApi").mockResolvedValue({
      id: "user-1",
      name: "Ayu Lestari (Profile)",
      email: "kasir@pos.com",
    })

    render(
      <AuthProvider skipInitialCheck>
        <TestConsumer />
      </AuthProvider>,
    )

    expect(screen.getByTestId("auth-status").textContent).toBe("guest")

    await act(async () => {
      screen.getByText("Do Login").click()
    })

    expect(authApi.loginApi).toHaveBeenCalledWith("kasir@pos.com", "kasir123")
    expect(authApi.getProfileApi).toHaveBeenCalled()
    expect(screen.getByTestId("auth-status").textContent).toBe("authenticated")
    expect(screen.getByTestId("pin-status").textContent).toBe("pin-unverified")
    expect(screen.getByTestId("user-name").textContent).toBe("Ayu Lestari (Profile)")
  })

  it("handles verifyPin flow and updates pin_verified to true", async () => {
    const verifiedToken = authApi.createMockJwt({ pin_verified: true })
    vi.spyOn(authApi, "verifyPinApi").mockResolvedValue({
      access_token: verifiedToken,
      user: { id: "user-1", name: "Ayu Lestari", email: "kasir@pos.com", role: "Kasir" },
    })

    render(
      <AuthProvider initialUser={{ id: "user-1", name: "Ayu", email: "a@pos.com" }} initialPinVerified={false}>
        <TestConsumer />
      </AuthProvider>,
    )

    expect(screen.getByTestId("pin-status").textContent).toBe("pin-unverified")

    await act(async () => {
      screen.getByText("Do Verify Pin").click()
    })

    expect(authApi.verifyPinApi).toHaveBeenCalledWith("3456")
    expect(screen.getByTestId("pin-status").textContent).toBe("pin-verified")
  })

  it("handles logout and clears session", async () => {
    const initialUser = { id: "user-1", name: "Ayu", email: "a@pos.com" }
    tokenStorage.set("token-123")

    render(
      <AuthProvider initialUser={initialUser} initialToken="token-123" initialPinVerified={true}>
        <TestConsumer />
      </AuthProvider>,
    )

    expect(screen.getByTestId("auth-status").textContent).toBe("authenticated")
    expect(screen.getByTestId("pin-status").textContent).toBe("pin-verified")

    await act(async () => {
      screen.getByText("Do Logout").click()
    })

    expect(screen.getByTestId("auth-status").textContent).toBe("guest")
    expect(screen.getByTestId("pin-status").textContent).toBe("pin-unverified")
    expect(tokenStorage.get()).toBeNull()
  })
})
