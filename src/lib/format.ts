/** Format angka ke Rupiah tanpa desimal, mis. 61050 → "Rp61.050". */
export function formatRupiah(value: number, options?: { spaced?: boolean }): string {
  const formatted = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
    Math.round(value || 0),
  )
  const sign = value < 0 ? "-" : ""
  const abs = formatted.replace("-", "")
  return `${sign}Rp${options?.spaced ? " " : ""}${abs}`
}

/** Tanggal lokal yyyy-mm-dd (bukan UTC) untuk parameter API. */
export function toApiDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

/** "19 Agu 2026, 16.49" — format tanggal Figma. */
export function formatDateTime(iso: string | Date | null | undefined): string {
  if (!iso) return "-"
  const d = typeof iso === "string" ? new Date(iso) : iso
  if (isNaN(d.getTime())) return "-"
  const date = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
  const time = `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`
  return `${date}, ${time}`
}

/** "Senin, 5 Oktober 2026" */
export function formatLongDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}
