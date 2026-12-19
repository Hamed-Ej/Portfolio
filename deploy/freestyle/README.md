# Deploying to Freestyle (ejbari.me)

The site runs on one Ubuntu VM on [Freestyle](https://freestyle.sh) (`vm-03fe0f7ce0184c558ccee1a11ebf7080`, slug
`portfolio`). Freestyle terminates TLS at its edge and routes `ejbari.me` /
`www.ejbari.me` to port `3000`; there is no nginx in this setup.

```
client ──TLS──> Freestyle edge ──http──> VM :3000  Next.js
                                             └─ /api/*, /uploads/* ─> 127.0.0.1:5000 Flask (gunicorn)
```

## What lives where

| Path | Purpose |
| --- | --- |
| `/srv/portfolio` | git checkout of `main` (disposable, reset on every deploy) |
| `/srv/portfolio/.env` | secrets + DB paths, mode 600, not in git |
| `/srv/data/blog.db` | SQLite database (survives deploys) |
| `/srv/data/uploads/` | uploaded images (survives deploys) |
| `/srv/backups/` | nightly `blog.db` + uploads snapshots, 14 days, mode 700 |
| `portfolio` (user) | unprivileged account both services run as |
| `deploy/freestyle/setup.sh` | provisioning + deploy script |
| `deploy/freestyle/backup.sh` | installed as `/usr/local/sbin/portfolio-backup`, run by `portfolio-backup.timer` |
| `deploy/freestyle/deploy.ps1` | local one-command CI/CD (`npm run deploy`) |
| `deploy/freestyle/run.sh` | remote shell wrapper (the CLI eats `-x` args after `--`) |
| `deploy/freestyle/*.service` | systemd units (`portfolio-backend`, `portfolio-frontend`) |

## Redeploy a new commit

One command, from the repo root:

```bash
npm run deploy
```

That is [deploy.ps1](deploy.ps1): lint → typecheck → production build → push
`main` → rebuild on the VM → assert the VM runs your commit, that
`https://ejbari.me/`, `/api/status` and `/blog` answer 200, and that every
client chunk those pages reference is served as JavaScript. It refuses to run
on a dirty tree, on another branch, or when `origin/main` is ahead of you.
Useful switches: `-SkipChecks` (deploy only), `-AllowDirty`, `-NoPush`.

Manual equivalent, if you prefer to do it by hand:

```bash
# from the repo root; on Windows, `cd` first and use ./relative paths (the
# CLI reads `C:\...` as a VM path because of the colon)
freestyle vm scp ./deploy/freestyle/setup.sh portfolio:/root/setup.sh
freestyle vm exec portfolio --linux-user root -- bash /root/setup.sh
```

`npm run deploy` still deploys from a local machine, but merged PRs deploy
automatically: every push to `main` runs CI
([.github/workflows/ci.yml](../../.github/workflows/ci.yml): lint, typecheck,
build, an `npm audit --omit=dev` gate, plus backend checks for the public
endpoints, CSRF `403`, SVG upload `400`, draft privacy, login throttling, and
unit tests). Once both jobs pass, the `Deploy to ejbari.me` job runs the same
script with `-SkipChecks`, serialized so two merges cannot deploy at once. It
uses the repository secrets `FREESTYLE_API_KEY` and `FREESTYLE_TEAM` and still
verifies the live commit, pages, and client chunks. A manual run is available
from the Actions tab via `workflow_dispatch`.

The script fetches `main`, reinstalls Python/Node deps, rebuilds Next from a
wiped `.next`, hands ownership of the checkout and `/srv/data` to the
`portfolio` user, and restarts both services. The database and uploads are
untouched because they live outside the checkout. The wipe matters: Turbopack's
cache is keyed by compiler version, and reusing a previous release's cache
across a Next upgrade emitted chunk filenames that collided with the old build
while the code inside no longer matched, which browsers then cached as
`immutable` for a year (`(0, n.useReducedMotion) is not a function` after
16.3.4 → 16.5.1). `/_next/static` is now served `max-age=0, must-revalidate`,
so a bad chunk costs one revalidation instead of sticking forever.

## Security posture of the VM

- Both units run as `portfolio` (no login shell) with `ProtectSystem=strict`,
  `ProtectHome`, `NoNewPrivileges`, `PrivateTmp`; the only writable paths are
  `/srv/data` for the API and `.next/` for the frontend.
- `unattended-upgrades` installs security patches daily; there is no `ufw`
  because the Freestyle edge reaches `:3000` over the VM's public interface and
  a naive default-deny rule would cut the site off.
- The API binds `127.0.0.1:5000`; only Next can reach it, and it ignores
  `X-Forwarded-For` on purpose (Next forwards that header verbatim).
- Nightly backup at 03:30 UTC to `/srv/backups`, 14-day retention:

  ```bash
  freestyle vm exec portfolio --linux-user root -- bash /root/run.sh 'ls -lh /srv/backups && systemctl list-timers portfolio-backup.timer'
  ```
- `/srv/portfolio/.env` holds the secrets (`SECRET_KEY`, `JWT_SECRET`,
  `ADMIN_*`); production refuses to boot if the two secrets are placeholders or
  shorter than 32 characters. Generate them with
  `python -c "import secrets;print(secrets.token_urlsafe(48))"`.

## Logs and status

```bash
freestyle vm exec portfolio --linux-user root -- bash /root/run.sh 'systemctl status portfolio-frontend portfolio-backend'
freestyle vm exec portfolio --linux-user root -- bash /root/run.sh 'journalctl -u portfolio-frontend -n 100 --no-pager'
```

`/root/run.sh` is a one-line `exec bash -c "$1"` wrapper so dash-prefixed
arguments survive the CLI's argument parser.

## Credentials

`ADMIN_USERNAME` / `ADMIN_PASSWORD` (or an argon2 `ADMIN_PASSWORD_HASH`) are in
`/srv/portfolio/.env` on the VM. Change them there and
`systemctl restart portfolio-backend`.

## DNS (Cloudflare, zone `ejbari.me`)

| Type | Name | Content | Proxy |
| --- | --- | --- | --- |
| CNAME | `@` | `beta-web.freestyle.sh` | DNS only |
| CNAME | `www` | `beta-web.freestyle.sh` | DNS only |
| NS | `_acme-challenge` | `beta-dns.freestyle.sh` | — |
| TXT | `_freestyle_custom_hostname` | `freestyle-verify-…` | — |

The apex is a flattened CNAME; the proxy must stay **off** so the Freestyle
edge terminates TLS and can issue/renew certificates itself. The
`_acme-challenge` delegation is what lets it renew without touching the rest of
the zone. MX/DKIM/SPF records are untouched — email keeps flowing through
Cloudflare Email Routing.

To roll back, delete the two `CNAME`s and restore the previous `A` records
(e.g. `A @ → <old host>` plus `A www → <old host>`), then delete the TLS rules
with `freestyle tls delete <ruleId>`.

## TLS rules

```bash
freestyle tls list --vm portfolio
freestyle tls create --domain ejbari.me --from public --to "vm=portfolio,port=3000"
freestyle tls create --domain www.ejbari.me --from public --to "vm=portfolio,port=3000"
```

Rule ids: `ejbari.me` → `tls-9a2c0b0ac45d445ebe98ff6a59a56ea3`,
`www.ejbari.me` → `tls-a7fef84ec57a484a914927782a251933`. A wildcard
`*.ejbari.me` certificate is also active (needed for the `www` certificate,
since `_acme-challenge` delegation only covers the apex).

## Known limits of this setup

- The Freestyle edge serves HTTPS on 443 only; a plain `http://` request is
  dropped at the edge instead of getting a 301. Browsers upgrade to HTTPS on
  their own and HSTS is now sent, so this only affects clients that insist on
  cleartext. Putting the record behind the Cloudflare proxy would restore a
  port-80 redirect, but it would also hide visitor addresses, and Flask's login
  throttle (which counts per username, not per IP) gains nothing from that.
- `autoDeleteSeconds` on the VM is 30 days of continuous pause/stop. It runs
  continuously, so this only matters if the site is stopped for a month.
- The site and API share one VM; restarting the VM takes the site down for a
  few seconds.

