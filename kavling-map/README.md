# Aplikasi Kavling Perumahan - Bogor

Aplikasi web berbasis peta untuk membuat dan mengelola kavling perumahan di Bogor dengan 3 layer.

## Fitur Utama

### Layer 1: Peta Lokasi Bogor
- Peta dasar OpenStreetMap yang menampilkan wilayah Bogor
- Dapat di-zoom dan di-pan untuk navigasi

### Layer 2: Batas Tanah
- Poligon batas tanah yang dapat dibuat, diedit, dan dihapus
- **Batas tanah bisa diubah ukurannya** dengan mode edit
- Menampilkan luas area dalam Hektar
- Warna biru untuk identifikasi

### Layer 3: Kavling
- Poligon kavling yang dapat dibuat dalam berbagai bentuk
- **Drag/Move**: Kavling dapat dipindahkan dengan drag
- **Rotate**: Kavling dapat diputar dengan sudut tertentu
- **Edit Curve**: Bentuk kavling dapat diubah dengan mengedit titik-titiknya
- **Constraint**: Kavling **tidak dapat dipindahkan keluar dari batas tanah**
- Menampilkan luas kavling dalam m²
- Warna oranye untuk identifikasi

## Cara Menggunakan

### Menambah Batas Tanah
1. Klik tombol "Tambah Batas Tanah" (biru)
2. Klik pada peta untuk membuat poligon batas tanah
3. Klik titik pertama lagi untuk menutup poligon

### Mengedit Batas Tanah
1. Pilih batas tanah dengan mengkliknya
2. Klik tombol "Edit Batas Tanah"
3. Drag titik-titik untuk mengubah ukuran/bentuk
4. Klik Save setelah selesai

### Menambah Kavling
1. Pastikan sudah ada batas tanah
2. Klik tombol "Tambah Kavling"
3. Gambar poligon kavling **di dalam area batas tanah**
4. Kavling akan otomatis ditolak jika berada di luar batas

### Memindahkan Kavling
1. Pilih kavling dengan mengkliknya
2. Drag kavling ke posisi baru
3. Kavling akan kembali ke posisi semula jika mencoba keluar dari batas tanah

### Merotate Kavling
1. Pilih kavling dengan mengkliknya
2. Klik tombol "Rotate Kavling"
3. Masukkan sudut rotasi dalam derajat
4. Kavling akan berputar sesuai sudut yang dimasukkan

### Mengedit Bentuk Kavling
1. Pilih kavling
2. Klik tombol "Edit Kavling"
3. Drag titik-titik untuk mengubah bentuk
4. Klik Save setelah selesai

## Teknologi

- **Leaflet.js**: Library peta interaktif
- **Leaflet.Draw**: Plugin untuk menggambar dan mengedit poligon
- **HTML5/CSS3**: Tampilan antarmuka
- **JavaScript**: Logika aplikasi

## Struktur File

```
kavling-map/
├── index.html    # Halaman utama
├── app.js        # Logika aplikasi
└── README.md     # Dokumentasi
```

## Cara Menjalankan

1. Buka file `index.html` di browser modern (Chrome, Firefox, Edge)
2. Atau gunakan live server extension di VS Code
3. Atau host di web server lokal

## Kontrol Layer

Gunakan checkbox di pojok kanan atas untuk menampilkan/menyembunyikan layer:
- Layer 1: Peta Lokasi Bogor
- Layer 2: Batas Tanah
- Layer 3: Kavling

## Toolbar

### Kavling (Hijau)
- Tambah Kavling
- Edit Kavling
- Rotate Kavling (Biru)
- Hapus Kavling (Merah)
- Hapus Semua Kavling

### Batas Tanah (Biru)
- Tambah Batas Tanah
- Edit Batas Tanah
- Hapus Batas Tanah (Merah)

## Catatan Penting

- Kavling harus selalu berada dalam batas tanah
- Jika kavling mencoba dipindahkan keluar batas, akan dikembalikan ke posisi semula
- Edit batas tanah akan mempengaruhi area valid untuk kavling
- Luas kavling dihitung secara geodesik untuk akurasi

## Lisensi

Free to use untuk keperluan pengembangan dan komersial.
