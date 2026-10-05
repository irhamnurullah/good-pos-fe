import { useState, type FormEvent } from "react"
import { Button } from "@/components/atoms/button"
import { TextField } from "@/components/molecules/text-field"
import { useOptionalAuth } from "@/contexts/auth-context"
import { ApiError } from "@/lib/api/client"
import { cn } from "@/lib/utils"

export type LoginPageProps = {
  onLoginSuccess?: () => void
  className?: string
}

export function LoginPage({ onLoginSuccess, className }: LoginPageProps) {
  const auth = useOptionalAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Silakan isi email dan kata sandi.")
      return
    }

    setIsSubmitting(true)
    try {
      if (auth) {
        await auth.login(email.trim(), password)
      }
      onLoginSuccess?.()
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message || "Email atau kata sandi tidak sesuai.")
      } else if (err instanceof Error) {
        setErrorMessage(err.message)
      } else {
        setErrorMessage("Terjadi kesalahan saat masuk. Silakan coba lagi.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUseDemoAccount = () => {
    setEmail("kasir@pos.com")
    setPassword("kasir123")
    setErrorMessage(null)
  }

  return (
    <div
      className={cn(
        "flex min-h-screen w-full items-center justify-center bg-surface-alt p-4 font-sans text-foreground",
        className,
      )}
    >
      <div className="w-full max-w-md rounded-control border border-border bg-background p-8 shadow-sm">
        {/* Header Identitas Brand */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-control bg-primary text-title font-bold text-primary-foreground shadow-xs">
            KO
          </div>
          <h1 className="text-title font-bold text-foreground">Kopi Rembulan</h1>
          <p className="mt-1 text-caption text-subtle">
            Masuk ke Sistem Point of Sale (POS)
          </p>
        </div>

        {/* Notifikasi Pesan Kesalahan */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-input border border-danger/20 bg-danger/10 p-3 text-caption font-medium text-danger"
          >
            {errorMessage}
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextField
            label="Email Kasir"
            type="email"
            placeholder="kasir@pos.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            autoComplete="email"
            required
          />

          <TextField
            label="Kata Sandi"
            type="password"
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
            autoComplete="current-password"
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="large"
            disabled={isSubmitting}
            className="mt-2 w-full"
          >
            {isSubmitting ? "Memproses..." : "Masuk ke Kasir"}
          </Button>
        </form>

        {/* Bantuan Akun Demo */}
        <div className="mt-6 border-t border-border-subtle pt-4 text-center">
          <p className="text-caption text-subtle">
            Akun uji bawaan sistem:{" "}
            <span className="font-semibold text-foreground">kasir@pos.com</span> /{" "}
            <span className="font-semibold text-foreground">kasir123</span>
          </p>
          <Button
            type="button"
            variant="link"
            size="small"
            onClick={handleUseDemoAccount}
            className="mt-1"
          >
            Gunakan Akun Bawaan
          </Button>
        </div>
      </div>
    </div>
  )
}
