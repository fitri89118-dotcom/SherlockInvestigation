# Sherlock Investigation 3.0 — Cloud setup

This branch adds the cloud foundation without changing Chissyy or the current live website.

## Architecture
- GitHub Pages: static Sherlock website.
- Supabase Postgres: workspace and case/chat JSON data.
- Supabase Edge Function `sherlock`: access-code exchange, session validation, cloud load/save, and server-side Chissyy proxy.
- Chissyy stays on FadeHost. Its existing bot.py and Gemini/Groq configuration are not changed.

## Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Deploy the Edge Function directory `supabase/functions/sherlock` as function name `sherlock`.
4. Set Edge Function secrets:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SHERLOCK_CODE_PEPPER` (a long random secret; never publish it)
   - `CHISSYY_BRIDGE_URL` = `https://chissyy-5228.fadehost.app`
   - `CHISSYY_BRIDGE_TOKEN` = the existing FadeHost Bridge token (copy directly into Supabase secrets; never put it in website code)
5. Configure the frontend with the Supabase project URL and public anon key. The service-role key and all secrets must remain server-side.

## API
POST to `/functions/v1/sherlock`:
- `{ "action":"create", "access_code":"..." }` — create a private workspace.
- `{ "action":"open", "access_code":"..." }` — restore a workspace on another browser/device.
- `{ "action":"load" }` with `Authorization: Bearer <session>`.
- `{ "action":"save", "payload":{"cases":[],"chats":{}} }` with session.
- `{ "action":"analyze", "message":"...", "case_context":{} }` with session.

The access code must be at least 12 characters. Session tokens are random, stored hashed in the database, and expire after 90 days. The access code hash is salted with a server-side pepper. Do not reuse the Chissyy Bridge token as the Sherlock access code.

## Current limitation
This branch is a backend foundation only. The existing public GitHub Pages site remains on its current version until the frontend cloud-sync and access-code screens are integrated and tested. Image storage/upload is a later stage; current payload saves text-based case records and chat history.
