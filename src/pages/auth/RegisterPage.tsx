import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';

import { authService } from '@/features/auth/auth.service';
import { getApiErrorMessage } from '@/lib/api';

const labelClass =
  'block text-xs font-bold uppercase tracking-wide text-[#b5bac1]';
const inputClass =
  'w-full rounded bg-[#1e1f22] px-3 py-2.5 text-[15px] text-[#dbdee1] outline-none transition placeholder:text-[#6d6f78] focus:ring-2 focus:ring-[#5865f2] disabled:cursor-not-allowed disabled:opacity-60';
const hintClass = 'text-xs text-[#949ba4]';
const primaryButtonClass =
  'flex h-11 w-full items-center justify-center rounded bg-[#5865f2] text-sm font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50';
const alertClass =
  'rounded-md border border-[#f23f43]/40 bg-[#f23f43]/10 px-3 py-2.5 text-sm text-[#f23f43]';
const linkClass = 'font-medium text-[#00a8fc] hover:underline';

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
      setErrorMessage('Password harus terdiri dari 12 sampai 128 karakter.');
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
        getApiErrorMessage(error, 'Registrasi gagal. Silakan coba kembali.'),
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (isRegistered) {
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#3ba55d]/15 text-2xl font-bold text-[#3ba55d]">
          ✓
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">Registrasi Berhasil</h1>
          <p className="text-sm text-[#b5bac1]">
            Akun berhasil dibuat. Silakan periksa email Anda untuk melakukan
            verifikasi sebelum login.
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

        <button
          type="button"
          onClick={() => navigate('/login', { replace: true })}
          className={primaryButtonClass}
        >
          Kembali ke Login
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold text-white">Buat Akun</h1>
        <p className="text-sm text-[#b5bac1]">
          Daftar untuk mulai menggunakan Disclike.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="displayName" className={labelClass}>
            Nama Tampilan
          </label>
          <input
            id="displayName"
            type="text"
            placeholder="Nama Anda"
            autoComplete="name"
            maxLength={50}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            disabled={isLoading}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="username" className={labelClass}>
            Username
          </label>
          <input
            id="username"
            type="text"
            placeholder="username"
            autoComplete="username"
            minLength={3}
            maxLength={30}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            disabled={isLoading}
            required
            className={inputClass}
          />
          <p className={hintClass}>
            3–30 karakter. Gunakan huruf, angka, atau underscore.
          </p>
        </div>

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

        <div className="space-y-2">
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Minimal 12 karakter"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isLoading}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="confirmPassword" className={labelClass}>
            Konfirmasi Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="Ulangi password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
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
          {isLoading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>

      <p className="text-center text-sm text-[#949ba4]">
        Sudah punya akun?{' '}
        <Link to="/login" className={linkClass}>
          Masuk
        </Link>
      </p>
    </div>
  );
}