import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';

import { authService } from '@/features/auth/auth.service';
import { getApiErrorMessage } from '@/lib/api';

const labelClass = 'block text-sm font-medium text-[#b8c5d6]';
const inputClass =
  'w-full rounded-lg border border-white/10 bg-[#08111c] px-3.5 py-2.5 text-base sm:text-[15px] text-[#dbe3ee] outline-none transition placeholder:text-[#5f7088] focus:border-[#4d8dff] focus:ring-2 focus:ring-[#4d8dff]/40 disabled:cursor-not-allowed disabled:opacity-60';
const hintClass = 'text-xs text-[#8797ad]';
const primaryButtonClass =
  'flex h-12 w-full sm:h-11 items-center justify-center rounded-lg bg-[#0b5cd6] text-sm font-semibold text-white transition hover:bg-[#1a6ef0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4d8dff] disabled:cursor-not-allowed disabled:opacity-50';
const alertClass =
  'rounded-lg border border-[#f23f43]/40 bg-[#f23f43]/10 px-3 py-2.5 text-sm text-[#ff7a7d]';
const linkClass = 'font-medium text-[#6aa6ff] hover:underline';

function Requirement({ met, label }: { met: boolean; label: string }) {
  return (
    <li
      className={`flex items-center gap-2 ${met ? 'text-[#5fd58a]' : 'text-[#8797ad]'}`}
    >
      <span
        aria-hidden="true"
        className={`flex h-4 w-4 items-center justify-center rounded-full border text-[10px] ${met ? 'border-[#3ba55d] bg-[#3ba55d]/20' : 'border-white/20'}`}
      >
        {met ? '✓' : ''}
      </span>
      {label}
      <span className="sr-only">{met ? ' terpenuhi' : ' belum terpenuhi'}</span>
    </li>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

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
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold sm:text-3xl tracking-tight text-white">
            Cek email Anda
          </h1>
          <p className="text-sm leading-relaxed text-[#b8c5d6]">
            Akun berhasil dibuat. Verifikasi lewat tautan yang dikirim ke{' '}
            <span className="break-all font-semibold text-white">
              {email.trim().toLowerCase()}
            </span>{' '}
            sebelum login.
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

  const passwordType = showPassword ? 'text' : 'password';
  const isUsernameValid = /^[a-zA-Z0-9_]{3,30}$/.test(username.trim());
  const isPasswordLongEnough = password.length >= 12;
  const isPasswordMatch = password !== '' && password === confirmPassword;
  const passwordProgress = Math.min(password.length / 12, 1) * 100;

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl tracking-tight text-white">
          Buat akun
        </h1>
        <p className="text-sm text-[#8797ad]">
          Sudah punya akun?{' '}
          <Link to="/login" className={linkClass}>
            Masuk
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="displayName" className={labelClass}>
              Nama tampilan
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
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8797ad]"
              >
                @
              </span>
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
              aria-describedby="usernameHint"
              className={`${inputClass} pl-8`}
            />
            </div>
          </div>

          <p id="usernameHint" className={`${hintClass} -mt-2 sm:col-span-2`}>
            Username 3–30 karakter: huruf, angka, atau underscore.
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
          <div className="relative">
            <input
            id="password"
            type={passwordType}
            placeholder="Minimal 12 karakter"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isLoading}
            required
            className={`${inputClass} pr-24`}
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
          <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full transition-all ${isPasswordLongEnough ? 'bg-[#3ba55d]' : 'bg-[#4d8dff]'}`}
              style={{ width: `${passwordProgress}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="confirmPassword" className={labelClass}>
            Konfirmasi password
          </label>
          <input
            id="confirmPassword"
            type={passwordType}
            placeholder="Ulangi password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            disabled={isLoading}
            required
            className={inputClass}
          />
        </div>

        <ul className="space-y-2 rounded-lg bg-white/5 p-3 text-xs">
          <Requirement met={isUsernameValid} label="Username 3–30 karakter yang valid" />
          <Requirement met={isPasswordLongEnough} label="Password minimal 12 karakter" />
          <Requirement met={isPasswordMatch} label="Konfirmasi password cocok" />
        </ul>

        {errorMessage && (
          <div role="alert" className={alertClass}>
            {errorMessage}
          </div>
        )}

        <button type="submit" disabled={isLoading} className={primaryButtonClass}>
          {isLoading ? 'Memproses...' : 'Daftar'}
        </button>
      </form>
    </div>
  );
}