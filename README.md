# Undangan Digital Feby & Jhon

Starter website undangan pernikahan responsif dengan tema plum/maroon, blush pink, dan olive green.

## Cara melihat
1. Ekstrak ZIP.
2. Buka folder `undangan_feby_jhon`.
3. Klik dua kali `index.html` atau buka folder melalui Visual Studio Code lalu gunakan Live Server.

## Bagian yang bisa diedit
Buka `script.js`, lalu ubah bagian `weddingData` di paling atas:
- Nama lengkap mempelai
- Nama orang tua
- Tanggal dan waktu
- Alamat lokasi
- Nomor WhatsApp untuk RSVP

Tanggal dan waktu sementara: 17 Februari 2027, pukul 19.00 WIT.
Lokasi sementara: Jalan Wolter Monginsidi, Lateri 1, Kota Ambon, Maluku.

## Foto
Saat ini foto pasangan masih berupa placeholder huruf inisial dan galeri masih berupa placeholder desain. Foto asli dapat ditambahkan kemudian. Gambar latar hero menggunakan foto dari Unsplash melalui internet.

## RSVP
Isi `whatsappNumber` dengan nomor WhatsApp tujuan, gunakan format internasional tanpa `+`, spasi, atau tanda hubung. Contoh format: `62812xxxxxxxx`.

## Personalisasi nama tamu
Link dapat dibagikan dengan parameter nama tamu:
`https://domain-undangan-kamu/?to=Nama%20Tamu`

## Publikasi
Folder ini dapat diunggah ke repository GitHub dan dipublikasikan melalui GitHub Pages.

## Musik & animasi (enhance.css + enhance.js)
- Musik latar otomatis menyala saat tamu menekan **Buka Undangan**; tombol musik ada di pojok kanan bawah.
- Ingin lagu sendiri? Simpan file di `music/lagu.mp3`. Jika tidak ada, dipakai musik romantis bawaan (dibuat oleh browser).
- Efek: kelopak bunga jatuh, burst kelopak saat undangan dibuka, nama berkilau emas, Ken Burns pada foto hero, reveal saat scroll, progress bar, bintang berkelip.
- Pastikan lagu yang dipakai bebas hak cipta atau Anda punya izin penggunaannya.

### Lagu
Simpan lagu pilihan (misalnya "Janji Suci") sebagai `music/lagu.mp3`; otomatis diputar saat undangan dibuka. Gunakan hanya file yang Anda punya izin pakainya.

### Data & musik
Data mempelai dan acara ada di `script.js` (weddingData) dan `index.html`. Musik: `music/lagu.mp3` (jika ada) → YouTube (ID di `YT_ID`, enhance.js) → musik piano bawaan.
