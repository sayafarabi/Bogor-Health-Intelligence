# Bogor Health Intelligence (BHI)

Frontend awal WebGIS untuk proyek **Implementasi Geospatial Intelligence untuk Analisis Distribusi dan Aksesibilitas Fasilitas Kesehatan di Kota Bogor**.

## Teknologi
- HTML, CSS, JavaScript
- Leaflet.js + OpenStreetMap
- Chart.js (sudah disiapkan melalui CDN untuk pengembangan visualisasi berikutnya)
- GeoJSON sebagai format data spasial frontend

## Menjalankan di komputer
1. Ekstrak folder project.
2. Buka folder `Bogor-Health-Intelligence` di VS Code.
3. Jalankan `index.html` menggunakan ekstensi **Live Server**.
4. Buka alamat lokal yang diberikan Live Server.

Disarankan memakai Live Server karena browser membatasi `fetch()` file lokal jika halaman dibuka langsung dengan `file://`.

## Struktur folder
```text
Bogor-Health-Intelligence/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── data/
│   ├── kecamatan.geojson
│   ├── faskes.geojson
│   ├── buffer_faskes.geojson
│   └── geoint_prioritas.geojson
└── README.md
```

## Memasukkan hasil QGIS
File GeoJSON di `data/` saat ini masih FeatureCollection kosong. Ganti dengan hasil ekspor QGIS yang sesuai:
- `kecamatan.geojson`: batas enam kecamatan.
- `faskes.geojson`: titik fasilitas kesehatan.
- `buffer_faskes.geojson`: hasil buffer fasilitas.
- `geoint_prioritas.geojson`: hasil klasifikasi prioritas.

Ekspor layer dari QGIS dengan CRS **EPSG:4326 (WGS 84)** agar koordinat sesuai dengan Leaflet. Nama properti GeoJSON perlu dicek; popup menampilkan properti yang tersedia. Filter fasilitas membaca salah satu properti `jenis`, `JENIS`, `kategori`, atau `KATEGORI`.

## Catatan
- Angka ringkasan masih berupa placeholder, bukan hasil analisis.
- Peta dashboard hanya menampilkan basemap dan penanda area pusat indikatif, bukan batas resmi Kota Bogor.
- Jangan menggunakan tampilan placeholder sebagai temuan penelitian.
- Layer aksesibilitas dan kepadatan belum dihubungkan; perlu disesuaikan dengan nama layer dan atribut aktual dari file hasil QGIS.
