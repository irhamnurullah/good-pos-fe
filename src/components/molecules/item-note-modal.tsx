import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import { FormModal } from "@/components/molecules/form-modal"

export const ITEM_NOTE_MAX_LENGTH = 200

export type ItemNoteModalProps = {
  isOpen: boolean
  itemName: string
  initialNote?: string
  /** Dipertahankan untuk kompatibilitas; diskon item tidak diubah di modal ini. */
  initialDiscountPercent?: number
  onSave: (note: string, discountPercent: number) => void
  onClose: () => void
  className?: string
}

/** Modal "Catatan Produk" (Figma: Add produk notes) — catatan maks. 200 karakter. */
export function ItemNoteModal({
  isOpen,
  itemName,
  initialNote = "",
  initialDiscountPercent = 0,
  onSave,
  onClose,
  className,
}: ItemNoteModalProps) {
  const [note, setNote] = useState(initialNote)

  useEffect(() => {
    if (isOpen) setNote(initialNote)
  }, [isOpen, initialNote])

  const handleSave = () => {
    onSave(note.trim(), initialDiscountPercent)
  }

  return (
    <FormModal
      isOpen={isOpen}
      title="Catatan Produk"
      closeLabel="Tutup modal catatan"
      onClose={onClose}
      className={className}
      footer={
        <Button variant="primary" size="default" className="w-full" onClick={handleSave}>
          Simpan
        </Button>
      }
    >
      <div className="flex flex-col gap-1.5">
        <p className="text-caption text-subtle">{itemName}</p>
        <label htmlFor="item-note-input" className="text-body font-medium text-foreground">
          Catatan
        </label>
        <textarea
          id="item-note-input"
          rows={3}
          autoFocus
          value={note}
          maxLength={ITEM_NOTE_MAX_LENGTH}
          onChange={(e) => setNote(e.target.value.slice(0, ITEM_NOTE_MAX_LENGTH))}
          placeholder="Contoh: Gulanya sedikit"
          className="w-full resize-none rounded-control border border-border bg-background p-3 text-body text-foreground outline-none placeholder:text-muted focus:border-primary"
        />
        <p className="self-end text-caption text-muted" aria-live="polite">
          {note.length}/{ITEM_NOTE_MAX_LENGTH}
        </p>
      </div>
    </FormModal>
  )
}
