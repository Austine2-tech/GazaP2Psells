# GazaP2Psells
Non-custodial P2P crypto-to-KES exchange web platform with live CoinGecko rate calculations, M-Pesa &amp; I&amp;M Bank payout flows, and a Supabase-authenticated Admin Desk.


## Admin dashboard

Lives in `admin/` and is self-contained.

- With the main site: open `/admin/`.
- At its own address: create a second Vercel project from this repo with **Root Directory** set to `admin`.

Access is controlled only by Supabase. Before relying on it, confirm row level security allows just your admin user to read and change orders, settings, routes and proof images.
