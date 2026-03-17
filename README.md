# Penilaian Mahasiswa - Asesmen Support Engineer

## Informasi Dokumen
- Versi Dokumen: 1.0
- Tanggal Revisi: 2026-03-16
- Penulis: Bagas Aulia Alfasyam, S.Kom

## Ringkasan Proyek
Proyek ini merupakan implementasi aplikasi penilaian mahasiswa dengan stack observabilitas untuk kebutuhan asesmen Support Engineer.

Sistem mencakup:
- Frontend React (ditayangkan via Nginx)
- Backend FastAPI
- Pemantauan metrik dengan Prometheus
- Visualisasi dasbor dengan Grafana
- Logging terpusat dengan Loki dan Promtail
- Rule peringatan (alerting) untuk skenario operasional dasar

## Arsitektur Layanan
- `frontend` : antarmuka pengguna pada port `5173`
- `backend` : API utama pada port `8000`
- `prometheus` : pengumpulan metrik pada port `9090`
- `grafana` : dasbor observabilitas pada port `3000`
- `loki` : penyimpanan log terpusat pada port `3100`
- `promtail` : pengirim log dari backend ke loki

## Prasyarat
- Docker Desktop aktif
- Docker Compose tersedia

## Cara Build dan Menjalankan (Satu Perintah)
Jalankan perintah berikut dari root project:

```bash
docker compose up --build -d
```

Perintah ini akan:
1. Membangun image frontend dan backend
2. Menjalankan seluruh service observabilitas
3. Menyajikan aplikasi end-to-end tanpa langkah manual `npm run dev`

## Endpoint Operasional
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000

## Validasi Cepat Setelah Deploy
1. Buka frontend dan lakukan satu kali submit.
2. Buka Grafana dan pastikan panel metrik serta log terisi.
3. Buka Prometheus `http://localhost:9090/rules` untuk memastikan rule alert aktif.

## Dasbor dan Peringatan
Dasbor utama Grafana memuat:
- Total API Requests (trafik pengguna terfilter)
- Laju request per menit
- Log aplikasi real-time
- Laju aliran log
- Active Alerts (Pending + Firing)

Rule peringatan yang diterapkan:
- `BackendServiceDown`
- `High5xxErrorRate`
- `FrontendVisitTrackingMissing`

## Perintah Pemeliharaan
Hentikan seluruh service:

```bash
docker compose down
```

Hentikan dan hapus volume (reset data observabilitas):

```bash
docker compose down -v
```

## Catatan Asesmen
- Konfigurasi dirancang agar reproducible pada environment bersih.
- Seluruh komponen utama dapat dijalankan dengan satu perintah Docker Compose.
- Dokumentasi operasional tambahan tersedia di `docs/support-engineer-incident-and-alerting-guide.md`.
