import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  getProductsApi,
  getProductByIdApi,
  createProductApi,
  updateProductApi,
  setProductPriceApi,
  deleteProductApi,
} from "./products"
import { tokenStorage, ApiError } from "./client"

describe("Product API", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe("getProductsApi", () => {
    it("calls GET /product without params", async () => {
      const mockProducts = [
        {
          id: "prod-1",
          name: "Iced Matcha Latte",
          category_id: "enc-cat-1",
          master_price: [{ price: 25000 }],
        },
      ]

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockProducts,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await getProductsApi()

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/product",
        expect.objectContaining({
          method: "GET",
        }),
      )
      expect(res).toEqual(mockProducts)
    })

    it("calls GET /product with search and category params", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: [],
        }),
      })
      globalThis.fetch = mockFetch

      await getProductsApi({ search: "Matcha", category: "Minuman" })

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/product?search=Matcha&category=Minuman",
        expect.objectContaining({
          method: "GET",
        }),
      )
    })
  })

  describe("getProductByIdApi", () => {
    it("calls GET /product/:id", async () => {
      const mockProduct = {
        id: "prod-1",
        name: "Iced Matcha Latte",
        category_id: "enc-cat-1",
        master_price: [{ price: 25000 }],
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockProduct,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await getProductByIdApi("prod-1")

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/product/prod-1",
        expect.objectContaining({
          method: "GET",
        }),
      )
      expect(res).toEqual(mockProduct)
    })
  })

  describe("createProductApi", () => {
    it("calls POST /product with payload and auth token", async () => {
      tokenStorage.set("jwt-admin-token")

      const payload = {
        name: "Espresso Single",
        sku: "ESP-006",
        category_id: "enc-cat-1",
        stock: 50,
        is_active: true,
        price: 18000,
      }

      const createdProduct = {
        id: "prod-new",
        ...payload,
        master_price: [{ price: 18000 }],
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 201,
          data: createdProduct,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await createProductApi(payload)

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/product",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify(payload),
        }),
      )
      expect(res).toEqual(createdProduct)
    })
  })

  describe("updateProductApi", () => {
    it("calls PATCH /product/:id with payload", async () => {
      tokenStorage.set("jwt-admin-token")

      const payload = {
        name: "Espresso Double",
        stock: 40,
        is_active: true,
      }

      const updatedProduct = {
        id: "prod-6",
        ...payload,
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: updatedProduct,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await updateProductApi("prod-6", payload)

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/product/prod-6",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify(payload),
        }),
      )
      expect(res).toEqual(updatedProduct)
    })
  })

  describe("setProductPriceApi", () => {
    it("calls POST /product/:id/price with price payload", async () => {
      tokenStorage.set("jwt-admin-token")

      const mockPriceRecord = {
        id: "price-2",
        product_id: "prod-1",
        price: 28000,
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 201,
          data: mockPriceRecord,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await setProductPriceApi("prod-1", 28000)

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/product/prod-1/price",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ price: 28000 }),
        }),
      )
      expect(res).toEqual(mockPriceRecord)
    })
  })

  describe("deleteProductApi", () => {
    it("calls DELETE /product/:id", async () => {
      tokenStorage.set("jwt-admin-token")

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: { id: "prod-1" },
        }),
      })
      globalThis.fetch = mockFetch

      const res = await deleteProductApi("prod-1")

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/product/prod-1",
        expect.objectContaining({
          method: "DELETE",
        }),
      )
      expect(res).toEqual({ id: "prod-1" })
    })

    it("throws ApiError if delete fails", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: "Not Found",
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 404,
          data: null,
          message: "Product tidak ditemukan",
        }),
      })
      globalThis.fetch = mockFetch

      await expect(deleteProductApi("prod-not-found")).rejects.toThrow(ApiError)
    })
  })
})
