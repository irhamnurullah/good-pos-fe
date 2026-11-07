import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/atoms/button"
import { DialogShell } from "@/components/molecules/dialog-shell"
import { TextField } from "@/components/molecules/text-field"
import { VariantEditor } from "@/components/molecules/variant-editor"
import type { ProductItem, ProductItemVariant } from "./product-table-row"

/** Gambar bawaan dari mapper bila produk tidak punya image_url — jangan dikirim balik ke server. */
const PLACEHOLDER_IMAGE = "/assets/kasir/matcha.png"

export type CategoryOption = {
  id: string
  name: string
}

export type ProductFormValues = {
  id?: string
  name: string
  sku: string
  categoryId: string
  price: number
  /** Hanya dipakai saat tambah produk; perubahan stok berikutnya lewat Inventori. */
  stock: number
  lowStockThreshold: number
  imageUrl: string
  description: string
  isActive: boolean
  variants: ProductItemVariant[]
}

export type ProductEditModalProps = {
  isOpen: boolean
  product?: ProductItem | null
  categories: CategoryOption[]
  onClose: () => void
  onSave: (values: ProductFormValues) => void | Promise<void>
}

const selectClass =
  "h-11 w-full rounded-input border border-border bg-background px-3 text-body text-foreground outline-none focus:border-primary"

function findCategoryId(product: ProductItem | null | undefined, categories: CategoryOption[]) {
  // ID terenkripsi berubah tiap respons → cocokkan lewat nama kategori.
  if (product) {
    const match = categories.find((c) => c.name === product.category)
    if (match) return match.id
  }
  return categories[0]?.id ?? ""
}

export function ProductEditModal({ isOpen, product, categories, onClose, onSave }: ProductEditModalProps) {
  const isEdit = Boolean(product)
  const [name, setName] = useState("")
  const [sku, setSku] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [price, setPrice] = useState("")
  const [stock, setStock] = useState("0")
  const [threshold, setThreshold] = useState("5")
  const [imageUrl, setImageUrl] = useState("")
  const [description, setDescription] = useState("")
  const [isActive, setIsActive] = useState(true)
  const [variants, setVariants] = useState<ProductItemVariant[]>([])
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setName(product?.name ?? "")
    setSku(product && product.sku !== "-" ? product.sku : "")
    setPrice(product ? String(product.price) : "")
    setStock(product ? String(product.stock) : "0")
    setThreshold(String(product?.lowStockThreshold ?? 5))
    setImageUrl(product?.imageSrc && product.imageSrc !== PLACEHOLDER_IMAGE ? product.imageSrc : "")
    setDescription(product?.description ?? "")
    setIsActive(product ? product.status === "active" : true)
    setVariants(product?.variants ?? [])
    setError("")
    setIsSubmitting(false)
    // kategori diisi terpisah agar tidak tereset saat daftar kategori dimuat ulang
  }, [product, isOpen])

  useEffect(() => {
    if (!isOpen) return
    setCategoryId(findCategoryId(product, categories))
  }, [product, isOpen, categories])

  if (!isOpen) return null

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault()
    const priceNum = Number(price)
    const stockNum = Number(stock)
    const thresholdNum = Number(threshold)

    if (!name.trim()) return setError("Nama produk wajib diisi")
    if (!categoryId) return setError("Pilih kategori produk")
    if (price === "" || !Number.isFinite(priceNum) || priceNum < 0) return setError("Harga harus angka ≥ 0")
    if (!isEdit && (!Number.isInteger(stockNum) || stockNum < 0)) return setError("Stok awal harus bilangan bulat ≥ 0")
    if (!Number.isInteger(thresholdNum) || thresholdNum < 0) return setError("Batas stok menipis harus bilangan bulat ≥ 0")
    if (variants.some((v) => !v.name.trim())) return setError("Nama varian wajib diisi")

    try {
      setError("")
      setIsSubmitting(true)
      await onSave({
        id: product?.id,
        name: name.trim(),
        sku: sku.trim(),
        categoryId,
        price: priceNum,
        stock: stockNum,
        lowStockThreshold: thresholdNum,
        imageUrl: imageUrl.trim(),
        description: description.trim(),
        isActive,
        variants: variants.map((v) => ({ ...v, name: v.name.trim(), priceDelta: Number(v.priceDelta) || 0 })),
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan produk")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DialogShell
      title={isEdit ? "Ubah Produk" : "Tambah Produk"}
      description={
        isEdit
          ? "Perubahan stok dilakukan lewat halaman Inventori."
          : "Lengkapi detail produk untuk ditampilkan di kasir."
      }
      onClose={onClose}
      size="large"
      footer={
        <>
          <Button variant="tertiary" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button onClick={() => void handleSubmit()} disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? (
          <div role="alert" className="rounded-input border border-danger bg-danger-subtle p-3 text-caption text-danger-foreground">
            {error}
          </div>
        ) : null}

        <TextField label="Nama Produk" value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Kopi Susu Gula Aren" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="SKU" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="mis. KPI-001" />
          <label className="flex flex-col gap-1">
            <span className="text-body font-medium text-foreground">Kategori</span>
            <select className={selectClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.length === 0 ? <option value="">Belum ada kategori</option> : null}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            label="Harga"
            type="number"
            inputMode="numeric"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0"
          />
          {isEdit ? (
            <TextField label="Stok" value={String(product?.stock ?? 0)} readOnly disabled hint="Ubah di Inventori" />
          ) : (
            <TextField
              label="Stok Awal"
              type="number"
              inputMode="numeric"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          )}
          <TextField
            label="Batas Stok Menipis"
            type="number"
            inputMode="numeric"
            min={0}
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
          />
        </div>

        <TextField label="URL Gambar" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />

        <TextField
          label="Deskripsi"
          multiline
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Opsional"
        />

        <label className="flex items-center gap-2 text-body text-foreground">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          Produk aktif (tampil di kasir)
        </label>

        <VariantEditor variants={variants} onChange={setVariants} disabled={isSubmitting} />
      </form>
    </DialogShell>
  )
}
