import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import type { AuthUser } from '@/features/auth/auth.types';

import ProfileCard, { SectionLabel } from '@/features/user/ProfileCard';
import { useUpdateProfile } from '@/features/user/useUpdateProfile';
import { getApiErrorMessage } from '@/lib/api';

interface ProfileForm {
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
}

const inputClass =
  'w-full rounded-md border border-transparent bg-[#1e1f22] px-3 py-2.5 text-sm text-[#dbdee1] outline-none transition-colors placeholder:text-[#6d6f78] focus:border-[#5865f2] disabled:opacity-60';

export default function ProfileEditPage() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return (
      <div className="p-5 text-sm text-muted-foreground">
        Data profil belum tersedia.
      </div>
    );
  }

  return <ProfileEditForm key={user.id} user={user} />;
}

function ProfileEditForm({ user }: { user: AuthUser }) {
  const navigate = useNavigate();

  const updateProfile = useUpdateProfile();

  const initialForm: ProfileForm = {
    username: user.username,
    displayName: user.displayName,
    bio: user.bio ?? '',
    avatarUrl: user.avatarUrl ?? '',
  };

  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [errorMessage, setErrorMessage] = useState('');

  const isPending = updateProfile.isPending;

  const isDirty =
    form.username !== initialForm.username ||
    form.displayName !== initialForm.displayName ||
    form.bio !== initialForm.bio ||
    form.avatarUrl !== initialForm.avatarUrl;

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrorMessage('');
  };

  const handleReset = () => {
    setForm(initialForm);
    setErrorMessage('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPending) return;

    const username = form.username.trim();
    const displayName = form.displayName.trim();
    const bio = form.bio.trim();
    const avatarUrl = form.avatarUrl.trim();

    if (!username || !displayName) {
      setErrorMessage('Username dan display name wajib diisi.');
      return;
    }

    if (username.length < 3 || username.length > 30) {
      setErrorMessage('Username harus terdiri dari 3–30 karakter.');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setErrorMessage(
        'Username hanya boleh menggunakan huruf, angka, dan underscore.',
      );
      return;
    }

    if (displayName.length > 50) {
      setErrorMessage('Display name maksimal 50 karakter.');
      return;
    }

    if (bio.length > 300) {
      setErrorMessage('Bio maksimal 300 karakter.');
      return;
    }

    if (avatarUrl) {
      try {
        const parsedUrl = new URL(avatarUrl);

        if (
          parsedUrl.protocol !== 'https:' &&
          parsedUrl.protocol !== 'http:'
        ) {
          throw new Error('Invalid protocol');
        }
      } catch {
        setErrorMessage(
          'Avatar harus menggunakan URL HTTP atau HTTPS yang valid.',
        );
        return;
      }
    }

    try {
      await updateProfile.mutateAsync({
        username,
        displayName,
        bio: bio || null,
        avatarUrl: avatarUrl || null,
      });

      navigate('/profile');
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(error, 'Gagal memperbarui profil.'),
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 rounded-xl bg-[#313338] p-4 pb-28 text-[#dbdee1] lg:p-6 lg:pb-28">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Edit Profile</h1>

          <p className="mt-1 text-sm text-[#b5bac1]">
            Perbarui informasi yang ditampilkan pada profil Anda.
          </p>
        </div>

        <Link
          to="/profile"
          className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-[#b5bac1] transition-colors hover:bg-[#35373c] hover:text-white"
        >
          Kembali
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_340px]">
        {/* Profile Form */}
        <form
          id="profile-form"
          onSubmit={handleSubmit}
          className="space-y-5 rounded-lg bg-[#2b2d31] p-5"
        >
          {/* Avatar URL */}
          <div className="space-y-2">
            <label htmlFor="avatarUrl">
              <SectionLabel>Avatar URL</SectionLabel>
            </label>

            <input
              id="avatarUrl"
              type="url"
              value={form.avatarUrl}
              onChange={(event) =>
                updateField('avatarUrl', event.target.value)
              }
              maxLength={2048}
              disabled={isPending}
              placeholder="https://example.com/avatar.png"
              className={inputClass}
            />

            <p className="text-xs text-[#949ba4]">
              Masukkan URL gambar HTTP atau HTTPS. Kosongkan untuk
              menghapus avatar.
            </p>
          </div>

          <hr className="border-[#3f4147]" />

          {/* Display Name */}
          <div className="space-y-2">
            <label htmlFor="displayName">
              <SectionLabel>Display Name</SectionLabel>
            </label>

            <input
              id="displayName"
              type="text"
              value={form.displayName}
              onChange={(event) =>
                updateField('displayName', event.target.value)
              }
              maxLength={50}
              required
              disabled={isPending}
              className={inputClass}
            />
          </div>

          {/* Username */}
          <div className="space-y-2">
            <label htmlFor="username">
              <SectionLabel>Username</SectionLabel>
            </label>

            <div className="flex items-center rounded-md border border-transparent bg-[#1e1f22] px-3 transition-colors focus-within:border-[#5865f2]">
              <span className="text-sm text-[#949ba4]">@</span>

              <input
                id="username"
                type="text"
                value={form.username}
                onChange={(event) =>
                  updateField('username', event.target.value)
                }
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9_]+"
                required
                disabled={isPending}
                className="w-full bg-transparent px-2 py-2.5 text-sm text-[#dbdee1] outline-none disabled:opacity-60"
              />
            </div>

            <p className="text-xs text-[#949ba4]">
              3–30 karakter. Huruf, angka, dan underscore.
            </p>
          </div>

          <hr className="border-[#3f4147]" />

          {/* Bio */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="bio">
                <SectionLabel>Tentang Saya</SectionLabel>
              </label>

              <span className="text-xs text-[#949ba4]">
                {form.bio.length}/300
              </span>
            </div>

            <textarea
              id="bio"
              value={form.bio}
              onChange={(event) => updateField('bio', event.target.value)}
              maxLength={300}
              rows={5}
              disabled={isPending}
              placeholder="Ceritakan sedikit tentang diri Anda..."
              className={`${inputClass} resize-y`}
            />
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-md border border-[#f23f43]/40 bg-[#f23f43]/10 p-3 text-sm text-[#fa777c]"
            >
              {errorMessage}
            </div>
          )}
        </form>

        {/* Profile Preview */}
        <aside className="h-fit space-y-3">
          <SectionLabel>Pratinjau</SectionLabel>

          <ProfileCard
            displayName={form.displayName}
            username={form.username}
            bio={form.bio}
            avatarUrl={form.avatarUrl}
          />

          <div className="space-y-1 rounded-lg bg-[#2b2d31] p-4">
            <SectionLabel>Email</SectionLabel>

            <p className="break-all text-sm">{user.email}</p>
          </div>
        </aside>
      </div>

      {/* Unsaved changes bar */}
      {isDirty && (
        <div className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-lg bg-[#111214] p-3 text-[#dbdee1] shadow-xl ring-1 ring-black/40">
          <p className="pl-1 text-sm font-medium">
            Hati-hati - ada perubahan yang belum disimpan!
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={isPending}
              className="rounded-md px-3 py-2 text-sm font-medium text-white transition-colors hover:underline disabled:opacity-60"
            >
              Reset
            </button>

            <button
              type="submit"
              form="profile-form"
              disabled={isPending}
              className="rounded-md bg-[#248046] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1a6334] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}