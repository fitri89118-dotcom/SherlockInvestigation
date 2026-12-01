# Sambungan Discord — Sherlock Command Center

Modul pilihan ini menyambungkan Chissyy (FadeHost) kepada Cloud Sherlock. Ia tidak mengubah `bot.py`, konfigurasi Gemini/Groq, atau Grace (BotKeep).

## Fungsi Discord
- `!sherlock status` — jumlah kes dan kes aktif.
- `!sherlock kes` — senarai fail kes serta ID ringkas.
- `!sherlock analisis <ID> <soalan>` — analisis kes menggunakan AI Chissyy yang sedia ada.
- `!sherlock laporan <ID>` — laporan ringkas berdasarkan data kes.\n\nSemua hasil dihantar melalui DM (mesej peribadi) kepada pemilik supaya tajuk kes dan analisis tidak terdedah dalam saluran umum.

Akses API disekat kepada satu Discord User ID yang ditetapkan pada Supabase. Bot tidak menerima atau menyimpan access code cloud. Semua data kes kekal di Supabase.

## 1. Tetapan rahsia Supabase
Dalam Supabase Dashboard > Edge Functions > Secrets, tambah tiga secrets:

- `SHERLOCK_DISCORD_TOKEN` — cipta token rawak panjang (sekurang-kurangnya 32 aksara). Jangan guna token bot Discord.
- `SHERLOCK_DISCORD_ACCESS_CODE` — kod akses Cloud Sherlock yang sama seperti ruang cloud sedia ada.
- `SHERLOCK_DISCORD_OWNER_ID` — Discord User ID akaun pemilik yang dibenarkan sahaja.

Jangan letak nilai rahsia dalam GitHub, mesej Discord atau kod sumber. Jangan ubah secrets sedia ada.

## 2. Pasang modul pada FadeHost
Salin `sherlock_cog.py` ke direktori utama projek Chissyy. Modul ini memerlukan `discord.py 2.x` dan `aiohttp` (kedua-duanya telah digunakan dalam persekitaran Chissyy sebelum ini).

Tambah tiga environment variables di FadeHost:
- `SHERLOCK_SUPABASE_URL` = `https://qwgqftvmbpfovqmkbafd.supabase.co`
- `SHERLOCK_SUPABASE_ANON_KEY` = Supabase anon/publishable key (bukan service-role key).
- `SHERLOCK_DISCORD_TOKEN` = nilai yang sama dengan secret Supabase `SHERLOCK_DISCORD_TOKEN`.

Kemudian muatkan extension dalam startup bot sedia ada:
```python
await bot.load_extension("sherlock_cog")
```
Letakkan baris itu dalam loader extension/startup sedia ada; jangan gantikan keseluruhan `bot.py` atau `setup_hook`. Jika bot menggunakan prefix selain `!`, arahan boleh disesuaikan.

## 3. Ujian
1. Pastikan Edge Function `sherlock` versi baharu sudah aktif.
2. Jalankan `!sherlock status` dalam Discord menggunakan akaun pemilik.
3. Jalankan `!sherlock kes`, kemudian salin ID kes.
4. Cuba `!sherlock analisis ID_KES Apakah percanggahan utama dalam kes ini?`.

Jika fungsi mengembalikan 503, tiga secrets Supabase belum lengkap. Jika 403, Discord User ID tidak sepadan. Jika 401, token pada FadeHost dan Supabase tidak sama.

## Keselamatan
- Jangan benarkan pengguna lain menjalankan arahan ini: backend menyemak Discord User ID pemilik pada setiap panggilan.
- Token integrasi hanya disimpan sebagai secret di Supabase dan environment variable FadeHost.
- Modul ini hanya membaca kes dan meminta analisis; ia tidak memadam atau mengubah data Sherlock.
- Jangan kongsi access code Cloud Sherlock kepada bot atau Discord.
