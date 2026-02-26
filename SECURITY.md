# Security — API keys and secrets

- **Never** commit `.env` or put real API keys / Sheet IDs in this repo or in Git history.
- **Local development:** Copy `.env.example` to `.env`, fill in values, and keep `.env` only on your machine (it is in `.gitignore`).
- **Production (e.g. Vercel):** Add `VITE_GOOGLE_SHEET_ID` and `VITE_GOOGLE_SHEETS_API_KEY` only in the host’s **Environment Variables** (e.g. Vercel → Project → Settings → Environment Variables). Do not put them in the repo.
- **Google Cloud:** Restrict API keys to HTTP referrers (e.g. `https://*.vercel.app/*`, your domain) and to **Google Sheets API** only.
