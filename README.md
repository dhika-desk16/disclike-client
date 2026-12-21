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

![Splash Page](src/assets/hero.png)  
*Splash page Disclike dengan logo "D" besar dan teks "Memeriksa sesi login..."*

**Tampilan Aplikasi (Dark Mode):**

- Sidebar navigasi kiri dengan icon dan judul "Disclike"
- Tema warna primer biru `#5865f2` dengan latar gelap `#1e1f22`
- Tombol dan input dengan radius sudut dan bayangan halus
- Anturasi halus menggunakan Tailwind CSS dan tw-animate-css
- Layout yang responsif yang menyesuaikan diri pada lebar layar berbeda

![Dashboard View](src/assets/hero.png)  
*Dashboard menampilkan daftar komunitas dengan saluran teks dan opsi saluran suara, beserta kartu anggota dan pengaturan.*
