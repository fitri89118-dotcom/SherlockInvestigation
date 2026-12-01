# Sherlock Investigation 3.0

Aplikasi penyiasatan peribadi dalam Bahasa Melayu, mesra telefon Android.

## Ciri aplikasi
- Papan pemuka dan fail kes
- Nota, bukti teks, individu, garis masa dan kesimpulan
- Terminal AI Chissyy
- Eksport dan import sandaran JSON (gabung mengikut ID)
- Migrasi data setempat versi 2.2
- Mod setempat dan antaramuka sambungan Supabase

## Status penyimpanan
Mod setempat menyimpan data dalam storan pelayar pada peranti ini. Data setempat tidak disegerakkan antara peranti. Eksport sandaran secara berkala.

Mod awan memerlukan Edge Function Supabase bernama `sherlock` yang serasi dengan kontrak tindakan `create`, `open`, `load`, `save`, dan `analyze`. **Jangan anggap mod awan sudah aktif sehingga function dan pangkalan data disediakan serta diuji.** Frontend sahaja tidak menyediakan backend tersebut.

Had semasa: muat naik bukti ke Supabase Storage belum dilaksanakan. Elakkan menyimpan fail/gambar besar dalam rekod awan.

## Privasi dan keselamatan
- Jangan masukkan service-role key, token Bridge atau rahsia pelayan ke dalam frontend/GitHub.
- Gunakan hanya anon/publishable key dalam tetapan frontend.
- Access code dan token sesi perlu disahkan di backend; jangan buka endpoint awam sebelum perlindungan cubaan kod akses dan pengesahan sesi disediakan.
- Mesej AI dan konteks kes dihantar kepada Chissyy Bridge apabila analisis AI digunakan.

## GitHub Pages
Workflow tunggal `.github/workflows/pages.yml` menerbitkan laman apabila ada push ke branch `main`. Elakkan menambah workflow Pages kedua kerana ia boleh berlumba dalam deployment yang sama.


## Optional Discord integration
See [docs/DISCORD_INTEGRATION_MS.md](docs/DISCORD_INTEGRATION_MS.md) and [sherlock_cog.py](sherlock_cog.py). The Discord bridge is owner-restricted and does not modify Chissyy's existing AI providers.
