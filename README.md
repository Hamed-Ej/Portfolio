# ejbari.me — portfolio & blog

Personal site for **Hamed Ejbari**: a marketing-style portfolio (hero, about, projects) plus a small
blog with an admin authoring UI. The frontend is Next.js; the content API is a Flask + SQLite
service in the same repo.

- **Live:** <https://ejbari.me> (and <https://www.ejbari.me>)
- **Repo:** <https://github.com/Hamed-Ej/Portfolio>
- **Infra runbook:** [`deploy/freestyle/README.md`](deploy/freestyle/README.md) — DNS, certificates, VM layout, rollback

## Contents

1. [Stack](#stack)
2. [Project layout](#project-layout)
3. [Requirements](#requirements)
4. [Local development](#local-development)
5. [Environment variables](#environment-variables)
6. [Writing posts](#writing-posts)
7. [Commands](#commands)
8. [Build & run a production build](#build--run-a-production-build)
9. [Deploy](#deploy)
10. [CI](#ci)
11. [Troubleshooting](#troubleshooting)

## Stack

| Part | Technology | Runs on |
| --- | --- | --- |
| Frontend | Next.js 16.3 (App Router, Turbopack), React 19, Tailwind CSS v4, framer-motion, next-themes | port `3000` |
| Backend | Flask 3.1, SQLAlchemy 2 + SQLite, PyJWT, argon2, Flask-Limiter, markdown + bleach | port `5000` |
| Blog rendering | Markdown stored in SQLite (`content_md`), rendered with react-markdown + remark-gfm + rehype-highlight; English/Farsi with RTL detection | frontend |
| Hosting | One Freestyle VM (Ubuntu 24.04), two systemd services, TLS at the Freestyle edge | — |
| CI | GitHub Actions: lint, typecheck, build, API smoke test | — |

The browser only ever talks to the Next.js server. Next proxies `/api/*` and `/uploads/*` to
Flask via rewrites in [`next.config.ts`](next.config.ts), so there is no CORS dance in production
and no nginx in front of the app.

```
browser ──HTTPS──> Freestyle edge ──HTTP──> Next.js :3000
                                              ├── /api/*      ──> Flask :5000
                                              └── /uploads/*  ──> Flask :5000
```

## Project layout

```
src/
  app/            routes: /, /about, /projects, /blog, /blog/[slug], /admin/*
  components/     UI (hero, nav, admin post form, …)
  lib/            API clients (blog.ts, projects.ts), helpers
middleware.ts     guards /admin/* when the session cookie is missing
public/           icons, manifest, static assets
backend/
  main.py         Flask entrypoint (dev server + gunicorn target)
  app/            create_app, config, models, auth, routes/{data,blog,admin}.py
  instance/       blog.db (SQLite) and uploads/ — local state, not code
deploy/freestyle/ deploy script, systemd units, remote shell wrapper, runbook
.github/workflows/ci.yml
```

## Requirements

| Tool | Version | Why |
| --- | --- | --- |
| Node.js | 20+ (built on 22 on the server, 26 locally) | Next.js 16 |
| Python | 3.11+ (3.12 on the server, 3.14 locally) | Flask backend |
| git | any | deploys build from `origin/main` |
| Freestyle CLI | latest | only needed to deploy: `npm install -g freestyle@latest && freestyle login` |

`gunicorn` is in `backend/requirements.txt` but only runs on Linux; locally the Flask dev server is used.

## Local development

Two processes: the API on `:5000` and Next on `:3000`.

### 1. First-time setup

```powershell
git clone https://github.com/Hamed-Ej/Portfolio.git
cd Portfolio

# frontend dependencies
npm ci

# backend dependencies in a local venv
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt

# local secrets
Copy-Item .env.example .env
# then edit .env and set ADMIN_PASSWORD (and SECRET_KEY / JWT_SECRET)
```

<details>
<summary>macOS / Linux equivalents</summary>

```bash
npm ci
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
cp .env.example .env
```

</details>

### 2. Run it

Terminal 1 — API (it reloads on save):

```powershell
.\.venv\Scripts\python.exe backend\main.py
```

Terminal 2 — frontend:

```powershell
npm run dev
```

| URL | What |
| --- | --- |
| <http://localhost:3000> | the site |
| <http://localhost:3000/blog> | blog index |
| <http://localhost:3000/admin/login> | admin login (uses `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`) |
| <http://localhost:5000/healthz> | API health, bypassing Next |

`npm run dev` creates `AGENTS.md` / `CLAUDE.md` and may touch `.next/`; both are expected. If the
API is not running, pages still render — `src/lib/*.ts` falls back to empty post lists and a static
project list instead of throwing.

### 3. Database

Local data is the SQLite file `backend/instance/blog.db` (tracked in git, seeded with two posts, so a
fresh clone has content). Migrations are handled at startup: `db.create_all()` plus a small
`ALTER TABLE` for the `lang` column. Deleting the file and restarting recreates an empty database.

Uploaded covers land in `backend/instance/uploads/` (git-ignored) and are served at `/uploads/<file>`.

## Environment variables

Copy `.env.example` → `.env`. The backend reads `.env` from the current working directory
(`load_dotenv()`), so run it from the repo root (or put `.env` inside `backend/` if you `cd` there).

| Variable | Default | Used by | Notes |
| --- | --- | --- | --- |
| `SECRET_KEY` | `dev-secret-change-me` | backend | JWT fallback secret; set a random 48-byte value |
| `JWT_SECRET` | falls back to `SECRET_KEY` | backend | signs the 7-day `access_token` cookie |
| `ADMIN_USERNAME` | `admin` | backend | login name |
| `ADMIN_PASSWORD` | empty | backend | hashed in memory at startup; logged once so you can copy the hash |
| `ADMIN_PASSWORD_HASH` | empty | backend | argon2 hash; wins over `ADMIN_PASSWORD`. **Admin login stays disabled if both are empty** |
| `DATABASE_URL` | `sqlite:///backend/instance/blog.db` | backend | absolute or relative; `postgres://` is normalised |
| `UPLOAD_FOLDER` | `backend/instance/uploads` | backend | must be writable |
| `CORS_ORIGINS` | `https://ejbari.me,https://www.ejbari.me,http://localhost:3000` | backend | comma-separated, credentials allowed |
| `MAX_UPLOAD_MB` | `10` | backend | request body cap |
| `BACKEND_URL` | `http://localhost:5000` | frontend | rewrite target for `/api/*` and `/uploads/*`; baked at **build** time |
| `NEXT_PUBLIC_SITE_URL` | `https://ejbari.me` | frontend | canonical URLs in metadata/sitemap; baked at build time |

## Writing posts

1. Sign in at `/admin/login`.
2. `/admin/new` — title, slug, excerpt, Markdown body, optional cover image (upload or paste a URL),
   language (`en` / `fa`, which also drives RTL), draft or published.
3. The public blog reads through the API with `revalidate: 60`, so edits appear within a minute
   (or immediately on a fresh request after a deploy).

The cookie is httpOnly with a `csrf_token` companion; every mutating request must echo it in
`X-CSRF-Token`. Login is rate limited to 5 attempts/minute.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Next dev server on `:3000` (Turbopack) |
| `npm run lint` | ESLint (flat config, `eslint.config.mjs`) |
| `npx tsc --noEmit` | typecheck |
| `npm run build` | production build (`output: "standalone"`) |
| `npm start` | serve the build on `:3000` for a local smoke test (Next warns that standalone prefers `server.js`) |
| `npm run deploy` | lint → typecheck → build → push `main` → deploy to the VM → verify the live site |

## Build & run a production build

```powershell
npm run lint
npx tsc --noEmit
$env:NEXT_PUBLIC_SITE_URL="https://ejbari.me"
npm run build          # emits .next/ + .next/standalone/
npm start              # http://localhost:3000
```

On the server the standalone output is what runs (`node .next/standalone/server.js` with
`.next/static` and `public/` copied inside — `deploy/freestyle/setup.sh` does that), and Flask is
served by gunicorn on `127.0.0.1:5000`.

## Deploy

**One command, from the repo root:**

```powershell
npm run deploy
```

It refuses to run unless you are on `main` with a clean tree and nothing unpushed, then:

1. gates locally — `npm run lint`, `npx tsc --noEmit`, `npm run build`;
2. pushes `main`;
3. copies `setup.sh`/`run.sh` to the VM and runs the deploy there: `git reset --hard origin/main`,
   `npm ci`, `next build`, copy in the standalone assets, reinstall + restart both systemd units;
4. verifies — the VM's commit must equal your local `HEAD`, and `https://ejbari.me/`,
   `/api/status`, `/blog` must return 200.

Typical run: ~90 s (build on the VM is most of it); `npm run deploy -- -SkipChecks` is ~55 s when CI
already validated the commit. Other switches: `-AllowDirty`, `-NoPush`, `-Vm <slug>`, `-Url <url>`.

**Manual deploy**, if you would rather drive it yourself:

```powershell
git push origin main
freestyle vm scp ./deploy/freestyle/setup.sh portfolio:/root/setup.sh
freestyle vm exec portfolio --linux-user root -- bash /root/setup.sh
```

Run those two `scp`/`exec` lines from the repo root with **relative** paths: the CLI reads `C:\...`
as a VM path because of the colon.

### Where things live on the VM

| Path | Contents |
| --- | --- |
| `/srv/portfolio` | git checkout of `main`; disposable, reset on every deploy |
| `/srv/portfolio/.env` | secrets, mode 600, never in git |
| `/srv/data/blog.db` | SQLite database — survives deploys |
| `/srv/data/uploads/` | uploaded images — survive deploys |
| `systemctl status portfolio-frontend portfolio-backend` | services |

Logs: `freestyle vm exec portfolio --linux-user root -- bash /root/run.sh 'journalctl -u portfolio-frontend -n 100 --no-pager'`.

### Rollback

- **Code:** `git revert <sha>` then `npm run deploy`.
- **DNS/hosting:** delete the `CNAME` records and restore the old `A` records; the full procedure
  (including `freestyle tls delete`) is in the [runbook](deploy/freestyle/README.md#dns-cloudflare-zone-ejbarime).

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main`, on pull requests
and on demand:

- **Frontend** — `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run build` (with no API, which
  exercises the fallbacks).
- **Backend** — installs `backend/requirements.txt`, imports the app, asserts `/healthz`,
  `/api/status`, `/api/projects`, `/api/posts` return 200, and that admin login works with a seeded
  password.

CI does not deploy; deploys are local by design (`npm run deploy`), so no deploy key sits in GitHub.

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `ADMIN LOGIN DISABLED` in the API log | neither `ADMIN_PASSWORD` nor `ADMIN_PASSWORD_HASH` set — fill in `.env` and restart |
| `eslint` not recognized | dependencies missing: `npm ci` |
| Port 5000/3000 already in use | `Get-NetTCPConnection -LocalPort 5000` then `Stop-Process -Id <pid>` |
| `/uploads/...` returns 404 | uploads live in `UPLOAD_FOLDER`; confirm the folder exists and the backend is running — Next only proxies that path |
| `npm run deploy` says the tree is dirty | commit first, or pass `-AllowDirty` to ship `HEAD` as-is |
| `freestyle vm exec` prints its own help | the CLI parses `-x` words after `--`; wrap snippets with `/root/run.sh 'command -with -flags'` |
| `scp` says “VM-to-VM copies are not supported” | a `C:\...` path was read as a VM path; use a relative `./path` from the repo root |
| Site up but plain `http://` fails | the Freestyle edge only listens on 443; HSTS + browser upgrades cover normal visits |
