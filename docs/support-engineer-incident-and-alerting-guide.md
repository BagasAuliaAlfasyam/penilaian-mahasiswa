# Panduan Insiden dan Peringatan Support Engineer

## Kontrol Dokumen
- Sistem: Student Assessment Service
- Cakupan: Pelacakan kunjungan frontend, alur API submit, kesehatan backend, dan stack observabilitas
- Teknologi: FastAPI, Prometheus, Grafana, Loki, Promtail
- Lingkungan: Local Docker Compose
- Versi Dokumen: 1.0
- Tanggal Revisi: 2026-03-16

## 0. Baseline Deployment (Satu Perintah Build)

### 0.1 Tujuan
Menjalankan seluruh stack asesmen dengan satu perintah Docker, tanpa `npm run dev` atau runtime Python lokal.

### 0.2 Perintah
Jalankan dari root project:

```bash
docker compose up --build -d
```

### 0.3 Endpoint Layanan
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000 
- API docs: http://localhost:8000/docs
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000

### 0.4 Langkah Verifikasi
1. Buka frontend dan kirim satu payload penilaian.
2. Pastikan endpoint health backend merespons 200.
3. Pastikan panel dashboard di Grafana terisi data.
4. Pastikan rule peringatan terlihat di Prometheus.

## 1. Alur Penanganan Insiden
  
### 1.1 Tujuan
Alur ini mendefinisikan cara insiden dideteksi, ditriase, dimitigasi, dan ditutup pada layanan.

### 1.2 Level Severity
- Sev-1 Kritis: Layanan tidak tersedia atau operasi pengguna terblokir secara menyeluruh.
- Sev-2 Mayor: Fungsi inti terdegradasi dengan dampak parsial.
- Sev-3 Minor: Dampak terbatas, masih ada solusi sementara.

### 1.3 Sumber Deteksi
- Dashboard Grafana: traffic, request rate, dan log.
- Status peringatan Prometheus.
- Laporan manual pengguna.

### 1.4 Prosedur Triage
1. Konfirmasi dampak saat ini dan endpoint yang terdampak.
2. Periksa status layanan:
   - `GET /health`
   - Status target Prometheus untuk `fastapi_backend`
3. Tinjau log pada panel Grafana `Application Live Logs`.
4. Tetapkan severity berdasarkan dampak bisnis.

### 1.5 Prosedur Mitigasi
1. Jika backend down, restart service backend.
2. Jika rate 5xx tinggi, isolasi endpoint yang gagal dan kurangi sumber trafik pemicu.
3. Validasi pemulihan dengan memeriksa:
   - Tren `http_requests_total`
   - Error rate kembali ke baseline
   - Muncul request sukses terbaru pada `/submit` dan `/frontend-visit`

### 1.6 Penutupan dan Catatan Pasca-Insiden
1. Catat timeline (deteksi, mulai mitigasi, waktu recovery).
2. Catat root cause dan komponen terdampak.
3. Catat action item pencegahan, owner, dan due date.

## 2. Konfigurasi Peringatan

### 2.1 Daftar Rule Peringatan yang Dikonfigurasi
- `BackendServiceDown`
  - Kondisi: `up{job="fastapi_backend"} == 0` selama 30 detik
  - Severity: critical
- `High5xxErrorRate`
  - Kondisi: rate 5xx di atas ambang batas selama 2 menit
  - Severity: warning
- `FrontendVisitTrackingMissing`
  - Kondisi: tidak ada request sukses `/frontend-visit` selama 10 menit
  - Severity: warning

### 2.2 Lokasi File Peringatan
- Konfigurasi Prometheus: `prometheus/prometheus.yml`
- Rule peringatan: `prometheus/alert-rules.yml`
- Mount di Compose: `docker-compose.yml`

### 2.3 Cara Validasi Peringatan
1. Buka Prometheus: `http://localhost:9090/alerts`
2. Pastikan ketiga rule peringatan muncul.
3. Simulasikan skenario:
   - Backend down: stop container backend lalu verifikasi `BackendServiceDown`.
   - Uji 5xx: kirim request gagal lalu verifikasi `High5xxErrorRate`.
   - Tanpa trafik frontend: jangan buka frontend >10 menit lalu verifikasi `FrontendVisitTrackingMissing`.

### 2.4 Catatan Operasional
- Transisi state peringatan yang normal: `inactive` -> `pending` -> `firing`.
- Interval refresh dashboard disarankan tetap 5 detik saat validasi.
- Catatan insiden dibuat ringkas, jelas, dan bertimestamp.

## 3. Checklist Operasional Cepat
- [ ] Dashboard dapat diakses di `http://localhost:3000`
- [ ] Prometheus dapat diakses di `http://localhost:9090`
- [ ] Backend `/health` merespons 200
- [ ] Rule peringatan termuat dan terlihat di Prometheus
- [ ] Log terlihat di panel Grafana `Application Live Logs`
