import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { authService } from '@/features/auth/auth.service';
import { getApiErrorMessage } from '@/lib/api';

const labelClass =
  'block text-xs font-bold uppercase tracking-wide text-[#b5bac1]';
const inputClass =
  'w-full rounded bg-[#1e1f22] px-3 py-2.5 text-[15px] text-[#dbdee1] outline-none transition placeholder:text-[#6d6f78] focus:ring-2 focus:ring-[#5865f2] disabled:cursor-not-allowed disabled:opacity-60';
const primaryButtonClass =
  'flex h-11 w-full items-center justify-center rounded bg-[#5865f2] text-sm font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50';
const alertClass =
  'rounded-md border border-[#f23f43]/40 bg-[#f23f43]/10 px-3 py-2.5 text-sm text-[#f23f43]';
const linkClass = 'font-medium text-[#00a8fc] hover:underline';

export default function ResendVerificationPage() {
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setErrorMessage('Email wajib diisi.');
      return;
    }

    setIsLoading(true);

    try {
      await authService.resendVerification({ email: normalizedEmail });

      setIsSubmitted(true);
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          'Permintaan gagal diproses. Silakan coba kembali.',
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#3ba55d]/15 text-2xl font-bold text-[#3ba55d]">
          ✓
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">Permintaan Diproses</h1>
          <p className="text-sm text-[#b5bac1]">
            Jika akun memenuhi syarat, email verifikasi akan dikirim. Silakan
            periksa inbox dan folder spam Anda.
          </p>
        </div>

        <div className="rounded-md bg-[#1e1f22] p-3 text-left">
          <p className="text-xs font-bold uppercase tracking-wide text-[#b5bac1]">
            Email tujuan
          </p>
          <p className="mt-1 break-all text-sm text-[#dbdee1]">
            {email.trim().toLowerCase()}
          </p>
        </div>

        <Link to="/login" className={primaryButtonClass}>
          Kembali ke Login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold text-white">
          Kirim Ulang Email Verifikasi
        </h1>
        <p className="text-sm text-[#b5bac1]">
          Masukkan alamat email yang digunakan saat registrasi.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoading}
            required
            className={inputClass}
          />
        </div>

        {errorMessage && (
          <div role="alert" className={alertClass}>
            {errorMessage}
          </div>
        )}

        <button type="submit" disabled={isLoading} className={primaryButtonClass}>
          {isLoading ? 'Memproses...' : 'Kirim Ulang Email'}
        </button>
      </form>

      <p className="text-center text-sm text-[#949ba4]">
        Sudah melakukan verifikasi?{' '}
        <Link to="/login" className={linkClass}>
          Masuk
        </Link>
      </p>
    </div>
  );
}