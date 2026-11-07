import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  createOrderApi,
  getOrdersApi,
  getOrderByIdApi,
  updateOrderStatusApi,
  updateOrderPaymentApi,
  payDraftOrderApi,
  updateOrderDetailsApi,
  replaceOrderItemsApi,
  cancelOrderApi,
} from "./orders"
import { tokenStorage, ApiError } from "./client"

describe("Orders API", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
    tokenStorage.set("mock-token")
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe("createOrderApi", () => {
    it("calls POST /order with paid order payload", async () => {
      const payload = {
        customer_name: "Budi",
        type_order: "dine-in",
        table_number: "04",
        status: "paid",
        method_payment: "cash",
        amount_paid: 50000,
        change_amount: 10000,
        items: [{ product_id: "prod-1", qty: 2, discount_percent: 0 }],
      }

      const mockResponse = {
        id: "ord-1",
        invoice: "INV-20261005-0001",
        ...payload,
        payment_amount: 40000,
        created_at: "2026-10-05T10:00:00.000Z",
        updated_at: "2026-10-05T10:00:00.000Z",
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

      const res = await createOrderApi(payload)

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify(payload),
        }),
      )
      expect(res).toEqual(mockResponse)
    })

    it("calls POST /order with pending draft payload without payment", async () => {
      const payload = {
        customer_name: "Siti",
        type_order: "takeaway",
        status: "pending",
        items: [{ product_id: "prod-2", qty: 1 }],
      }

      const mockResponse = {
        id: "ord-2",
        invoice: "INV-20261005-0002",
        ...payload,
        payment_amount: 18000,
        created_at: "2026-10-05T10:05:00.000Z",
        updated_at: "2026-10-05T10:05:00.000Z",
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

      const res = await createOrderApi(payload)

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify(payload),
        }),
      )
      expect(res).toEqual(mockResponse)
    })
  })

  describe("getOrdersApi", () => {
    it("calls GET /order without query params", async () => {
      const mockOrders = [{ id: "ord-1", customer_name: "Budi" }]

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockOrders,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await getOrdersApi()

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order",
        expect.objectContaining({
          method: "GET",
        }),
      )
      expect(res).toEqual(mockOrders)
    })

    it("calls GET /order with status filter", async () => {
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

      await getOrdersApi({ status: "pending" })

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order?status=pending",
        expect.objectContaining({
          method: "GET",
        }),
      )
    })
  })

  describe("getOrderByIdApi", () => {
    it("calls GET /order/:id", async () => {
      const mockOrder = {
        id: "ord-1",
        customer_name: "Budi",
        items: [],
      }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockOrder,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await getOrderByIdApi("ord-1")

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order/ord-1",
        expect.objectContaining({
          method: "GET",
        }),
      )
      expect(res).toEqual(mockOrder)
    })

    it("throws ApiError if order not found", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: "Not Found",
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 404,
          data: null,
          message: "Order tidak ditemukan",
        }),
      })
      globalThis.fetch = mockFetch

      await expect(getOrderByIdApi("unknown")).rejects.toThrow(ApiError)
    })
  })

  describe("updateOrderStatusApi", () => {
    it("calls PATCH /order/:id/status with new status", async () => {
      const mockUpdated = { id: "ord-1", status: "completed" }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockUpdated,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await updateOrderStatusApi("ord-1", "completed")

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order/ord-1/status",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ status: "completed" }),
        }),
      )
      expect(res).toEqual(mockUpdated)
    })
  })

  describe("updateOrderPaymentApi", () => {
    it("calls PATCH /order/:id/payment with payment details", async () => {
      const payment = {
        method_payment: "qris",
        amount_paid: 50000,
        change_amount: 0,
      }
      const mockUpdated = { id: "ord-1", ...payment }

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          status: 200,
          data: mockUpdated,
        }),
      })
      globalThis.fetch = mockFetch

      const res = await updateOrderPaymentApi("ord-1", payment)

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order/ord-1/payment",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify(payment),
        }),
      )
      expect(res).toEqual(mockUpdated)
    })
  })

  describe("payDraftOrderApi", () => {
    it("membayar draft dalam satu panggilan PATCH /order/:id/payment", async () => {
      const payment = { method_payment: "cash", amount_paid: 60000 }
      const paidOrder = { id: "ord-draft", status: "paid", method_payment: "cash", change_amount: 10000 }
      const mockFetch = vi.fn().mockResolvedValue(jsonResponse(paidOrder))
      globalThis.fetch = mockFetch

      const res = await payDraftOrderApi("ord-draft", payment)

      expect(mockFetch).toHaveBeenCalledTimes(1)
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order/ord-draft/payment",
        expect.objectContaining({ method: "PATCH", body: JSON.stringify(payment) }),
      )
      expect(res).toEqual(paidOrder)
    })
  })

  describe("endpoint baru pesanan", () => {
    it("updateOrderDetailsApi → PATCH /order/:id", async () => {
      const mockFetch = vi.fn().mockResolvedValue(jsonResponse({ id: "o1" }))
      globalThis.fetch = mockFetch
      await updateOrderDetailsApi("o1", { table_number: "4", pax: 2 })
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order/o1",
        expect.objectContaining({ method: "PATCH", body: JSON.stringify({ table_number: "4", pax: 2 }) }),
      )
    })

    it("replaceOrderItemsApi → PUT /order/:id/items", async () => {
      const mockFetch = vi.fn().mockResolvedValue(jsonResponse({ id: "o1" }))
      globalThis.fetch = mockFetch
      const items = [{ product_id: "p1", variant_id: "v1", qty: 2 }]
      await replaceOrderItemsApi("o1", items)
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order/o1/items",
        expect.objectContaining({ method: "PUT", body: JSON.stringify({ items }) }),
      )
    })

    it("cancelOrderApi → PATCH status cancelled", async () => {
      const mockFetch = vi.fn().mockResolvedValue(jsonResponse({ id: "o1", status: "cancelled" }))
      globalThis.fetch = mockFetch
      await cancelOrderApi("o1")
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/order/o1/status",
        expect.objectContaining({ method: "PATCH", body: JSON.stringify({ status: "cancelled" }) }),
      )
    })
  })
})

function jsonResponse(data: unknown) {
  return {
    ok: true,
    status: 200,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => ({ status: 200, data }),
  }
}
