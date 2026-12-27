import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';

import { useAuthStore } from '@/features/auth/auth.store';
import type { AuthUser } from '@/features/auth/auth.types';
import ProfileCard from '@/features/user/ProfileCard';
import { useUpdateProfile } from '@/features/user/useUpdateProfile';
import { getApiErrorMessage } from '@/lib/api';

interface ProfileForm {
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
}

const panelClass = 'overflow-hidden rounded-2xl border border-[#26262c] bg-[#18181c]';
const titleClass = 'border-b border-[#26262c] px-5 py-3 text-sm font-semibold text-white';
const inputClass =
  'w-full rounded-xl border border-[#26262c] bg-[#0a0a0c] px-4 py-3 text-base text-white outline-none transition placeholder:text-[#6d6f78] focus:border-[#5865f2] disabled:opacity-60 sm:text-sm';

function Field({ id, label, note, hint, children }: { id: string; label: string; note?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-3 text-sm">
        <label htmlFor={id} className="font-semibold text-white">
          {label}
        </label>
        {note && <span className="text-xs text-[#6d6f78]">{note}</span>}
      </div>
      {children}
      {hint && <p className="text-xs text-[#949ba4]">{hint}</p>}
    </div>
  );
}

export default function ProfileEditPage() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <p className="p-8 text-sm text-[#949ba4]">Data profil belum tersedia.</p>;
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
  const isDirty = (Object.keys(initialForm) as (keyof ProfileForm)[]).some(
    (key) => form[key] !== initialForm[key],
  );

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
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

    if (!username || !displayName) return setErrorMessage('Username dan nama tampilan wajib diisi.');
    if (username.length < 3 || username.length > 30) return setErrorMessage('Username harus terdiri dari 3–30 karakter.');
    if (!/^[a-zA-Z0-9_]+$/.test(username)) return setErrorMessage('Username hanya boleh menggunakan huruf, angka, dan underscore.');
    if (displayName.length > 50) return setErrorMessage('Nama tampilan maksimal 50 karakter.');
    if (bio.length > 300) return setErrorMessage('Bio maksimal 300 karakter.');

    if (avatarUrl) {
      try {
        const { protocol } = new URL(avatarUrl);
        if (protocol !== 'https:' && protocol !== 'http:') throw new Error('Invalid protocol');
      } catch {
        return setErrorMessage('Avatar harus menggunakan URL HTTP atau HTTPS yang valid.');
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
      setErrorMessage(getApiErrorMessage(error, 'Gagal memperbarui profil.'));
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl p-4 text-[#dbdee1] lg:p-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Edit profil</h1>
          <p className="mt-1 text-sm text-[#949ba4]">Atur tampilan Anda di Disclike.</p>
        </div>
        <Link to="/profile" className="shrink-0 rounded-lg border border-[#26262c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#232329]">
          Kembali
        </Link>
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <form onSubmit={handleSubmit} className="space-y-5">
          <section className={panelClass}>
            <h2 className={titleClass}>Informasi profil</h2>
            <div className="space-y-5 p-5">
              <Field id="avatarUrl" label="URL avatar" hint="Gambar HTTP atau HTTPS. Kosongkan untuk menghapus avatar.">
                <input id="avatarUrl" type="url" maxLength={2048} value={form.avatarUrl} disabled={isPending} placeholder="https://example.com/avatar.png" onChange={(event) => updateField('avatarUrl', event.target.value)} className={inputClass} />
              </Field>

              <Field id="displayName" label="Nama tampilan" note={`${form.displayName.length}/50`}>
                <input id="displayName" required maxLength={50} value={form.displayName} disabled={isPending} onChange={(event) => updateField('displayName', event.target.value)} className={inputClass} />
              </Field>

              <Field id="username" label="Username" hint="3–30 karakter. Huruf, angka, dan underscore.">
                <div className="relative">
                  <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-[#949ba4]">@</span>
                  <input id="username" required minLength={3} maxLength={30} pattern="[a-zA-Z0-9_]+" value={form.username} disabled={isPending} onChange={(event) => updateField('username', event.target.value)} className={`${inputClass} pl-9`} />
                </div>
              </Field>

              <Field id="bio" label="Tentang saya" note={`${form.bio.length}/300`}>
                <textarea id="bio" rows={5} maxLength={300} value={form.bio} disabled={isPending} placeholder="Ceritakan sedikit tentang diri Anda" onChange={(event) => updateField('bio', event.target.value)} className={`${inputClass} resize-y`} />
              </Field>

              <div className="border-t border-[#26262c] pt-4 text-sm">
                <p className="font-semibold text-white">Email</p>
                <p className="mt-1 break-all text-[#949ba4]">{user.email}</p>
              </div>
            </div>
          </section>

          {errorMessage && (
            <p role="alert" className="text-sm text-[#ff7a7d]">
              {errorMessage}
            </p>
          )}

          {isDirty && (
            <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#38383f] bg-[#232329] p-3 pl-4 shadow-2xl shadow-black">
              <p className="text-sm font-medium text-white">Ada perubahan yang belum disimpan.</p>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" onClick={handleReset} disabled={isPending} className="px-3 py-2 text-sm text-[#dbdee1] hover:text-white disabled:opacity-60">
                  Reset
                </button>
                <button type="submit" disabled={isPending} className="rounded-lg bg-[#5865f2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4752c4] disabled:opacity-60">
                  {isPending ? 'Menyimpan...' : 'Simpan perubahan'}
                </button>
              </div>
            </div>
          )}
        </form>

        <aside className="order-first lg:order-none lg:sticky lg:top-4">
          <p className="mb-2 text-sm font-semibold text-white">Pratinjau</p>
          <ProfileCard displayName={form.displayName} username={form.username} bio={form.bio} avatarUrl={form.avatarUrl} />
        </aside>
      </div>
    </div>
  );
}