<div align="center">
 
# 💬 Disclike
 
**Platform sosial real-time untuk komunitas, pesan langsung, pertemanan, dan voice chat.**
 
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![LiveKit](https://img.shields.io/badge/LiveKit-002CF2?style=for-the-badge)
 
[Fitur](#-fitur-utama) •
[Tampilan](#-tampilan-aplikasi) •
[Tech Stack](#-tech-stack) •
[Memulai](#-memulai) •
[Scripts](#-scripts)
 
<br />
 
<img src="https://github.com/user-attachments/assets/fd31f374-32ac-446c-8cd0-ee81369a0f3e" alt="Dashboard Disclike" width="100%" />
 
<sub>Dashboard: daftar komunitas, saluran teks dan suara, kartu anggota, serta pengaturan.</sub>
 
</div>
 
---
 
## 📖 Tentang Proyek
 
**Disclike** adalah aplikasi web dengan pengalaman mirip Discord: komunitas, saluran teks dan suara, pesan langsung, serta fitur teman. Antarmukanya responsif untuk desktop maupun mobile.
 
## ✨ Fitur Utama
 
| Fitur | Deskripsi |
| :--- | :--- |
| 🔐 **Authentication** | Login/register via email & password, atau OAuth (Google, GitHub) |
| 👤 **User Profile** | Edit dan kelola informasi profil |
| 🏘️ **Community** | Buat atau gabung komunitas dengan saluran teks dan suara |
| 💌 **Direct Message** | Chat satu-satu dengan pengguna lain |
| 🤝 **Friends** | Tambah dan kelola daftar teman |
| 🔔 **Notifications** | Notifikasi real-time |
| 🎙️ **Voice Chat** | Saluran suara terintegrasi dengan LiveKit |
| ⚡ **Real-time Events** | Pembaruan live lewat Socket.io |
 
## 📸 Tampilan Aplikasi
 
### Komunitas
 
<table>
  <tr>
    <th width="50%">Text Channel</th>
    <th width="50%">Voice Channel</th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/079c2b64-67e9-42f2-b65d-212695f51bda" alt="Text Channel" /></td>
    <td><img src="https://github.com/user-attachments/assets/f6d609dc-222f-49eb-bedf-0ee82b5707c8" alt="Voice Channel" /></td>
  </tr>
  <tr>
    <th>Discover</th>
    <th>Community Members</th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/241e085f-fe67-45f1-9543-9385bc33df1a" alt="Jelajahi Komunitas" /></td>
    <td><img src="https://github.com/user-attachments/assets/aeca6a25-3e12-4b80-a2e4-b5936873efd4" alt="Community Members" /></td>
  </tr>
  <tr>
    <th colspan="2">Invitation</th>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="https://github.com/user-attachments/assets/ded46860-a7cd-4c2f-8a74-29b6d0561c21" alt="Undangan Komunitas" width="50%" /></td>
  </tr>
</table>
 
### Sosial & Akun
 
<table>
  <tr>
    <th width="50%">Direct Messages</th>
    <th width="50%">Friends</th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/210aa873-3d30-4643-91a3-20f925d54cae" alt="Direct Messages" /></td>
    <td><img src="https://github.com/user-attachments/assets/9533f613-1547-45c4-a29d-467252011ad2" alt="Friends" /></td>
  </tr>
  <tr>
    <th>Profile</th>
    <th>Notifications</th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/0e8c2177-bc6b-4b21-b5b8-8be3d3d47f1c" alt="Profile" /></td>
    <td><img src="https://github.com/user-attachments/assets/943f87cb-6424-400e-9618-f24a4391b740" alt="Notifications" /></td>
  </tr>
</table>
 
## 🧱 Tech Stack
 
| Kategori | Teknologi |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite |
| **Styling** | Tailwind CSS |
| **Data Fetching** | TanStack Query |
| **State Management** | Zustand |
| **Real-time** | Socket.io |
| **Voice** | LiveKit |
 
```mermaid
flowchart LR
    A[Disclike Web] -->|REST API| B[disclike-platform]
    A <-->|Socket.io| B
    A <-->|Voice| C[LiveKit]
```
 
## 🚀 Memulai
 
### Prasyarat
 
- Node.js dengan **npm** atau **pnpm**
- Backend `disclike-platform` berjalan di port `3000` (API dan Socket.io)
 
### 1. Install dependencies
 
```bash
npm install
# atau
pnpm install
```
 
### 2. Atur environment variables
 
Buat atau sesuaikan file `.env.local`:
 
```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```
 
### 3. Jalankan development server
 
```bash
npm run dev
```
 
Buka **http://localhost:5173** di browser.
 
## 📜 Scripts
 
| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan development server |
| `npm run build` | Build production ke folder `dist/` |
| `npm run preview` | Preview hasil build |
 
---
 
<div align="center">
 
[⬆ Kembali ke atas](#-disclike)
 
</div>
 
