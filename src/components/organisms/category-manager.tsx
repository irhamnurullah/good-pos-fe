import { useState } from "react"
import { Button } from "@/components/atoms/button"
import { LineIcon } from "@/components/atoms/line-icon"
import { CategoryFormModal, type CategoryFormValues } from "@/components/molecules/category-form-modal"
import { cn } from "@/lib/utils"

export type CategoryRow = {
  id: string
  name: string
  sortOrder: number
  productCount: number
}

export type CategoryManagerProps = {
  categories: CategoryRow[]
  isLoading?: boolean
  error?: string | null
  canManage?: boolean
  onRetry?: () => void
  onCreate: (values: CategoryFormValues) => Promise<void>
  onUpdate: (category: CategoryRow, values: CategoryFormValues) => Promise<void>
  onDelete: (category: CategoryRow) => void
  className?: string
}

/** Tab "Kategori" di halaman Produk: daftar kategori + jumlah produk, tambah/ubah/hapus. */
export function CategoryManager({
  categories,
  isLoading = false,
  error,
  canManage = true,
  onRetry,
  onCreate,
  onUpdate,
  onDelete,
  className,
}: CategoryManagerProps) {
  const [modal, setModal] = useState<{ open: boolean; editing: CategoryRow | null }>({
    open: false,
    editing: null,
  })

  const handleSave = async (values: CategoryFormValues) => {
    if (modal.editing) await onUpdate(modal.editing, values)
    else await onCreate(values)
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-body text-subtle">
          Kategori mengelompokkan produk di halaman kasir dan inventori.
        </p>
        {canManage ? (
          <Button onClick={() => setModal({ open: true, editing: null })} className="shrink-0">
            <LineIcon name="plus" className="size-6" />
            Tambah Kategori
          </Button>
        ) : null}
      </div>

      <div role="table" aria-label="Daftar kategori" className="overflow-hidden rounded-input border border-border bg-background">
        <div
          role="row"
          className="grid h-11 grid-cols-[1fr_120px_88px] items-center gap-3 border-b border-border-subtle bg-surface px-4 text-body text-foreground"
        >
          <span role="columnheader">Nama Kategori</span>
          <span role="columnheader" className="text-right">Jumlah Produk</span>
          <span role="columnheader" className="text-right">Tindakan</span>
        </div>

        {isLoading ? (
          <p className="p-8 text-center text-body text-subtle">Memuat kategori...</p>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <p role="alert" className="text-body text-danger">{error}</p>
            {onRetry ? (
              <Button variant="tertiary" size="small" onClick={onRetry}>
                Coba Lagi
              </Button>
            ) : null}
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center gap-1 p-10 text-center">
            <p className="text-action font-semibold text-foreground">Belum ada kategori</p>
            <p className="text-body text-muted">Buat kategori sebelum menambahkan produk.</p>
          </div>
        ) : (
          categories.map((category) => (
            <div
              key={category.id}
              role="row"
              className="grid min-h-14 grid-cols-[1fr_120px_88px] items-center gap-3 border-b border-border-subtle px-4 py-2 last:border-b-0"
            >
              <span role="cell" className="truncate text-body text-foreground">{category.name}</span>
              <span role="cell" className="text-right text-body text-foreground">
                {category.productCount} produk
              </span>
              <div role="cell" className="flex items-center justify-end gap-2">
                {canManage ? (
                  <>
                    <button
                      type="button"
                      aria-label={`Ubah kategori ${category.name}`}
                      onClick={() => setModal({ open: true, editing: category })}
                      className="flex size-9 items-center justify-center rounded-control text-subtle hover:bg-surface hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    >
                      <LineIcon name="edit" className="size-6" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus kategori ${category.name}`}
                      onClick={() => onDelete(category)}
                      className="flex size-9 items-center justify-center rounded-control text-subtle hover:bg-danger-subtle hover:text-danger outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    >
                      <LineIcon name="trash" className="size-6" />
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>

      <CategoryFormModal
        isOpen={modal.open}
        initial={modal.editing ? { name: modal.editing.name, sortOrder: modal.editing.sortOrder } : null}
        onClose={() => setModal({ open: false, editing: null })}
        onSave={handleSave}
      />
    </div>
  )
}
