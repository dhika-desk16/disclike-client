import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router';

import { getApiErrorMessage } from '@/lib/api';

import { useCommunity } from '@/features/community/useCommunity';
import { useUpdateCommunity } from '@/features/community/useUpdateCommunity';

import type {
  UpdateCommunityRequest,
} from '@/features/community/community.types';


type CommunityFormData = {
  name: string;
  description: string;
  visibility: 'public' | 'private';
};

const labelClass =
  'text-xs font-bold uppercase tracking-wide text-[#b5bac1]';

const fieldClass =
  'w-full rounded bg-[#101113] px-3 py-2.5 text-[15px] text-[#dbdee1] outline-none transition placeholder:text-[#6d6f78] focus:ring-2 focus:ring-[#5865f2] disabled:cursor-not-allowed disabled:opacity-50';


export default function CommunitySettingsPage() {
  const { communityId = '' } = useParams();

  const {
    data: community,
    isLoading,
    isError,
    error,
    refetch,
  } = useCommunity(communityId);

  const updateMutation = useUpdateCommunity(communityId);

  const [form, setForm] = useState<CommunityFormData | null>(null);

  const currentForm: CommunityFormData = form ?? {
    name: community?.name ?? '',
    description: community?.description ?? '',
    visibility: community?.visibility ?? 'public',
  };

  const [successMessage, setSuccessMessage] = useState('');


  function handleChange(
    field: keyof UpdateCommunityRequest,
    value: string,
  ) {
    setForm((previous) => ({
      ...currentForm,
      ...previous,
      [field]: value,
    }));

    setSuccessMessage('');
    updateMutation.reset();
  }

  function handleCancel() {
    setForm(null);
    setSuccessMessage('');
    updateMutation.reset();
  }


  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!community) return;

    const payload: UpdateCommunityRequest = {};

    const name = currentForm.name.trim();
    const description = currentForm.description?.trim() ?? '';

    if (name !== community.name) {
      payload.name = name;
    }

    if (description !== (community.description ?? '')) {
      payload.description = description;
    }

    if (currentForm.visibility !== community.visibility) {
      payload.visibility = currentForm.visibility;
    }

    if (Object.keys(payload).length === 0) {
      setSuccessMessage('Tidak ada perubahan untuk disimpan.');
      return;
    }

    setSuccessMessage('');

    try {
      await updateMutation.mutateAsync(payload);
      setSuccessMessage('Informasi komunitas berhasil diperbarui.');
    } catch { /* empty */ }
  }

  if (isLoading) {
    return (
      <p className="text-sm text-[#949ba4]">
        Memuat informasi komunitas...
      </p>
    );
  }

  if (isError || !community) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-[#f23f43]">
          {getApiErrorMessage(error, 'Gagal memuat komunitas.')}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded bg-[#4e5058] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#6d6f78]"
        >
          Coba Lagi
        </button>
      </div>
    );
  }
  const isPending = updateMutation.isPending;

  return (
    <div className="h-full overflow-y-auto bg-[#18191c] text-[#dbdee1] [scrollbar-color:#1a1b1e_#2b2d31] [scrollbar-width:thin]">
      <div className="max-w-2xl space-y-6 p-4 pt-16 lg:p-10 lg:pt-10">
        <div>
          <h1 className="text-xl font-bold text-white">Overview Komunitas</h1>
          <p className="mt-1 text-sm text-[#b5bac1]">
            Kelola informasi dasar komunitas Anda.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-lg bg-[#2b2d31] p-5"
        >
          <div className="space-y-2">
            <label htmlFor="community-name" className={labelClass}>
              Nama komunitas
            </label>

            <input
              id="community-name"
              type="text"
              value={currentForm.name ?? ''}
              onChange={(event) =>
                handleChange('name', event.target.value)
              }
              maxLength={100}
              required
              disabled={isPending}
              className={fieldClass}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="community-description" className={labelClass}>
              Deskripsi
            </label>

            <textarea
              id="community-description"
              value={currentForm.description ?? ''}
              onChange={(event) =>
                handleChange('description', event.target.value)
              }
              rows={4}
              maxLength={1000}
              disabled={isPending}
              className={`${fieldClass} resize-y`}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="community-visibility" className={labelClass}>
              Visibilitas komunitas
            </label>

            <select
              id="community-visibility"
              value={currentForm.visibility}
              onChange={(event) =>
                handleChange('visibility', event.target.value)
              }
              disabled={isPending}
              className={fieldClass}
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>

          {successMessage && (
            <p role="status" className="text-sm text-[#3ba55d]">
              {successMessage}
            </p>
          )}

          {updateMutation.isError && (
            <p role="alert" className="text-sm text-[#f23f43]">
              {getApiErrorMessage(updateMutation.error)}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#3f4147] pt-4">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isPending}
              className="rounded px-4 py-2 text-sm font-medium text-white transition hover:underline disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="rounded bg-[#5865f2] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#4752c4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? 'Menyimpan...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <section className="space-y-2 rounded-lg border border-[#f23f43]/40 bg-[#f23f43]/5 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#f23f43]">
            Danger Zone
          </h2>

          <p className="text-sm text-[#b5bac1]">
            Penghapusan komunitas bersifat permanen. Seluruh channel,
            pesan, anggota, dan data terkait akan ikut dihapus.
            Pemilik komunitas dapat menggunakan tombol Delete Community
            pada sidebar.
          </p>
        </section>
      </div>
    </div>
  );
}