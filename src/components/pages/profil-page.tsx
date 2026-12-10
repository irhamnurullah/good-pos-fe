import { useEffect, useState, type FormEvent } from "react"
import { PageLayout } from "@/components/templates/page-layout"
import type { AppPageProps } from "@/components/pages/page-props"
import { Avatar } from "@/components/atoms/avatar"
import { Button } from "@/components/atoms/button"
import { ActionIcon } from "@/components/atoms/action-icon"
import { TextField } from "@/components/molecules/text-field"
import { getTenantProfileApi, updateTenantProfileApi, type ApiTenantProfile } from "@/lib/api/tenant"
import { isOwner } from "@/lib/permissions"
import { getInitials, useOptionalAuth } from "@/contexts/auth-context"
import { useTenant } from "@/contexts/tenant-context"

const ROUNDING_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Tanpa pembulatan" },
  { value: 1, label: "Rp 1" },
  { value: 50, label: "Rp 50" },
  { value: 100, label: "Rp 100" },
  { value: 500, label: "Rp 500" },
  { value: 1000, label: "Rp 1.000" },
]

type FormState = {
  name: string
  logoUrl: string
  address: string
  phone: string
  tax: string
  service: string
  serviceDineInOnly: boolean
  footer: string
  rounding: number
}

function toForm(t: ApiTenantProfile | null): FormState {
  return {
    name: t?.name ?? "",
    logoUrl: t?.logo_url ?? "",
    address: t?.address ?? "",
    phone: t?.phone_number ?? "",
    tax: String(t?.tax_percent ?? 0),
    service: String(t?.service_charge_percent ?? 0),
    serviceDineInOnly: t?.service_dine_in_only ?? true,
    footer: t?.receipt_footer ?? "",
    rounding: t?.rounding_unit ?? 0,
  }
}

function parsePercent(value: string): number | null {
  if (!/^\d{1,3}$/.test(value.trim())) return null
  const n = Number(value)
  return n >= 0 && n <= 100 ? n : null
}

const cardClass = "rounded-control border border-border-subtle bg-background"

export function ProfilPage({ onSelectMenu, userName, userRole, onLogout }: AppPageProps) {
  const auth = useOptionalAuth()
  const canEdit = isOwner(userRole ?? auth?.user?.role)
  const { tenant, setTenant } = useTenant()
  const [profile, setProfile] = useState<ApiTenantProfile | null>(tenant)
  const [form, setForm] = useState<FormState>(() => toForm(tenant))
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Selalu muat ulang dari server agar form berisi data terbaru.
  useEffect(() => {
    let active = true
    getTenantProfileApi()
      .then((t) => {
        if (!active) return
        setProfile(t)
        setForm(toForm(t))
      })
      .catch((err) => {
        if (active && !tenant) {
          setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal memuat profil usaha" })
        }
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canEdit) return
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.name.trim()) next.name = "Nama usaha wajib diisi"
    const tax = parsePercent(form.tax)
    const service = parsePercent(form.service)
    if (tax === null) next.tax = "Isi angka bulat 0–100"
    if (service === null) next.service = "Isi angka bulat 0–100"
    if (form.logoUrl.trim() && !/^https?:\/\//i.test(form.logoUrl.trim())) next.logoUrl = "URL harus diawali http:// atau https://"
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const name = form.name.trim()
    setIsSaving(true)
    setMessage(null)
    try {
      const saved = await updateTenantProfileApi({
        name,
        // Inisial hanya dihitung ulang bila nama usaha berubah.
        initials: profile && profile.name === name ? profile.initials : getInitials(name),
        address: form.address.trim(),
        phone_number: form.phone.trim(),
        logo_url: form.logoUrl.trim(),
        receipt_footer: form.footer.trim(),
        tax_percent: tax!,
        service_charge_percent: service!,
        service_dine_in_only: form.serviceDineInOnly,
        rounding_unit: form.rounding,
      })
      setProfile(saved)
      setForm(toForm(saved))
      setTenant(saved)
      setMessage({ type: "success", text: "Profil usaha berhasil disimpan." })
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal menyimpan profil usaha" })
    } finally {
      setIsSaving(false)
    }
  }

  const initials = profile?.initials || getInitials(form.name)
  const readOnly = !canEdit

  return (
    <PageLayout
      title="Profil"
      activeMenu="profile"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
      contentWidth="narrow"
    >
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
        <form onSubmit={handleSubmit} noValidate className={`${cardClass} flex flex-col gap-4 p-5`}>
          <div className="flex items-center gap-4">
            {profile?.logo_url ? (
              <img
                src={profile.logo_url}
                alt={`Logo ${profile.name}`}
                className="size-16 rounded-control border border-border-subtle object-cover"
              />
            ) : (
              <Avatar shape="rounded" className="size-16 text-title">
                {initials}
              </Avatar>
            )}
            <div className="flex flex-col">
              <span className="text-action font-semibold text-foreground">{profile?.name ?? "Profil usaha"}</span>
              <span className="text-body text-subtle">Informasi ini tampil di struk pelanggan.</span>
            </div>
          </div>

          {readOnly ? (
            <p className="rounded-input border border-info-border bg-info-subtle px-3 py-2 text-caption text-info-foreground">
              Hanya Pemilik yang dapat mengubah profil usaha.
            </p>
          ) : null}

          {message ? (
            <p
              role={message.type === "error" ? "alert" : "status"}
              className={
                message.type === "error"
                  ? "rounded-input bg-danger-subtle px-3 py-2 text-caption font-medium text-danger-foreground"
                  : "rounded-input bg-positive-subtle px-3 py-2 text-caption font-medium text-positive-foreground"
              }
            >
              {message.text}
            </p>
          ) : null}

          <TextField
            label="Nama usaha"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            error={errors.name}
            disabled={readOnly}
          />
          <TextField
            label="URL logo"
            placeholder="https://..."
            value={form.logoUrl}
            onChange={(e) => set("logoUrl", e.target.value)}
            error={errors.logoUrl}
            hint="Kosongkan untuk memakai inisial nama usaha"
            disabled={readOnly}
          />
          <TextField
            label="Alamat"
            multiline
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
            disabled={readOnly}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <TextField
              label="Nomor telepon"
              type="tel"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              disabled={readOnly}
            />
            <TextField
              label="Pajak (%)"
              inputMode="numeric"
              value={form.tax}
              onChange={(e) => set("tax", e.target.value)}
              error={errors.tax}
              disabled={readOnly}
            />
            <div className="flex flex-col gap-1">
              <TextField
                label="Service charge (%)"
                inputMode="numeric"
                value={form.service}
                onChange={(e) => set("service", e.target.value)}
                error={errors.service}
                disabled={readOnly}
              />
              <label className="flex items-center gap-2 text-caption text-subtle">
                <input
                  type="checkbox"
                  checked={form.serviceDineInOnly}
                  onChange={(e) => set("serviceDineInOnly", e.target.checked)}
                  disabled={readOnly}
                  className="size-4 accent-primary"
                />
                Dine in saja
              </label>
            </div>
          </div>
          <TextField
            label="Catatan kaki struk"
            value={form.footer}
            onChange={(e) => set("footer", e.target.value)}
            disabled={readOnly}
          />
          <label className="flex flex-col gap-1">
            <span className="text-body font-medium text-foreground">Pembulatan total</span>
            <select
              value={form.rounding}
              onChange={(e) => set("rounding", Number(e.target.value))}
              disabled={readOnly}
              className="h-11 rounded-input border border-border bg-background px-3 text-body text-foreground outline-none focus:border-primary disabled:bg-surface disabled:text-subtle"
            >
              {ROUNDING_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <span className="text-caption text-subtle">Total dibulatkan ke atas ke kelipatan ini.</span>
          </label>

          <p className="text-body text-subtle">
            PIN masuk kini diatur per pengguna.{" "}
            <Button variant="link" size="small" className="inline text-body" onClick={() => onSelectMenu("users")}>
              Kelola di halaman Pengguna
            </Button>
            .
          </p>

          {canEdit ? (
            <div className="flex justify-end border-t border-border-subtle pt-4">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Menyimpan…" : "Simpan perubahan"}
              </Button>
            </div>
          ) : null}
        </form>

        <section aria-labelledby="profil-printer" className={`${cardClass} flex flex-col gap-2 p-5`}>
          <h2 id="profil-printer" className="flex items-center gap-2 text-action font-semibold text-foreground">
            <ActionIcon name="printer" className="text-subtle" />
            Printer thermal Bluetooth
          </h2>
          <p className="text-body text-subtle">
            Hubungkan printer 58mm untuk mencetak struk langsung dari perangkat.
          </p>
          <p className="rounded-input bg-surface-alt px-3 py-2 text-caption text-subtle">
            Belum tersedia — fitur perangkat ini belum didukung pada versi web.
          </p>
        </section>

        <section aria-labelledby="profil-storage" className={`${cardClass} flex flex-col gap-2 p-5`}>
          <h2 id="profil-storage" className="flex items-center gap-2 text-action font-semibold text-foreground">
            <ActionIcon name="database" className="text-subtle" />
            Penyimpanan data
          </h2>
          <p className="text-body text-subtle">
            Produk, pesanan, dan transaksi saat ini disimpan di server sehingga dapat diakses dari perangkat mana pun.
          </p>
          <p className="rounded-input bg-surface-alt px-3 py-2 text-caption text-subtle">
            Belum tersedia — mode offline (penyimpanan di perangkat) belum didukung.
          </p>
        </section>
      </div>
    </PageLayout>
  )
}
