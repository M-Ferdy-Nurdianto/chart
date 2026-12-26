# ChartVault — Clone Hero / YARG Chart Archive

Website statis ringan tanpa database untuk browsing, preview audio, dan download chart pack [Clone Hero](https://clonehero.net) / YARG siap main (tanpa file video).

## Fitur Utama
- **Hero Coverflow & Statistik:** Preview sampul album interaktif (klik, geser/swipe, atau panah keyboard) beserta statistik jumlah chart, artis unik, dan ukuran bersih.
- **Chart Pilihan:** Menampilkan hingga 4 chart unggulan (`1` card besar + `3` card kecil) yang diatur dari panel lokal.
- **Filter Lengkap & Sticky Bar:** Cari judul/artis/album/genre, filter berdasarkan **Artis** (termasuk kolaborasi), **Genre**, **Instrumen** (`Guitar`, `Bass`, `Drums`, `Vocals`), dan urutan (*sort*).
- **Tampilan Grid & List:** Toggle tampilan Grid / List yang tersimpan di `localStorage` (tampilan List di HP diringkas otomatis).
- **Download `.zip` Langsung di Browser:** Mengunduh 1 chart atau banyak chart sekaligus ke dalam arsip `.zip` siap ekstrak ke folder `Songs/`, atau unduh file satuan lewat tombol **Files**.
- **Preview Audio & Tema Gelap/Terang:** Pemutar audio `song.ogg` menempel di bawah layar serta mode Gelap / Terang flat Hijau + Ungu.

## Struktur File (Di GitHub / Vercel)
- `index.html`, `styles.css`, `app.js` — Frontend statis murni tanpa build step
- `charts-data.js` — Katalog chart hardcoded (metadata, instrumen, daftar file)
- `charts/<Nama Folder>/` — Folder per lagu berisi `album.jpg`, `notes.mid` / `notes.chart`, `song.ini`, `song.ogg`
- `vercel.json` — Konfigurasi static cache header untuk `/charts/*`

> File admin lokal (`start.bat`, `server.py`, `admin.html`, `charts.db`) serta video (`*.mp4`) dikecualikan lewat `.gitignore` dan `.vercelignore` agar tidak ikut ter-push ke GitHub atau ter-deploy ke Vercel.

## Cara Pakai Chart
1. Unduh chart yang diinginkan lewat tombol **Download**.
2. Ekstrak folder chart hasil unduhan ke direktori `Songs/` di [Clone Hero](https://clonehero.net) atau YARG.
3. Jalankan **Scan Songs** di pengaturan game.
4. Tutorial video: [Download & Instal Clone Hero (PC)](https://youtu.be/wtyr52pI21g) · [Clone Hero Versi Mobile](https://youtu.be/Nst3snZwYac).

## Deploy di Vercel
1. Push repository ini ke GitHub (`https://github.com/M-Ferdy-Nurdianto/chart`).
2. Buka [vercel.com/new](https://vercel.com/new) dan import repository GitHub tersebut.
3. Biarkan **Framework Preset** = `Other` dan **Output Directory** = `.` (default), lalu klik **Deploy**.

## Preview Lokal & Kelola Chart (Lokal)
Jalankan `start.bat` di folder project lokal untuk membuka panel admin (`http://127.0.0.1:8080/admin.html`) guna menambah chart via Drag & Drop folder atau mengatur urutan **Chart Pilihan** (`1`–`4`) yang otomatis memperbarui `charts.db` dan `charts-data.js`, lalu cukup `git add . && git commit -m "Update charts" && git push`.
