import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import type { ProductItem } from "./product-table-row"

export type ProductEditModalProps = {
  isOpen: boolean
  product?: ProductItem | null
  onClose: () => void
  onSave: (productData: Omit<ProductItem, "id"> & { id?: string }) => void | Promise<void>
}

const CATEGORIES = ["Minuman", "Makanan", "Dessert", "Lainnya"]

export function ProductEditModal({
  isOpen,
  product,
  onClose,
  onSave,
}: ProductEditModalProps) {
  const [name, setName] = useState("")
  const [sku, setSku] = useState("")
  const [category, setCategory] = useState("Minuman")
  const [price, setPrice] = useState<number>(0)
  const [stock, setStock] = useState<number>(0)
  const [status, setStatus] = useState<"active" | "inactive">("active")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (product) {
      setName(product.name)
      setSku(product.sku)
      setCategory(product.category)
      setPrice(product.price)
      setStock(product.stock)
      setStatus(product.status)
    } else {
      setName("")
      setSku(`PRD-${Math.floor(1000 + Math.random() * 9000)}`)
      setCategory("Minuman")
      setPrice(20000)
      setStock(20)
      setStatus("active")
    }
    setError("")
    setIsSubmitting(false)
  }, [product, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError("Nama produk wajib diisi")
      return
    }
    if (price < 0) {
      setError("Harga jual tidak boleh negatif")
      return
    }
    if (stock < 0) {
      setError("Stok tidak boleh negatif")
      return
    }

    try {
      setIsSubmitting(true)
      await onSave({
        id: product?.id,
        name: name.trim(),
        sku: sku.trim() || `PRD-${Date.now().toString().slice(-4)}`,
        category,
        price: Number(price),
        stock: Number(stock),
        status,
        imageSrc: product?.imageSrc || "/assets/kasir/matcha.png",
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan produk")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-control border border-border-subtle bg-background p-6 shadow-xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <div>
            <h2 id="product-modal-title" className="text-action font-bold text-foreground">
              {product ? "Ubah Data Produk" : "Tambah Produk Baru"}
            </h2>
            <p className="text-caption text-subtle">
              {product
                ? "Sesuaikan pengaturan harga, stok, atau kategori produk."
                : "Masukkan detail produk baru ke dalam katalog."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-control text-subtle hover:bg-surface hover:text-foreground"
            aria-label="Tutup modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {error && (
            <div className="rounded-input bg-danger/10 p-2.5 text-caption font-medium text-danger">
              {error}
            </div>
          )}

          {/* Nama Produk */}
          <div>
            <label
              htmlFor="product-name"
              className="mb-1.5 block text-caption font-semibold text-foreground"
            >
              Nama Produk <span className="text-danger">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError("")
              }}
              placeholder="Contoh: Iced Matcha Latte"
              className="w-full rounded-input border border-border px-3 py-2 text-body text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* SKU / Kode Produk */}
            <div>
              <label
                htmlFor="product-sku"
                className="mb-1.5 block text-caption font-semibold text-foreground"
              >
                SKU / Kode
              </label>
              <input
                id="product-sku"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="PRD-001"
                className="w-full rounded-input border border-border px-3 py-2 text-body text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Kategori */}
            <div>
              <label
                htmlFor="product-category"
                className="mb-1.5 block text-caption font-semibold text-foreground"
              >
                Kategori
              </label>
              <select
                id="product-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-input border border-border bg-background px-3 py-2 text-body text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Harga Jual */}
            <div>
              <label
                htmlFor="product-price"
                className="mb-1.5 block text-caption font-semibold text-foreground"
              >
                Harga Jual (Rp) <span className="text-danger">*</span>
              </label>
              <input
                id="product-price"
                type="number"
                min={0}
                step={500}
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full rounded-input border border-border px-3 py-2 text-body text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Stok */}
            <div>
              <label
                htmlFor="product-stock"
                className="mb-1.5 block text-caption font-semibold text-foreground"
              >
                Stok (Porsi) <span className="text-danger">*</span>
              </label>
              <input
                id="product-stock"
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full rounded-input border border-border px-3 py-2 text-body text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Status Aktif */}
          <div>
            <span className="mb-1.5 block text-caption font-semibold text-foreground">
              Status Produk
            </span>
            <div className="flex items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-body text-foreground">
                <input
                  type="radio"
                  name="product-status"
                  value="active"
                  checked={status === "active"}
                  onChange={() => setStatus("active")}
                  className="accent-primary"
                />
                Aktif (Tampil di Kasir)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-body text-subtle">
                <input
                  type="radio"
                  name="product-status"
                  value="inactive"
                  checked={status === "inactive"}
                  onChange={() => setStatus("inactive")}
                  className="accent-primary"
                />
                Nonaktif
              </label>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Batal
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan..." : "Simpan Produk"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
