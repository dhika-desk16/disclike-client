import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router';

import { getApiErrorMessage } from '@/lib/api';
import { CommunityIconImage } from '@/features/community/CommunityIconImage';
import { useCommunity } from '@/features/community/useCommunity';
import { useUpdateCommunity } from '@/features/community/useUpdateCommunity';
import type { UpdateCommunityRequest } from '@/features/community/community.types';

type CommunityFormData = {
  name: string;
  description: string;
  visibility: 'public' | 'private';
};

const visibilityOptions = [
  { value: 'public', label: 'Publik', hint: 'Muncul di Jelajahi dan bisa diikuti siapa saja.' },
  { value: 'private', label: 'Privat', hint: 'Hanya untuk orang yang diajak bergabung.' },
] as const;

const labelClass = 'mb-2 flex justify-between text-sm font-semibold text-white';
const fieldClass =
  'w-full rounded-xl border border-[#27272b] bg-[#050506] px-4 py-3 text-base text-white outline-none transition placeholder:text-[#6d6f78] focus:border-[#8a8a93] disabled:opacity-50 sm:text-sm';

export default function CommunitySettingsPage() {
  const { communityId = '' } = useParams();
  const { data: community, isLoading, isError, error, refetch } = useCommunity(communityId);
  const updateMutation = useUpdateCommunity(communityId);

  const [form, setForm] = useState<CommunityFormData | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  const currentForm: CommunityFormData = form ?? {
    name: community?.name ?? '',
    description: community?.description ?? '',
    visibility: community?.visibility ?? 'public',
  };

  function handleChange(changes: Partial<CommunityFormData>) {
    setForm({ ...currentForm, ...changes });
    setSuccessMessage('');
    updateMutation.reset();
  }

  function handleCancel() {
    setForm(null);
    setSuccessMessage('');
    updateMutation.reset();
  }

  if (isLoading) {
    return <p className="p-8 text-sm text-[#949ba4]">Memuat informasi komunitas...</p>;
  }

  if (isError || !community) {
    return (
      <div role="alert" className="space-y-3 p-8">
        <p className="text-sm text-[#ff7a7d]">
          {getApiErrorMessage(error, 'Gagal memuat komunitas.')}
        </p>
        <button type="button" onClick={() => refetch()} className="text-sm text-white underline">
          Coba lagi
        </button>
      </div>
    );
  }

  const payload: UpdateCommunityRequest = {};
  const name = currentForm.name.trim();
  const description = currentForm.description.trim();

  if (name !== community.name) payload.name = name;
  if (description !== (community.description ?? '')) payload.description = description;
  if (currentForm.visibility !== community.visibility) payload.visibility = currentForm.visibility;

  const isDirty = Object.keys(payload).length > 0;
  const isPending = updateMutation.isPending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isDirty || !name) return;

    try {
      await updateMutation.mutateAsync(payload);
      setForm(null);
      setSuccessMessage('Perubahan berhasil disimpan.');
    } catch {
      // Pesan galat ditampilkan dari updateMutation.error
    }
  }

  return (
    <div className="w-full text-[#dbdee1]">
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-[#1c1c20] pb-5">
          <h1 className="text-2xl font-bold tracking-tight text-white">Pengaturan komunitas</h1>
          <p className="mt-1 text-sm text-[#949ba4]">
            Atur identitas komunitas dan siapa yang bisa bergabung.
          </p>
        </header>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <form onSubmit={handleSubmit} className="space-y-7">
            <label className="block">
              <span className={labelClass}>
                Nama komunitas
                <span className="text-xs font-normal text-[#6d6f78]">{currentForm.name.length}/100</span>
              </span>
              <input
                type="text"
                required
                maxLength={100}
                value={currentForm.name}
                onChange={(event) => handleChange({ name: event.target.value })}
                disabled={isPending}
                className={fieldClass}
              />
            </label>

            <label className="block">
              <span className={labelClass}>
                Deskripsi
                <span className="text-xs font-normal text-[#6d6f78]">{currentForm.description.length}/1000</span>
              </span>
              <textarea
                rows={5}
                maxLength={1000}
                value={currentForm.description}
                onChange={(event) => handleChange({ description: event.target.value })}
                placeholder="Ceritakan komunitas ini tentang apa"
                disabled={isPending}
                className={`${fieldClass} resize-y`}
              />
            </label>

            <fieldset disabled={isPending}>
              <legend className={labelClass}>Visibilitas</legend>
              <div className="space-y-2">
                {visibilityOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex cursor-pointer items-center gap-4 rounded-xl border border-[#222227] p-4 transition hover:bg-[#111114] has-[:checked]:border-white has-[:checked]:bg-[#141417]"
                  >
                    <input
                      type="radio"
                      name="visibility"
                      value={option.value}
                      checked={currentForm.visibility === option.value}
                      onChange={() => handleChange({ visibility: option.value })}
                      className="size-4 accent-white"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-white">{option.label}</span>
                      <span className="block text-xs text-[#949ba4]">{option.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {successMessage && <p role="status" className="text-sm text-[#4cc97f]">{successMessage}</p>}

            {isDirty && (
              <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2f2f35] bg-[#16161a] p-3 pl-4 shadow-2xl shadow-black">
                {updateMutation.isError ? (
                  <p role="alert" className="text-sm text-[#ff7a7d]">
                    {getApiErrorMessage(updateMutation.error)}
                  </p>
                ) : (
                  <p className="text-sm text-white">Ada perubahan yang belum disimpan.</p>
                )}
                <div className="ml-auto flex items-center gap-2">
                  <button type="button" onClick={handleCancel} disabled={isPending} className="px-3 py-2 text-sm text-[#c4c4cc] hover:text-white">
                    Batal
                  </button>
                  <button type="submit" disabled={isPending || !name} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/85 disabled:opacity-40">
                    {isPending ? 'Menyimpan...' : 'Simpan perubahan'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <aside className="order-first lg:order-none">
            <p className="mb-2 text-sm font-semibold text-white">Pratinjau</p>
            <div className="overflow-hidden rounded-2xl border border-[#222227] bg-[#111114] lg:sticky lg:top-6">
              <div className="h-24 bg-gradient-to-br from-[#26262c] to-[#141417]" />
              <div className="px-4 pb-5">
                <CommunityIconImage
                  communityId={communityId}
                  hasIcon={Boolean(community.iconUrl)}
                  className="-mt-8 flex size-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-[#111114] bg-[#27272d] text-2xl font-bold text-white"
                  fallback={name.charAt(0).toUpperCase() || '?'}
                />
                <p className="mt-3 break-words font-bold text-white">{name || 'Nama komunitas'}</p>
                <p className="text-xs text-[#949ba4]">
                  {currentForm.visibility === 'public' ? 'Publik' : 'Privat'}
                </p>
                <p className="mt-2 line-clamp-4 break-words text-sm text-[#b5bac1]">
                  {description || 'Belum ada deskripsi.'}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}