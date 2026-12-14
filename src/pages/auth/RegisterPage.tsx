
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import { authService } from '@/features/auth/auth.service';
import { getApiErrorMessage } from '@/lib/api';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage('');

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();
    const normalizedDisplayName = displayName.trim();


    if (
      !normalizedEmail ||
      !normalizedUsername ||
      !normalizedDisplayName ||
      !password ||
      !confirmPassword
    ) {
      setErrorMessage('Semua field wajib diisi.');
      return;
    }


    if (
      normalizedUsername.length < 3 ||
      normalizedUsername.length > 30 ||
      !/^[a-zA-Z0-9_]+$/.test(normalizedUsername)
    ) {
      setErrorMessage(
        'Username harus 3–30 karakter dan hanya boleh menggunakan huruf, angka, atau underscore.',
      );
      return;
    }


    if (normalizedDisplayName.length > 50) {
      setErrorMessage('Nama tampilan maksimal 50 karakter.');
      return;
    }


    if (password.length < 12 || password.length > 128) {
      setErrorMessage(
        'Password harus terdiri dari 12 sampai 128 karakter.',
      );
      return;
    }


    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak sesuai.');
      return;
    }

    setIsLoading(true);

    try {
      await authService.register({
        email: normalizedEmail,
        username: normalizedUsername,
        displayName: normalizedDisplayName,
        password,
      });

      setIsRegistered(true);
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          'Registrasi gagal. Silakan coba kembali.',
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }


  if (isRegistered) {
    return (
      <div className="space-y-5 text-center">
        <div className="space-y-2">
          <h1 className="text-xl font-bold">
            Registrasi Berhasil
          </h1>

          <p className="text-sm text-muted-foreground">
            Akun berhasil dibuat. Silakan periksa email Anda
            untuk melakukan verifikasi sebelum login.
          </p>
        </div>

        <div className="rounded-md border p-3 text-left text-sm">
          <p className="font-medium">Email tujuan</p>
          <p className="mt-1 break-all text-muted-foreground">
            {email.trim().toLowerCase()}
          </p>
        </div>

        <Button
          type="button"
          className="w-full"
          onClick={() => navigate('/login', { replace: true })}
        >
          Kembali ke Login
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-xl font-bold">
          Buat Akun
        </h1>

        <p className="text-sm text-muted-foreground">
          Daftar untuk mulai menggunakan Disclike.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="displayName"
            className="text-sm font-medium"
          >
            Nama Tampilan
          </label>

          <Input
            id="displayName"
            type="text"
            placeholder="Nama Anda"
            autoComplete="name"
            maxLength={50}
            value={displayName}
            onChange={(event) =>
              setDisplayName(event.target.value)
            }
            disabled={isLoading}
            required
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="username"
            className="text-sm font-medium"
          >
            Username
          </label>

          <Input
            id="username"
            type="text"
            placeholder="username"
            autoComplete="username"
            minLength={3}
            maxLength={30}
            value={username}
            onChange={(event) =>
              setUsername(event.target.value)
            }
            disabled={isLoading}
            required
          />

          <p className="text-xs text-muted-foreground">
            3–30 karakter. Gunakan huruf, angka, atau underscore.
          </p>
        </div>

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
            maxLength={254}
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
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
            placeholder="Minimal 12 karakter"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            disabled={isLoading}
            required
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="confirmPassword"
            className="text-sm font-medium"
          >
            Konfirmasi Password
          </label>

          <Input
            id="confirmPassword"
            type="password"
            placeholder="Ulangi password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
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
          {isLoading ? 'Memproses...' : 'Daftar'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{' '}
        <Link
          to="/login"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
