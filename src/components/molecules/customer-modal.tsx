import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import { FormModal } from "@/components/molecules/form-modal"
import { cn } from "@/lib/utils"

export type CustomerModalProps = {
  isOpen: boolean
  initialName?: string
  initialTable?: string
  /** Nomor WhatsApp tanpa awalan +62 (mis. "85157776842"). */
  initialPhone?: string
  /**
   * Dipanggil saat simpan: nama, nomor meja (kosong bila field meja disembunyikan),
   * dan nomor WhatsApp lengkap berawalan +62 (kosong bila tidak diisi).
   */
  onSave: (name: string, table: string, phone?: string) => void
  onClose: () => void
  /** Tampilkan field "Nomor Meja" (default true untuk kompatibilitas). */
  showTable?: boolean
  /** Tampilkan field "Nomor WhatsApp" +62 (desain Figma Kasir). */
  showPhone?: boolean
  /** Label tombol simpan. Figma Kasir: "Simpan". */
  saveLabel?: string
  /** Tampilkan tombol "Batal" di footer. */
  showCancel?: boolean
  className?: string
}

/** Hapus awalan +62 / 62 / 0 dan karakter non-digit. */
export function normalizeLocalPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "")
  if (digits.startsWith("62")) digits = digits.slice(2)
  if (digits.startsWith("0")) digits = digits.slice(1)
  return digits
}

const inputClass =
  "h-11 w-full rounded-control border border-border bg-background px-3 text-body text-foreground outline-none placeholder:text-muted focus:border-primary"

export function CustomerModal({
  isOpen,
  initialName = "",
  initialTable = "",
  initialPhone = "",
  onSave,
  onClose,
  showTable = true,
  showPhone = false,
  saveLabel = "Simpan Data",
  showCancel = true,
  className,
}: CustomerModalProps) {
  const [name, setName] = useState(initialName)
  const [table, setTable] = useState(initialTable)
  const [phone, setPhone] = useState(normalizeLocalPhone(initialPhone))

  useEffect(() => {
    if (isOpen) {
      setName(initialName)
      setTable(initialTable)
      setPhone(normalizeLocalPhone(initialPhone))
    }
  }, [isOpen, initialName, initialTable, initialPhone])

  const handleSave = () => {
    const local = normalizeLocalPhone(phone)
    if (showPhone) {
      onSave(name.trim(), table.trim(), local ? `+62${local}` : "")
    } else {
      onSave(name.trim(), table.trim())
    }
  }

  return (
    <FormModal
      isOpen={isOpen}
      title="Data Pelanggan"
      closeLabel="Tutup modal data pelanggan"
      onClose={onClose}
      className={className}
      footer={
        <div className="flex items-center gap-3">
          {showCancel && (
            <Button variant="tertiary" size="default" onClick={onClose}>
              Batal
            </Button>
          )}
          <Button variant="primary" size="default" className="flex-1" onClick={handleSave}>
            {saveLabel}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="customer-name-input" className="text-body font-medium text-foreground">
            Nama Pelanggan
          </label>
          <input
            id="customer-name-input"
            type="text"
            value={name}
            autoFocus
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className={inputClass}
          />
        </div>

        {showPhone && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="customer-phone-input" className="text-body font-medium text-foreground">
              Nomor WhatsApp
            </label>
            <div className="flex h-11 w-full items-center overflow-hidden rounded-control border border-border bg-background focus-within:border-primary">
              <span className="flex h-full items-center border-r border-border px-3 text-body text-muted">
                +62
              </span>
              <input
                id="customer-phone-input"
                type="tel"
                inputMode="numeric"
                value={phone}
                maxLength={15}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ""))}
                placeholder="xxxx xxxx xxx"
                className="h-full w-full bg-transparent px-3 text-body text-foreground outline-none placeholder:text-muted"
              />
            </div>
          </div>
        )}

        {showTable && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="customer-table-input" className="text-body font-medium text-foreground">
              Nomor Meja
            </label>
            <input
              id="customer-table-input"
              type="text"
              value={table}
              onChange={(e) => setTable(e.target.value)}
              placeholder="Contoh: 04"
              className={cn(inputClass)}
            />
          </div>
        )}
      </div>
    </FormModal>
  )
}
