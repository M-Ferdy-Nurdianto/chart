# ChartVault — Clone Hero / YARG Chart Archive

Website statis ringan tanpa database untuk preview audio dan download chart pack (tanpa file video), dilengkapi panel admin lokal berbasis SQLite yang otomatis menghasilkan `charts-data.js` siap push ke GitHub & deploy di Vercel.

## Struktur File
- `index.html`, `styles.css`, `app.js` — Website publik statis (Dark/Light mode, filter Artis, Genre, Instrumen, pencarian, preview audio, download `.zip` & file satuan)
- `charts-data.js` — Metadata hardcoded seluruh chart (otomatis diperbarui oleh `server.py`)
- `charts/<Nama Folder>/` — Folder per lagu (`album.jpg`, `notes.mid` / `notes.chart`, `song.ini`, `song.ogg`)
- `start.bat`, `server.py`, `admin.html`, `charts.db` — Panel admin lokal (tidak ikut ter-deploy ke Vercel lewat `.vercelignore`)

## Cara Tambah Chart Baru (Tanpa Edit Manual)
1. Klik dua kali **`start.bat`** di Windows.
2. Browser otomatis membuka **`http://127.0.0.1:8080/admin.html`**.
3. **Drag & Drop folder chart** (bisa 1 atau banyak folder sekaligus) ke area upload:
   - File video (`.mp4`, dll) dan cache otomatis diabaikan.
   - `song.ini`, cover `album.jpg`, `song.ogg`, dan daftar file langsung terbaca & bisa dicek sebelum simpan.
4. Klik **Simpan ke SQLite & Hardcode** — file bersih disalin ke `charts/`, tersimpan di `charts.db`, dan `charts-data.js` langsung diperbarui.
5. Tinggal `git add .`, `git commit`, dan `git push` ke GitHub (Vercel otomatis re-deploy).

## Deploy di Vercel
1. Push repository ini ke GitHub.
2. Buka [vercel.com/new](https://vercel.com/new), import repo GitHub tersebut.
3. Biarkan **Framework Preset** = `Other` (Static), **Output Directory** = `.`, lalu **Deploy**.
