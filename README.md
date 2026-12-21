# Disclike

A real-time social platform built with React + TypeScript + Vite, featuring communities, direct messaging, friendships, and voice chat.

## Deskripsi Singkat Proyek

**Disclike** adalah aplikasi web yang menawarkan pengalaman mirip Discord dengan fitur komunitas, saluran teks & suara, pesan langsung, serta fitur teman. Frontend dibangun menggunakan React 19 dengan TypeScript, Vite, Tailwind CSS, dan integrasi LiveKit untuk voice chat serta Socket.io untuk event real-time.

Aplikasi ini mencakup autentikasi pengguna, pengelolaan profil, sistem komunitas, direkt messaging, notifikasi, dan antarmuka yang responsif untuk desktop serta mobile.

## Fitur-Fitur Utama

- **Authentication**: Login/register dengan email/password dan OAuth (Google, GitHub)
- **User Profile**: Edit dan kelola informasi profil pengguna
- **Community System**: Buat/bergabung komunitas dengan saluran teks dan suara
- **Direct Messaging**: Chat satu-satu dengan pengguna lain
- **Friends System**: Tambah dan kelola daftar teman
- **Notifications**: Sistem notifikasi real-time
- **Voice Chat**: Saluran voice terintegrasi menggunakan LiveKit
- **Real-time Events**: Integrasi Socket.io untuk pembaruan live
- **State Management**: Tanstack Query untuk data fetching, Zustand untuk state lokal
- **Responsive Design**: Antarmuka yang berjalan pada desktop dan mobile

## Cara Menjalankan Website (Setup)

### 1. Install Dependencies

```bash
npm install
# atau
pnpm install
```

### 2. Setup Environment Variables

Salin file `.env.local` dan sesuaikan variabel API base URL:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Pastikan server backend (`disclike-platform`) sedang berjalan di port 3000 untuk API dan Socket.io events.

### 3. Development Mode

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173` (default Vite development server).

### 4. Build for Production

```bash
npm run build
```

Output build akan disimpan ke direktori `dist/`.

### 5. Preview Build

```bash
npm run preview
```

## Screenshot Tampilan Website
*Dashboard*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/fd31f374-32ac-446c-8cd0-ee81369a0f3e" />
*Dashboard menampilkan daftar komunitas dengan saluran teks dan opsi saluran suara, beserta kartu anggota dan pengaturan.*
*Profile*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/0e8c2177-bc6b-4b21-b5b8-8be3d3d47f1c" />
*Notifications*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/943f87cb-6424-400e-9618-f24a4391b740" />
*Friends*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/9533f613-1547-45c4-a29d-467252011ad2" />
*Voice Channel - Community*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/f6d609dc-222f-49eb-bedf-0ee82b5707c8" />
*Invitation Community*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/ded46860-a7cd-4c2f-8a74-29b6d0561c21" />
*Community Members*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/aeca6a25-3e12-4b80-a2e4-b5936873efd4" />
*Discover - Jelajahi Komunitas*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/241e085f-fe67-45f1-9543-9385bc33df1a" />
*Direct Messages*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/210aa873-3d30-4643-91a3-20f925d54cae" />
*Text Channel - Community*
<img width="1918" height="956" alt="image" src="https://github.com/user-attachments/assets/079c2b64-67e9-42f2-b65d-212695f51bda" />



