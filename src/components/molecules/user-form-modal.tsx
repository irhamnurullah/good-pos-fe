import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/atoms/button"
import { TextField } from "@/components/molecules/text-field"
import type { ApiUser, CreateUserInput, UpdateUserInput, UserRole } from "@/lib/api/users"

const USER_ROLES: UserRole[] = ["Pemilik", "Supervisor", "Kasir"]

export type UserFormModalProps = {
  isOpen: boolean
  /** null/undefined = mode tambah. */
  user?: ApiUser | null
  /** Pengguna yang sedang login: peran & status aktif tidak bisa diubah. */
  isSelf?: boolean
  onClose: () => void
  onCreate: (data: CreateUserInput) => Promise<void>
  onUpdate: (id: string, data: UpdateUserInput) => Promise<void>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Modal tambah/ubah pengguna (Figma "Pengguna & Hak Akses"). */
export function UserFormModal({ isOpen, user, isSelf = false, onClose, onCreate, onUpdate }: UserFormModalProps) {
  const isEdit = Boolean(user)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [role, setRole] = useState<UserRole>("Kasir")
  const [password, setPassword] = useState("")
  const [pin, setPin] = useState("")
  const [isActive, setIsActive] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setName(user?.name ?? "")
    setEmail(user?.email ?? "")
    setPhone(user?.phone_number ?? "")
    setRole(USER_ROLES.includes(user?.role as UserRole) ? (user!.role as UserRole) : "Kasir")
    setPassword("")
    setPin("")
    setIsActive(user?.is_active ?? true)
    setErrors({})
    setFormError("")
    setIsSubmitting(false)
  }, [isOpen, user])

  if (!isOpen) return null

  const validate = () => {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = "Nama wajib diisi"
    if (!isEdit) {
      if (!email.trim()) next.email = "Email wajib diisi"
      else if (!EMAIL_RE.test(email.trim())) next.email = "Format email tidak valid"
    }
    if (!isEdit && !password) next.password = "Password wajib diisi"
    else if (password && password.length < 6) next.password = "Password minimal 6 karakter"
    if (!isEdit && !pin) next.pin = "PIN wajib diisi"
    else if (pin && !/^\d{4}$/.test(pin)) next.pin = "PIN harus 4 digit angka"
    return next
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setIsSubmitting(true)
    setFormError("")
    try {
      if (user) {
        // Kirim hanya field yang berubah (server menolak mengubah peran/status diri sendiri).
        const patch: UpdateUserInput = {}
        if (name.trim() !== user.name) patch.name = name.trim()
        if (phone.trim() !== (user.phone_number ?? "")) patch.phone_number = phone.trim()
        if (!isSelf && role !== user.role) patch.role = role
        if (!isSelf && isActive !== user.is_active) patch.is_active = isActive
        if (password) patch.password = password
        if (pin) patch.pin = pin
        if (Object.keys(patch).length > 0) await onUpdate(user.id, patch)
      } else {
        await onCreate({
          name: name.trim(),
          email: email.trim(),
          phone_number: phone.trim() || undefined,
          role,
          password,
          pin,
        })
      }
      onClose()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan pengguna")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-control border border-border-subtle bg-background p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <h2 id="user-modal-title" className="text-action font-semibold text-foreground">
              {isEdit ? "Ubah Pengguna" : "Tambah Pengguna"}
            </h2>
            <p className="text-caption text-subtle">
              {isEdit
                ? "Ubah peran, status, atau reset password dan PIN."
                : "Setiap pengguna masuk dengan email, password, dan PIN masing-masing."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex size-8 items-center justify-center rounded-control text-subtle hover:bg-surface hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-4">
          {formError ? (
            <div role="alert" className="rounded-input bg-danger-subtle p-3 text-caption font-medium text-danger-foreground">
              {formError}
            </div>
          ) : null}

          <TextField label="Nama" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          {isEdit ? (
            <TextField label="Email" value={email} disabled hint="Email tidak dapat diubah" />
          ) : (
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
          )}
          <TextField label="Nomor telepon" value={phone} onChange={(e) => setPhone(e.target.value)} />

          <label className="flex flex-col gap-1">
            <span className="text-body font-medium text-foreground">Peran</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              disabled={isSelf}
              className="h-11 rounded-input border border-border bg-background px-3 text-body text-foreground outline-none focus:border-primary disabled:bg-surface disabled:text-subtle"
            >
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {isSelf ? <span className="text-caption text-subtle">Peran akun sendiri tidak dapat diubah</span> : null}
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              hint={isEdit ? "Kosongkan jika tidak direset" : "Minimal 6 karakter"}
            />
            <TextField
              label="PIN"
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              error={errors.pin}
              hint={isEdit ? "Kosongkan jika tidak direset" : "4 digit angka"}
            />
          </div>

          {isEdit ? (
            <label className="flex items-center gap-2 text-body text-foreground">
              <input
                type="checkbox"
                checked={isActive}
                disabled={isSelf}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 accent-primary"
              />
              Akun aktif
            </label>
          ) : null}

          <div className="flex justify-end gap-2 border-t border-border-subtle pt-4">
            <Button variant="tertiary" onClick={onClose} disabled={isSubmitting}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan…" : isEdit ? "Simpan perubahan" : "Tambah Pengguna"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
