import { useState, useEffect, useCallback } from 'react';
import { Avatar } from '@/components/atoms/avatar';
import { Badge } from '@/components/atoms/badge';
import { Button } from '@/components/atoms/button';
import { useOptionalAuth } from '@/contexts/auth-context';
import { ApiError } from '@/lib/api/client';
import { cn } from '@/lib/utils';

export type PinPageProps = {
  tenantName?: string;
  tenantInitials?: string;
  onSuccess?: () => void;
  onVerifyPin?: (pin: string) => Promise<unknown>;
  className?: string;
};

export function PinPage({ tenantName: propTenantName, tenantInitials: propTenantInitials, onSuccess, onVerifyPin, className }: PinPageProps) {
  const auth = useOptionalAuth();
  const [pin, setPin] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Data tenant dari GET /auth/profile dengan fallback visual
  const tenantName = propTenantName || auth?.user?.tenant?.name || 'Kopi Rembulan';
  const tenantInitials = propTenantInitials || auth?.user?.tenant?.initials || 'KO';

  const submitPin = useCallback(
    async (candidatePin: string) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        if (onVerifyPin) {
          await onVerifyPin(candidatePin);
        } else if (auth) {
          await auth.verifyPin(candidatePin);
        }
        onSuccess?.();
      } catch (err) {
        // Gagal: pesan "PIN tidak sesuai", titik kosong, tetap di halaman ini
        setPin('');
        if (err instanceof ApiError) {
          setErrorMessage(err.message || 'PIN tidak sesuai');
        } else if (err instanceof Error) {
          setErrorMessage(err.message || 'PIN tidak sesuai');
        } else {
          setErrorMessage('PIN tidak sesuai');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [auth, onSuccess, onVerifyPin],
  );

  const handleInputDigit = useCallback(
    async (digit: string) => {
      if (isLoading || pin.length >= 4) return;
      setErrorMessage(null);
      const nextPin = pin + digit;
      setPin(nextPin);

      if (nextPin.length === 4) {
        await submitPin(nextPin);
      }
    },
    [isLoading, pin, submitPin],
  );

  const handleClear = useCallback(() => {
    if (isLoading) return;
    setPin('');
    setErrorMessage(null);
  }, [isLoading]);

  const handleBackspace = useCallback(() => {
    if (isLoading) return;
    setPin((prev) => prev.slice(0, -1));
    setErrorMessage(null);
  }, [isLoading]);

  // Menangani input keyboard fisik
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isLoading) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleInputDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape' || e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleBackspace, handleClear, handleInputDigit, isLoading]);

  return (
    <div
      className={cn(
        'relative flex min-h-screen w-full flex-col items-center justify-between bg-surface p-6 font-sans text-foreground select-none',
        className,
      )}
    >
      {/* Pojok kanan atas: Badge Tersinkron dan Tombol Sinkron */}
      <div className="absolute top-6 right-6 flex items-center gap-3">
        <Badge variant="positive" className="h-9 gap-2 rounded-control px-3 py-2">
          <img src="/assets/kasir/wifi.svg" alt="" className="size-4 shrink-0" aria-hidden />
          <span className="text-caption font-medium text-positive-foreground">Tersinkron</span>
        </Badge>

        <Button type="button" variant="tertiary" size="small" className="h-9 px-4 text-caption font-semibold" onClick={() => {}}>
          Sinkron
        </Button>
      </div>

      {/* Spacer untuk centering */}
      <div className="w-full shrink-0 h-10" />

      {/* Kartu Tengah PIN */}
      <div className="w-full max-w-sm p-8">
        {/* Identitas Tenant */}
        <div className="flex flex-col items-center text-center">
          <Avatar
            shape="rounded"
            variant="brand"
            className="size-14 rounded-control bg-primary text-title font-bold text-primary-foreground shadow-xs"
          >
            {tenantInitials}
          </Avatar>
          <h1 className="mt-3 text-title font-bold text-foreground">{tenantName}</h1>
          <p className="mt-1 text-caption text-subtle">Masukkan PIN pemilik untuk membuka kasir</p>
        </div>

        {/* 4 Titik Indikator PIN */}
        <div className="my-6 flex items-center justify-center gap-4" role="group" aria-label="Indikator PIN">
          {[0, 1, 2, 3].map((index) => {
            const isFilled = pin.length > index;
            return (
              <div
                key={index}
                aria-label={`Digit ${index + 1} ${isFilled ? 'terisi' : 'kosong'}`}
                className={cn(
                  'size-3.5 rounded-full transition-all duration-150',
                  isFilled ? 'scale-110 bg-primary' : 'border-2 border-border bg-transparent',
                )}
              />
            );
          })}
        </div>

        {/* Notifikasi Pesan Kesalahan */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-input border border-danger/20 bg-danger/10 p-2.5 text-center text-caption font-medium text-danger"
          >
            {errorMessage}
          </div>
        )}

        {/* Keypad PIN */}
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={isLoading}
              onClick={() => handleInputDigit(digit)}
              aria-label={`Angka ${digit}`}
              className="flex h-14 w-full items-center justify-center rounded-control border border-border bg-background text-action font-semibold text-foreground transition-colors hover:bg-surface active:bg-border-subtle disabled:pointer-events-none disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {digit}
            </button>
          ))}

          {/* Baris Bawah: Hapus, 0, Backspace */}
          <button
            type="button"
            disabled={isLoading || pin.length === 0}
            onClick={handleClear}
            aria-label="Hapus"
            className="flex h-14 w-full items-center justify-center rounded-control border border-border bg-background text-caption font-semibold text-subtle transition-colors hover:bg-surface hover:text-danger active:bg-border-subtle disabled:pointer-events-none disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Hapus
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleInputDigit('0')}
            aria-label="Angka 0"
            className="flex h-14 w-full items-center justify-center rounded-control border border-border bg-background text-action font-semibold text-foreground transition-colors hover:bg-surface active:bg-border-subtle disabled:pointer-events-none disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            0
          </button>

          <button
            type="button"
            disabled={isLoading || pin.length === 0}
            onClick={handleBackspace}
            aria-label="Hapus satu digit"
            className="flex h-14 w-full items-center justify-center rounded-control border border-border bg-background text-foreground transition-colors hover:bg-surface active:bg-border-subtle disabled:pointer-events-none disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
              <line x1="18" y1="9" x2="12" y2="15" />
              <line x1="12" y1="15" x2="18" y2="9" />
            </svg>
          </button>
        </div>

        {auth?.logout && (
          <div className="mt-4 text-center">
            <Button type="button" variant="link" size="xsmall" onClick={auth.logout} className="text-subtle hover:text-danger">
              Ganti Akun
            </Button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-8 flex items-center justify-center gap-1.5 text-caption text-subtle">
        <svg
          className="size-4 shrink-0 text-subtle"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        <span>Data transaksi tersimpan di perangkat ini</span>
      </footer>
    </div>
  );
}
