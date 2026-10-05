import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  loginApi,
  verifyPinApi,
  getProfileApi,
  logoutApi,
  parseJwtPayload,
  createMockJwt,
} from "./auth"
import { tokenStorage, ApiError } from "./client"

describe("Auth API", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe("loginApi", () => {
    it("calls POST /auth/login and stores token on success", async () => {
      const mockResponse = {
        access_token: "jwt-test-token",
        user: {
          id: "enc-user-1",
          name: "Ayu Lestari",
          email: "kasir@pos.com",
        },
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 201,
          data: mockResponse,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await loginApi("kasir@pos.com", "kasir123")

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/auth/login",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ email: "kasir@pos.com", password: "kasir123" }),
        }),
      )
      expect(res).toEqual(mockResponse)
      expect(tokenStorage.get()).toBe("jwt-test-token")
    })

    it("throws ApiError if login fails with 401", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        statusText: "Unauthorized",
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 401,
          data: null,
          message: "Email atau password salah",
        }),
      })
      globalThis.fetch = mockFetch

      await expect(loginApi("salah@pos.com", "wrong")).rejects.toThrow(ApiError)
      expect(tokenStorage.get()).toBeNull()
    })
  })

  describe("verifyPinApi", () => {
    it("calls POST /auth/pin and stores new access token on success", async () => {
      const mockResponse = {
        access_token: "jwt-pin-verified-token",
        user: {
          id: "enc-user-1",
          name: "Ayu Lestari",
          email: "kasir@pos.com",
          role: "Kasir",
        },
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockResponse,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await verifyPinApi("3456")

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/auth/pin",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ pin: "3456" }),
        }),
      )
      expect(res).toEqual(mockResponse)
      expect(tokenStorage.get()).toBe("jwt-pin-verified-token")
    })

    it("throws ApiError if verifyPin fails with 401", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        statusText: "Unauthorized",
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 401,
          data: null,
          message: "PIN tidak sesuai",
        }),
      })
      globalThis.fetch = mockFetch

      await expect(verifyPinApi("0000")).rejects.toThrow(ApiError)
    })
  })

  describe("parseJwtPayload", () => {
    it("parses valid jwt token payload correctly", () => {
      const token = createMockJwt({ id: 1, email: "kasir@pos.com", pin_verified: true })
      const payload = parseJwtPayload(token)
      expect(payload?.id).toBe(1)
      expect(payload?.email).toBe("kasir@pos.com")
      expect(payload?.pin_verified).toBe(true)
    })

    it("returns null for invalid or null token", () => {
      expect(parseJwtPayload(null)).toBeNull()
      expect(parseJwtPayload("")).toBeNull()
      expect(parseJwtPayload("invalid-plain-token")).toBeNull()
    })
  })

  describe("getProfileApi", () => {
    it("calls GET /auth/profile with stored token", async () => {
      tokenStorage.set("jwt-test-token")

      const mockProfile = {
        id: "enc-user-1",
        name: "Ayu Lestari",
        email: "kasir@pos.com",
        phone_number: "081234567890",
        role: "Kasir",
        tenant: {
          id: "enc-tenant-1",
          name: "Kopi Rembulan",
          initials: "KO",
        },
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockProfile,
        }),
      })
      globalThis.fetch = mockFetch

      const profile = await getProfileApi()

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/auth/profile",
        expect.objectContaining({
          method: "GET",
          headers: expect.any(Headers),
        }),
      )
      expect(profile).toEqual(mockProfile)
    })
  })

  describe("logoutApi", () => {
    it("removes token from storage", () => {
      tokenStorage.set("test-token")
      expect(tokenStorage.get()).toBe("test-token")
      logoutApi()
      expect(tokenStorage.get()).toBeNull()
    })
  })
})
