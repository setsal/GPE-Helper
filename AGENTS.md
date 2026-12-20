# AGENTS.md

Project guidance for developers and AI coding agents working in **GPE-Helper**.

## Repository Overview

- `web/` — **Primary frontend** (Vite 8, React 19, TypeScript, Tailwind CSS v4, React Router v7). Deployed as a pure static SPA to **Cloudflare Workers Static Assets** (`web/wrangler.jsonc`).
- `frontend/` — **Legacy frontend (Deprecated — keep intact for now)**. Do not modify or delete `frontend/src/` unless explicitly requested. Note that `web/vite.config.ts` currently sets `publicDir` to `../frontend/public` so `web/` shares `exams.json`, `problems.json`, and `question_snapshots/` without duplicating files.
- `pybin/` — Python utilities for scraping and parsing GPE data. `pybin/parseSnapshots.py` uses Python stdlib only and converts `frontend/public/question_snapshots/contents/*.json` into structured `frontend/public/question_snapshots/parsed/*.json`.
- `design-system/gpe-helper/MASTER.md` — Visual tokens, typography (`Fira Sans` / `Fira Code`), and UX guidelines.

## Common Commands

All frontend commands run inside `web/` (on Windows PowerShell, use `npm.cmd` if `npm.ps1` execution is restricted):

```bash
cd web
npm install
npm run dev      # Start Vite dev server
npm run lint     # Run oxlint (must pass with 0 warnings, 0 errors)
npm run build    # Run tsc -b && vite build (outputs to web/dist/)
```

Snapshot parser (from repo root, stdlib only):

```bash
python pybin/parseSnapshots.py
```

## Architecture & Key Conventions

1. **Pure Client-Side & Backward Compatibility**
   - Keep the app 100% static/client-side (no backend database).
   - Preserve the `localStorage` key `gpe-favorite` (JSON array of string `pid`s) in `web/src/hooks/useGpeData.ts` so legacy users keep their saved favorites.
   - Keep legacy routes working: `/`, `/problems`, `/problems/:id`, `/exams`, `/about`, `/contribute`.
2. **Security**
   - Always sanitize crawled/snapshot HTML via `sanitizeHtml()` (`DOMPurify`) in `web/src/lib/sanitize.ts` before rendering with `dangerouslySetInnerHTML`.
   - Always include `rel="noopener noreferrer"` on external `target="_blank"` links.
   - Never commit secrets, session cookies, or personal tokens.
3. **i18n (`zh-TW` / `en`)**
   - Add all user-facing strings to both `web/src/i18n/locales/zh-TW.ts` (`TranslationSchema`) and `web/src/i18n/locales/en.ts`.
   - `en.ts` implements `TranslationSchema` so `tsc -b` catches missing translation keys at compile time.
4. **Cloudflare Workers Deployment**
   - `web/wrangler.jsonc` configures `assets.directory = "./dist"` and `not_found_handling = "single-page-application"`.
   - `web/vite.config.ts` removes `dist/_redirects` during `closeBundle` because the legacy Netlify `_redirects` file in `../frontend/public` causes Cloudflare deployment error `100324`.
   - GA4 tracking (`web/src/lib/analytics.ts`) reads `VITE_GA_MEASUREMENT_ID` at build time.
