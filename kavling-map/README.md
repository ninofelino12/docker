# Aplikasi Map Tiga Layer untuk Kavling Perumahan

Aplikasi web interaktif untuk membuat dan mengelola kavling perumahan di Bogor dengan tiga layer.

## Fitur Utama

### Layer 1: Peta Lokasi Bogor
- Peta dasar OpenStreetMap yang menampilkan area Bogor
- Dapat di-zoom dan di-pan
- Koordinat center: -6.5944, 106.7892

### Layer 2: Poligon Batas Tanah
- Menggambar poligon batas tanah yang tersedia
- Menampilkan luas area dalam Hektar
- Dapat diedit dan dihapus
- Warna: Biru (#0066cc)

### Layer 3: Kavling
- Membuat kavling baru (polygon/rectangle)
- **Drag**: Memindahkan kavling ke posisi lain
- **Edit Curve**: Mengubah bentuk dengan drag titik-titik sudut
- **Rotate**: Memutar kavling dengan sudut tertentu
- Menampilkan luas kavling dalam m²
- Warna: Orange (#ff7800)

## Cara Menggunakan

### Membuka Aplikasi
1. Buka file `index.html` di browser
2. Atau gunakan live server (disarankan)

### Kontrol Layer
- Gunakan checkbox di panel kanan atas untuk show/hide setiap layer
- Layer 1: Peta Lokasi Bogor
- Layer 2: Batas Tanah
- Layer 3: Kavling

### Toolbar (Kiri Atas)
1. **Tambah Kavling**: Aktifkan mode menggambar kavling baru
2. **Edit Kavling**: Mode edit untuk drag dan reshape kavling
3. **Rotate Kavling**: Putar kavling yang dipilih berdasarkan sudut
4. **Hapus Kavling**: Hapus kavling yang sedang dipilih
5. **Hapus Semua**: Hapus semua kavling

### Interaksi dengan Kavling
- **Klik** pada kavling untuk memilih (akan highlight hijau)
- **Drag** kavling untuk memindahkan posisi
- **Edit** titik sudut untuk mengubah bentuk/curve
- **Rotate** untuk memutar kavling

## Informasi Panel
Panel di kiri bawah menampilkan:
- Detail kavling yang dipilih (luas, koordinat center, jumlah titik)
- Total jumlah kavling

## Teknologi
- **Leaflet.js**: Library peta interaktif
- **Leaflet.Draw**: Plugin untuk menggambar dan edit poligon
- **HTML5/CSS3**: Interface pengguna
- **JavaScript**: Logika aplikasi

## Struktur File
```
kavling-map/
├── index.html    # File HTML utama
├── app.js        # JavaScript aplikasi
└── README.md     # Dokumentasi
```

## Contoh Data Awal
Aplikasi sudah dilengkapi dengan:
- 1 area batas tanah contoh
- 3 kavling contoh yang dapat langsung diinteraksikan

## Browser Support
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Catatan
- Pastikan koneksi internet aktif untuk memuat library Leaflet dari CDN
- Untuk produksi, disarankan download library dan host secara lokal
