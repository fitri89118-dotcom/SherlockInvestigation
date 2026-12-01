# Aktifkan backend Sherlock 3.0

Fail backend telah disediakan dalam repository:
- `supabase/functions/sherlock/index.ts`
- `supabase/migrations/202612010001_sherlock_rate_limit.sql`
- `supabase/config.toml` menetapkan `verify_jwt = false` kerana function menggunakan token sesi Sherlock sendiri.

## Urutan wajib di Supabase
1. Buka SQL Editor projek Sherlock Investigation.
2. Jalankan keseluruhan SQL dalam `supabase/migrations/202612010001_sherlock_rate_limit.sql`.
3. Buka Edge Functions → `sherlock` dan gantikan kod dengan kandungan `supabase/functions/sherlock/index.ts`, kemudian Deploy.
4. Dalam tetapan function/Gateway, matikan Verify JWT untuk `sherlock`. Ini perlu kerana login menggunakan token sesi tersuai, bukan Supabase Auth JWT.
5. Pastikan secrets sedia ada kekal: `SHERLOCK_CODE_PEPPER`, `CHISSYY_BRIDGE_TOKEN`, dan `SUPABASE_URL` (serta service-role secret yang digunakan projek). Jangan dedahkan nilainya atau letakkannya dalam frontend.

Had perlindungan: cubaan create/open dihadkan kepada 5 setiap 15 minit bagi setiap IP dan tindakan. Jadual rate-limit hanya boleh diakses oleh service role.

## Belum disediakan
Supabase Storage untuk fail gambar/bukti belum disediakan. Simpan bukti teks dahulu; jangan anggap muat naik gambar cloud tersedia.
