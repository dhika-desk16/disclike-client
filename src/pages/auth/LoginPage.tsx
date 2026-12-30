import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/features/auth/auth.store';
import { getApiErrorMessage } from '@/lib/api';
import { MdiGithub, UimGoogle } from '@/assets/icons/icones';

interface LoginLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
  autoJoinInvitation?: boolean;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');
const GOOGLE_OAUTH_URL = `${API_BASE_URL}/auth/google`;
const GITHUB_OAUTH_URL = `${API_BASE_URL}/auth/github`;

const labelClass = 'block text-sm font-medium text-[#b8c5d6]';
const inputClass =
  'w-full rounded-lg border border-white/10 bg-[#08111c] px-3.5 py-2.5 text-base text-[#dbe3ee] outline-none transition placeholder:text-[#5f7088] focus:border-[#4d8dff] focus:ring-2 focus:ring-[#4d8dff]/40 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px]';
const primaryButtonClass =
  'flex h-12 w-full items-center justify-center rounded-lg bg-[#0b5cd6] text-sm font-semibold text-white transition hover:bg-[#1a6ef0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4d8dff] disabled:cursor-not-allowed disabled:opacity-50 sm:h-11';
const oauthLinkClass =
  'flex h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4d8dff]';
const alertClass =
  'rounded-lg border border-[#f23f43]/40 bg-[#f23f43]/10 px-3 py-2.5 text-sm text-[#ff7a7d]';
const linkClass = 'font-medium text-[#6aa6ff] hover:underline';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const setSession = useAuthStore((state) => state.setSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);


  const locationState = location.state as LoginLocationState | null;

  const requestedPath = locationState?.from?.pathname
    ? `${locationState.from.pathname}${locationState.from.search ?? ''}${locationState.from.hash ?? ''}`
    : '/';

  const redirectTo =
    requestedPath.startsWith('/') &&
      !requestedPath.startsWith('//') &&
      !requestedPath.includes('\\')
      ? requestedPath
      : '/';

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

      navigate(redirectTo, {
        replace: true,
        state: locationState?.autoJoinInvitation
          ? { autoJoinInvitation: true }
          : null,
      });
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(error, 'Login gagal. Silakan coba kembali.'),
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Selamat datang kembali
        </h1>
        <p className="text-sm text-[#8797ad]">
          Belum punya akun?{' '}
          <Link to="/register" className={linkClass}>
            Daftar
          </Link>
        </p>
      </div>

      {oauthErrorMessage && (
        <div role="alert" className={alertClass}>
          {oauthErrorMessage}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <a href={GOOGLE_OAUTH_URL} className={oauthLinkClass}>
          <UimGoogle className='size-6' />
          Google
        </a>
        <a href={GITHUB_OAUTH_URL} className={oauthLinkClass}>
          <MdiGithub className='size-6' />
          GitHub
        </a>
      </div>

      <div className="flex items-center gap-3 text-xs text-[#8797ad]">
        <span className="h-px flex-1 bg-white/10" />
        atau pakai email
        <span className="h-px flex-1 bg-white/10" />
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
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Masukkan password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isLoading}
              required
              className={`${inputClass} pr-28`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 rounded-r-lg px-3 text-xs font-semibold text-[#6aa6ff] hover:text-white"
            >
              {showPassword ? 'Sembunyikan' : 'Lihat'}
            </button>
          </div>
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

      <p className="text-center text-sm text-[#8797ad]">
        Belum menerima email verifikasi?{' '}
        <Link to="/resend-verification" className={linkClass}>
          Kirim ulang
        </Link>
      </p>
    </div>
  );
}