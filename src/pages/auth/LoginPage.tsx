import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/features/auth/auth.store';
import { getApiErrorMessage } from '@/lib/api';

interface LoginLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');
const GOOGLE_OAUTH_URL = `${API_BASE_URL}/auth/google`;
const GITHUB_OAUTH_URL = `${API_BASE_URL}/auth/github`;

const labelClass =
  'block text-xs font-bold uppercase tracking-wide text-[#b5bac1]';
const inputClass =
  'w-full rounded bg-[#1e1f22] px-3 py-2.5 text-[15px] text-[#dbdee1] outline-none transition placeholder:text-[#6d6f78] focus:ring-2 focus:ring-[#5865f2] disabled:cursor-not-allowed disabled:opacity-60';
const primaryButtonClass =
  'flex h-11 w-full items-center justify-center rounded bg-[#5865f2] text-sm font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50';
const oauthLinkClass =
  'flex h-11 items-center justify-center rounded bg-[#4e5058] text-sm font-medium text-white transition hover:bg-[#6d6f78]';
const alertClass =
  'rounded-md border border-[#f23f43]/40 bg-[#f23f43]/10 px-3 py-2.5 text-sm text-[#f23f43]';
const linkClass = 'font-medium text-[#00a8fc] hover:underline';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const setSession = useAuthStore((state) => state.setSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const locationState = location.state as LoginLocationState | null;

  const redirectTo = locationState?.from?.pathname
    ? `${locationState.from.pathname}${locationState.from.search ?? ''}${locationState.from.hash ?? ''}`
    : '/';

  // Dibaca dari router location (bukan di level modul), supaya tetap
  // benar saat navigasi client-side.
  const oauthStatus = new URLSearchParams(location.search).get('oauth');

  const oauthErrorMessage =
    oauthStatus === 'failed'
      ? 'Autentikasi OAuth gagal. Silakan coba kembali.'
      : oauthStatus === 'cancelled'
        ? 'Autentikasi dibatalkan.'
        : '';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setErrorMessage('Email dan password wajib diisi.');
      return;
    }

    if (password.length < 12 || password.length > 128) {
      setErrorMessage('Password harus terdiri dari 12 sampai 128 karakter.');
      return;
    }

    setIsLoading(true);

    try {
      const session = await authService.login({
        email: normalizedEmail,
        password,
      });

      setSession(session);

      navigate(redirectTo, { replace: true });
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(error, 'Login gagal. Silakan coba kembali.'),
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold text-white">
          Selamat datang kembali!
        </h1>
        <p className="text-sm text-[#b5bac1]">Masuk ke akun Disclike Anda.</p>
      </div>

      {oauthErrorMessage && (
        <div role="alert" className={alertClass}>
          {oauthErrorMessage}
        </div>
      )}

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
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoading}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Masukkan password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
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
          {isLoading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <div className="space-y-3">
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-[#949ba4]">
          <span className="h-px flex-1 bg-[#3f4147]" />
          Atau masuk dengan
          <span className="h-px flex-1 bg-[#3f4147]" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <a href={GOOGLE_OAUTH_URL} className={oauthLinkClass}>
            Google
          </a>
          <a href={GITHUB_OAUTH_URL} className={oauthLinkClass}>
            GitHub
          </a>
        </div>
      </div>

      <div className="space-y-2 text-center text-sm text-[#949ba4]">
        <p>
          Belum punya akun?{' '}
          <Link to="/register" className={linkClass}>
            Daftar
          </Link>
        </p>
        <p>
          Belum menerima email verifikasi?{' '}
          <Link to="/resend-verification" className={linkClass}>
            Kirim ulang
          </Link>
        </p>
      </div>
    </div>
  );
}