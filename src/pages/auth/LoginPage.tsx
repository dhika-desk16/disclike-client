
import { useState, type FormEvent } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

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
const oauthStatus = new URLSearchParams(location.search).get('oauth');

const oauthErrorMessage =
  oauthStatus === 'failed'
    ? 'Autentikasi OAuth gagal. Silakan coba kembali.'
    : oauthStatus === 'cancelled'
      ? 'Autentikasi dibatalkan.'
      : '';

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

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');

  const GOOGLE_OAUTH_URL = `${API_BASE_URL}/auth/google`;
  const GITHUB_OAUTH_URL = `${API_BASE_URL}/auth/github`;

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
        getApiErrorMessage(
          error,
          'Login gagal. Silakan coba kembali.',
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-xl font-bold">Masuk</h1>

        <p className="text-sm text-muted-foreground">
          Masuk ke akun Disclike Anda.
        </p>
      </div>

      {oauthErrorMessage && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {oauthErrorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="text-sm font-medium"
          >
            Email
          </label>

          <Input
            id="email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoading}
            required
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="password"
            className="text-sm font-medium"
          >
            Password
          </label>

          <Input
            id="password"
            type="password"
            placeholder="Masukkan password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isLoading}
            required
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {errorMessage}
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? 'Memproses...' : 'Masuk'}
        </Button>
      </form>
      <div className="space-y-3">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>

          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Atau masuk dengan
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <a
            href={GOOGLE_OAUTH_URL}
            className="flex h-10 items-center justify-center rounded-md border text-sm font-medium transition-colors hover:bg-accent"
          >
            Google
          </a>

          <a
            href={GITHUB_OAUTH_URL}
            className="flex h-10 items-center justify-center rounded-md border text-sm font-medium transition-colors hover:bg-accent"
          >
            GitHub
          </a>
        </div>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun?{' '}
        <Link
          to="/register"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Daftar
        </Link>
      </p>
      <p className="text-center text-sm">
        Belum menerima email verifikasi?{' '}
        <Link
          to="/resend-verification"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Kirim ulang
        </Link>
      </p>
    </div>
  );
}
