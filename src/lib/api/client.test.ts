import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { apiClient, http, tokenStorage, ApiError, getApiBaseUrl } from "./client"

describe("HTTP Client", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("should return base URL correctly", () => {
    const url = getApiBaseUrl()
    expect(url).toBe("http://localhost:3001")
  })

  it("should handle token storage operations", () => {
    expect(tokenStorage.get()).toBeNull()
    tokenStorage.set("token-123")
    expect(tokenStorage.get()).toBe("token-123")
    tokenStorage.remove()
    expect(tokenStorage.get()).toBeNull()
  })

  it("should unwrap { status, data, message } and return data", async () => {
    const mockData = { id: "enc-123", name: "Iced Latte" }
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({
        status: 200,
        data: mockData,
        message: "Success",
      }),
    })
    globalThis.fetch = mockFetch

    const result = await apiClient<typeof mockData>("/product")

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3001/product",
      expect.objectContaining({
        headers: expect.any(Headers),
      }),
    )
    expect(result).toEqual(mockData)
  })

  it("should attach Authorization header when token is stored", async () => {
    tokenStorage.set("jwt-secret-token")
    let capturedHeaders: Headers | undefined

    const mockFetch = vi.fn().mockImplementation((_url, init) => {
      capturedHeaders = init.headers
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ status: 200, data: { ok: true } }),
      })
    })
    globalThis.fetch = mockFetch

    await apiClient("/auth/profile")

    expect(capturedHeaders?.get("Authorization")).toBe("Bearer jwt-secret-token")
  })

  it("should append query parameters to URL", async () => {
    let capturedUrl = ""
    const mockFetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url
      return Promise.resolve({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ status: 200, data: [] }),
      })
    })
    globalThis.fetch = mockFetch

    await apiClient("/order", {
      params: { status: "pending", page: 1, filterEmpty: undefined },
    })

    expect(capturedUrl).toBe("http://localhost:3001/order?status=pending&page=1")
  })

  it("should throw ApiError with message and status when response is not ok", async () => {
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

    await expect(apiClient("/auth/login")).rejects.toThrow(ApiError)
    await expect(apiClient("/auth/login")).rejects.toMatchObject({
      status: 401,
      message: "Email atau password salah",
    })
  })

  it("should support helper methods http.get, post, patch, delete", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ status: 200, data: { success: true } }),
    })
    globalThis.fetch = mockFetch

    await http.get("/items")
    expect(mockFetch).toHaveBeenLastCalledWith(
      "http://localhost:3001/items",
      expect.objectContaining({ method: "GET" }),
    )

    await http.post("/items", { name: "Test" })
    expect(mockFetch).toHaveBeenLastCalledWith(
      "http://localhost:3001/items",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "Test" }),
      }),
    )

    await http.patch("/items/1", { name: "Updated" })
    expect(mockFetch).toHaveBeenLastCalledWith(
      "http://localhost:3001/items/1",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ name: "Updated" }),
      }),
    )

    await http.delete("/items/1")
    expect(mockFetch).toHaveBeenLastCalledWith(
      "http://localhost:3001/items/1",
      expect.objectContaining({ method: "DELETE" }),
    )
  })
})
