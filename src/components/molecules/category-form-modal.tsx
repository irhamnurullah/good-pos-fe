import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import { DialogShell } from "@/components/molecules/dialog-shell"
import { TextField } from "@/components/molecules/text-field"

export type CategoryFormValues = {
  name: string
  sortOrder: number
}

export type CategoryFormModalProps = {
  isOpen: boolean
  /** Nilai awal saat mengubah; kosongkan untuk tambah kategori. */
  initial?: CategoryFormValues | null
  onClose: () => void
  onSave: (values: CategoryFormValues) => void | Promise<void>
}

export function CategoryFormModal({ isOpen, initial, onClose, onSave }: CategoryFormModalProps) {
  const [name, setName] = useState("")
  const [sortOrder, setSortOrder] = useState("0")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setName(initial?.name ?? "")
    setSortOrder(String(initial?.sortOrder ?? 0))
    setError("")
    setIsSubmitting(false)
  }, [isOpen, initial])

  if (!isOpen) return null

  const handleSave = async () => {
    const order = Number(sortOrder)
    if (!name.trim()) return setError("Nama kategori wajib diisi")
    if (!Number.isInteger(order) || order < 0) return setError("Urutan harus bilangan bulat ≥ 0")
    try {
      setError("")
      setIsSubmitting(true)
      await onSave({ name: name.trim(), sortOrder: order })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan kategori")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DialogShell
      title={initial ? "Ubah Kategori" : "Tambah Kategori"}
      onClose={onClose}
      size="small"
      footer={
        <>
          <Button variant="tertiary" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button onClick={() => void handleSave()} disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          void handleSave()
        }}
      >
        {error ? (
          <div role="alert" className="rounded-input border border-danger bg-danger-subtle p-3 text-caption text-danger-foreground">
            {error}
          </div>
        ) : null}
        <TextField label="Nama Kategori" value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Kopi" />
        <TextField
          label="Urutan"
          type="number"
          inputMode="numeric"
          min={0}
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          hint="Angka kecil tampil lebih dulu di kasir."
        />
      </form>
    </DialogShell>
  )
}
