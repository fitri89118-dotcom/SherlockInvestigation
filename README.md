# Sherlock Investigation

Tempat untuk belajar dan mengasah bakat detektif.

## Versi web

Aplikasi web berada dalam `index.html`. Fungsi tersedia: papan pemuka, fail kes, nota, daftar bukti, individu, garis masa, kesimpulan, terminal AI Chissyy, serta eksport/import sandaran JSON.

## Data dan privasi

Data kes disimpan dalam `localStorage` pelayar pada peranti ini. Eksport sandaran secara berkala. Data tidak disegerakkan antara peranti. Apabila menggunakan AI, teks konteks berkaitan dihantar ke Chissyy Bridge. Token Bridge disimpan dalam `sessionStorage` tab dan tidak dimasukkan ke GitHub.

Jangan kongsi token Bridge atau gunakan laman pada domain tidak dipercayai. Untuk keselamatan lebih baik, gunakan proksi pelayan dan sesi pengguna sebelum membuka akses kepada orang ramai.

## Terbitkan dengan GitHub Pages

1. Jadikan repository public jika mahu menggunakan GitHub Pages percuma.
2. Buka Settings → Pages.
3. Pada Build and deployment, pilih GitHub Actions.
4. Workflow `.github/workflows/pages.yml` menerbitkan laman selepas push ke `main`.
5. Selepas deployment berjaya, masukkan origin HTTPS laman (contohnya `https://NAMA.github.io`) ke `SHERLOCK_ALLOWED_ORIGINS` di FadeHost. Jangan tambah laluan atau slash di hujung.

## Integrasi Chissyy

- Health: `/sherlock/health`
- Analisis: `/api/sherlock/analyze`
- Body: `{ "message": "...", "case_context": ... }`
- Auth: header `X-Sherlock-Token`

Bridge Chissyy perlu membenarkan origin HTTPS laman dalam `SHERLOCK_ALLOWED_ORIGINS`.
