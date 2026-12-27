
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';

import { useCreateCommunity } from '@/features/community/useCreateCommunity';

const templates = [
    {
        label: 'Buat sendiri',
        hint: 'Mulai dari kosong',
        description: '',
        icon: 'M12 5v14M5 12h14',
    },
    {
        label: 'Gaming',
        hint: 'Mabar dan ngobrol game',
        description: 'Tempat mabar dan ngobrol soal game.',
        icon: 'M7 8h10a5 5 0 0 1 4 8c-1 2-3 2-5-1H8c-2 3-4 3-5 1a5 5 0 0 1 4-8ZM7 11v3M5.5 12.5h3M16 11h.01M18 13h.01',
    },
    {
        label: 'Kelompok belajar',
        hint: 'Diskusi dan tugas bareng',
        description: 'Ruang untuk belajar dan berdiskusi bersama.',
        icon: 'M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1ZM12 6v14',
    },
    {
        label: 'Teman-teman',
        hint: 'Tempat nongkrong santai',
        description: 'Tempat nongkrong bareng teman.',
        icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M18 14a7 7 0 0 1 4 7',
    },
];

const visibilities = [
    {
        value: 'private',
        label: 'Privat',
        hint: 'Hanya untuk orang yang Anda ajak.',
        icon: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
    },
    {
        value: 'public',
        label: 'Publik',
        hint: 'Muncul di Jelajahi dan bisa diikuti siapa saja.',
        icon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20',
    },
] as const;

const titles = [
    ['Buat komunitasmu', 'Pilih titik awal. Semua masih bisa diubah.'],
    ['Siapa yang akan bergabung?', 'Tentukan siapa yang bisa menemukan komunitas ini.'],
    ['Sesuaikan komunitasmu', 'Beri identitas supaya mudah dikenali.'],
];

const optionClass =
    'group flex w-full items-center gap-4 rounded-xl border border-[#222227] bg-[#111114] p-3.5 text-left transition hover:border-[#55555c] hover:bg-[#16161a] focus-visible:outline-2 focus-visible:outline-white';

const inputClass =
    'w-full rounded-xl border border-[#222227] bg-[#050506] px-3.5 py-3 text-base text-white outline-none transition placeholder:text-[#55555c] focus:border-[#8a8a93] sm:text-sm';

const MAX_ICON_SIZE = 5 * 1024 * 1024;

const ALLOWED_ICON_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
];

function Icon({ path }: { path: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={path} />
        </svg>
    );
}

function Option({
    icon,
    label,
    hint,
    onClick,
}: {
    icon: string;
    label: string;
    hint: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={optionClass}
        >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1c1c20] text-white transition group-hover:bg-white group-hover:text-black">
                <Icon path={icon} />
            </span>

            <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-white">
                    {label}
                </span>
                <span className="block text-xs text-[#949ba4]">
                    {hint}
                </span>
            </span>

            <span className="text-[#6d6f78] transition group-hover:translate-x-1 group-hover:text-white">
                <Icon path="m9 6 6 6-6 6" />
            </span>
        </button>
    );
}

export default function CreateCommunityModal({
    onClose,
}: {
    onClose: () => void;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const createMutation = useCreateCommunity();

    const [step, setStep] = useState(0);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [visibility, setVisibility] = useState<'public' | 'private'>('private');

    const [iconFile, setIconFile] = useState<File | null>(null);
    const [iconError, setIconError] = useState('');

    // Tampilkan dialog ketika komponen pertama kali dimuat.
    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }
    }, []);

    const iconPreview = useMemo(() => {
        if (!iconFile) {
            return '';
        }

        return URL.createObjectURL(iconFile);
    }, [iconFile]);

    useEffect(() => {
        return () => {
            if (iconPreview) {
                URL.revokeObjectURL(iconPreview);
            }
        };
    }, [iconPreview]);

    function handleIconChange(
        event: React.ChangeEvent<HTMLInputElement>,
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        setIconError('');

        // Validasi MIME type.
        if (!ALLOWED_ICON_TYPES.includes(file.type)) {
            setIconFile(null);
            setIconError('Format gambar harus PNG, JPG, WEBP, atau GIF.');

            event.target.value = '';
            return;
        }

        // Validasi ukuran file maksimal 5 MB.
        if (file.size > MAX_ICON_SIZE) {
            setIconFile(null);
            setIconError('Ukuran gambar maksimal 5 MB.');

            event.target.value = '';
            return;
        }

        setIconFile(file);
    }

    function handleRemoveIcon() {
        setIconFile(null);
        setIconError('');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!name.trim() || iconError || createMutation.isPending) {
            return;
        }

        createMutation.mutate(
            {
                name: name.trim(),
                description: description.trim() || undefined,
                visibility,
                iconFile,
            },
            {
                onSuccess: onClose,
            },
        );
    }

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            aria-labelledby="create-community-title"
            className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-[#222227] bg-[#0b0b0d] p-0 text-[#dbdee1] shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        >
            <div className="p-5 sm:p-7">
                <div className="flex items-center gap-4">
                    <div
                        className="flex flex-1 gap-1.5"
                        aria-label={`Langkah ${step + 1} dari 3`}
                    >
                        {titles.map(([title], index) => (
                            <span
                                key={title}
                                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${index <= step
                                        ? 'bg-white'
                                        : 'bg-[#222227]'
                                    }`}
                            />
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="flex size-9 items-center justify-center rounded-full text-[#949ba4] hover:bg-[#19191c] hover:text-white"
                    >
                        <Icon path="M6 6l12 12M18 6 6 18" />
                    </button>
                </div>

                <div className="my-6">
                    <h2
                        id="create-community-title"
                        className="text-2xl font-bold tracking-tight text-white"
                    >
                        {titles[step][0]}
                    </h2>

                    <p className="mt-1.5 text-sm text-[#949ba4]">
                        {titles[step][1]}
                    </p>
                </div>

                {step === 0 && (
                    <div className="space-y-2.5">
                        {templates.map((template) => (
                            <Option
                                key={template.label}
                                {...template}
                                onClick={() => {
                                    setDescription(template.description);
                                    setStep(1);
                                }}
                            />
                        ))}
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-2.5">
                        {visibilities.map((item) => (
                            <Option
                                key={item.value}
                                {...item}
                                onClick={() => {
                                    setVisibility(item.value);
                                    setStep(2);
                                }}
                            />
                        ))}
                    </div>
                )}

                {step === 2 && (
                    <form
                        id="create-community-form"
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >
                        {/* Community preview */}
                        <div className="overflow-hidden rounded-2xl border border-[#1c1c20] bg-[#111114]">
                            <div className="relative h-24 bg-[#222227]">
                                {iconPreview && (
                                    <img
                                        src={iconPreview}
                                        alt=""
                                        className="size-full object-cover"
                                    />
                                )}
                            </div>

                            <div className="flex items-start gap-4 px-4 pb-4">
                                <div className="-mt-8 flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-[#111114] bg-[#222227] text-2xl font-bold text-white">
                                    {iconPreview ? (
                                        <img
                                            src={iconPreview}
                                            alt="Preview icon komunitas"
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        name.trim().charAt(0).toUpperCase() || '?'
                                    )}
                                </div>

                                <div className="min-w-0 flex-1 pt-2">
                                    <span className="block truncate font-bold text-white">
                                        {name.trim() || 'Nama komunitas'}
                                    </span>

                                    <span className="block text-xs text-[#949ba4]">
                                        {visibility === 'public' ? 'Publik' : 'Privat'}
                                    </span>

                                    <span className="mt-1 line-clamp-2 break-words text-xs text-[#b5bac1]">
                                        {description.trim() || 'Belum ada deskripsi'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Community name */}
                        <label className="block space-y-2 text-sm">
                            <span className="flex justify-between">
                                Nama komunitas

                                <span className="text-xs text-[#6d6f78]">
                                    {name.length}/100
                                </span>
                            </span>

                            <input
                                autoFocus
                                required
                                maxLength={100}
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder="Contoh: Developer Indonesia"
                                className={inputClass}
                            />
                        </label>

                        {/* Description */}
                        <label className="block space-y-2 text-sm">
                            <span className="flex justify-between">
                                Deskripsi (opsional)

                                <span className="text-xs text-[#6d6f78]">
                                    {description.length}/500
                                </span>
                            </span>

                            <textarea
                                rows={3}
                                maxLength={500}
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder="Komunitas ini tentang apa?"
                                className={`${inputClass} resize-none`}
                            />
                        </label>

                        {/* Community image */}
                        <div className="space-y-2">
                            <label className="block space-y-2 text-sm">
                                <span>Gambar komunitas (opsional)</span>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    onChange={handleIconChange}
                                    className="block w-full text-sm text-[#949ba4] file:mr-3 file:rounded-lg file:border-0 file:bg-[#222227] file:px-3 file:py-2 file:text-white hover:file:bg-[#333338]"
                                />
                            </label>

                            <div className="flex items-center justify-between gap-3">
                                <span className="text-xs text-[#6d6f78]">
                                    PNG, JPG, WEBP, atau GIF. Maksimal 5 MB.
                                </span>

                                {iconFile && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveIcon}
                                        className="shrink-0 text-xs font-medium text-[#ff7a7d] transition hover:text-white"
                                    >
                                        Hapus gambar
                                    </button>
                                )}
                            </div>

                            {iconError && (
                                <p role="alert" className="text-xs text-[#ff7a7d]">
                                    {iconError}
                                </p>
                            )}
                        </div>

                        {/* API error */}
                        {createMutation.isError && (
                            <p role="alert" className="text-sm text-[#ff7a7d]">
                                Gagal membuat komunitas. Silakan coba lagi.
                            </p>
                        )}
                    </form>
                )}
            </div>

            {step > 0 && (
                <div className="flex items-center justify-between border-t border-[#1c1c20] px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        onClick={() => setStep(step - 1)}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-[#b5bac1] hover:text-white"
                    >
                        Kembali
                    </button>

                    {step === 2 && (
                        <button
                            type="submit"
                            form="create-community-form"
                            disabled={
                                createMutation.isPending ||
                                !name.trim() ||
                                Boolean(iconError)
                            }
                            className="rounded-xl bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {createMutation.isPending
                                ? 'Membuat...'
                                : 'Buat komunitas'}
                        </button>
                    )}
                </div>
            )}
        </dialog>
    );
}
