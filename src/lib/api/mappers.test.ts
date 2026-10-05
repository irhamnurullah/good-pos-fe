import { describe, it, expect } from "vitest"
import {
  mapApiProductToCatalogProduct,
  mapApiProductToProductItem,
  mapApiOrderToOrderData,
  mapApiStatusToUiStatus,
  mapUiStatusToApiStatus,
  mapApiTypeOrderToUi,
  mapUiDiningOptionToApi,
  mapApiPaymentMethodToUi,
  mapUiPaymentMethodToApi,
  formatApiDateToUi,
  type ApiProduct,
  type ApiOrder,
} from "./mappers"

describe("API Mappers", () => {
  describe("Product Mappers", () => {
    const mockApiProduct: ApiProduct = {
      id: "enc-prod-1",
      name: "Iced Matcha Latte",
      sku: "MTC-001",
      category: "Minuman",
      stock: 45,
      is_active: true,
      image_url: "/assets/kasir/matcha.png",
      master_price: [
        { price: 25000, created_at: "2026-09-30T10:00:00Z" },
        { price: 20000, created_at: "2026-08-01T10:00:00Z" },
      ],
    }

    it("should map ApiProduct to Kasir catalog Product correctly", () => {
      const result = mapApiProductToCatalogProduct(mockApiProduct)

      expect(result).toEqual({
        id: "enc-prod-1",
        name: "Iced Matcha Latte",
        price: 25000,
        category: "Minuman",
        imageSrc: "/assets/kasir/matcha.png",
      })
    })

    it("should map ApiProduct to ProdukPage ProductItem correctly", () => {
      const result = mapApiProductToProductItem(mockApiProduct)

      expect(result).toEqual({
        id: "enc-prod-1",
        name: "Iced Matcha Latte",
        sku: "MTC-001",
        category: "Minuman",
        price: 25000,
        stock: 45,
        status: "active",
        imageSrc: "/assets/kasir/matcha.png",
      })
    })

    it("should handle inactive product status and fallback image", () => {
      const inactiveProduct: ApiProduct = {
        ...mockApiProduct,
        is_active: false,
        image_url: null,
        master_price: [],
      }
      const result = mapApiProductToProductItem(inactiveProduct)

      expect(result.status).toBe("inactive")
      expect(result.price).toBe(0)
      expect(result.imageSrc).toBe("/assets/kasir/matcha.png")
    })
  })

  describe("Status and Option Mappers", () => {
    it("should map status bidirectionally", () => {
      expect(mapApiStatusToUiStatus("pending")).toBe("Menunggu")
      expect(mapApiStatusToUiStatus("paid")).toBe("Diproses")
      expect(mapApiStatusToUiStatus("completed")).toBe("Selesai")

      expect(mapUiStatusToApiStatus("Menunggu")).toBe("pending")
      expect(mapUiStatusToApiStatus("Diproses")).toBe("paid")
      expect(mapUiStatusToApiStatus("Selesai")).toBe("completed")
    })

    it("should map dining option bidirectionally", () => {
      expect(mapApiTypeOrderToUi("dine-in")).toBe("Dine In")
      expect(mapApiTypeOrderToUi("takeaway")).toBe("Take Away")

      expect(mapUiDiningOptionToApi("Dine In")).toBe("dine-in")
      expect(mapUiDiningOptionToApi("Take Away")).toBe("takeaway")
    })

    it("should map payment methods bidirectionally", () => {
      expect(mapApiPaymentMethodToUi("cash")).toBe("Tunai")
      expect(mapApiPaymentMethodToUi("qris")).toBe("QRIS")
      expect(mapApiPaymentMethodToUi("transfer")).toBe("Transfer/Bank")

      expect(mapUiPaymentMethodToApi("Tunai")).toBe("cash")
      expect(mapUiPaymentMethodToApi("QRIS")).toBe("qris")
      expect(mapUiPaymentMethodToApi("Transfer/Bank")).toBe("transfer")
    })

    it("should format API ISO date to UI string", () => {
      // 10:52:00 in UTC+7 is same day 19 Ags 2026, 17:52
      const formatted = formatApiDateToUi("2026-08-19T10:52:00.000Z")
      expect(formatted).toContain("Ags 2026")
    })
  })

  describe("Order Mapper", () => {
    const mockApiOrder: ApiOrder = {
      id: "enc-order-1",
      customer_name: "Budi Santoso",
      type_order: "dine-in",
      table_number: "04",
      status: "paid",
      method_payment: "cash",
      payment_amount: 68000,
      invoice: "INV-20260819-0001",
      created_at: "2026-08-19T10:52:00.000Z",
      updated_at: "2026-08-19T10:52:00.000Z",
      transaction_order: [
        {
          id: "enc-item-1",
          product_id: "enc-prod-1",
          qty: 2,
          total_price: 50000,
          discount_percent: 0,
          notes: "Less ice",
          master_product: {
            id: "enc-prod-1",
            name: "Iced Matcha",
            category: "Minuman",
            master_price: [{ price: 25000 }],
          },
        },
      ],
    }

    it("should map ApiOrder to OrderData correctly", () => {
      const result = mapApiOrderToOrderData(mockApiOrder)

      expect(result.id).toBe("enc-order-1")
      expect(result.orderNumber).toBe("INV-20260819-0001")
      expect(result.customerName).toBe("Budi Santoso")
      expect(result.tableNumber).toBe("04")
      expect(result.status).toBe("Diproses")
      expect(result.diningOption).toBe("Dine In")
      expect(result.paymentMethod).toBe("Tunai")
      expect(result.totalAmount).toBe(68000)
      expect(result.items).toHaveLength(1)
      expect(result.items[0]).toEqual({
        id: "enc-item-1",
        name: "Iced Matcha",
        price: 25000,
        quantity: 2,
        note: "Less ice",
        discountPercent: undefined,
      })
    })
  })
})
