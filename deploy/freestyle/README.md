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
| `deploy/freestyle/setup.sh` | provisioning + deploy script |
| `deploy/freestyle/deploy.ps1` | local one-command CI/CD (`npm run deploy`) |
| `deploy/freestyle/run.sh` | remote shell wrapper (the CLI eats `-x` args after `--`) |
| `deploy/freestyle/*.service` | systemd units (`portfolio-backend`, `portfolio-frontend`) |

## Redeploy a new commit

One command, from the repo root:

```bash
npm run deploy
```

That is [deploy.ps1](deploy.ps1): lint → typecheck → production build → push
`main` → rebuild on the VM → assert the VM runs your commit and that
`https://ejbari.me/`, `/api/status` and `/blog` answer 200. It refuses to run
on a dirty tree, on another branch, or when `origin/main` is ahead of you.
Useful switches: `-SkipChecks` (deploy only), `-AllowDirty`, `-NoPush`.

Manual equivalent, if you prefer to do it by hand:

```bash
# from the repo root; on Windows, `cd` first and use ./relative paths (the
# CLI reads `C:\...` as a VM path because of the colon)
freestyle vm scp ./deploy/freestyle/setup.sh portfolio:/root/setup.sh
freestyle vm exec portfolio --linux-user root -- bash /root/setup.sh
```

`npm run deploy` deploys from the local machine; nothing about the live site
depends on a CI runner. GitHub Actions only validates pushes
([.github/workflows/ci.yml](../../.github/workflows/ci.yml): lint, typecheck,
build, plus a backend smoke test that imports the Flask app and calls
`/healthz`, `/api/status`, `/api/projects`, `/api/posts` and the admin login).

The script fetches `main`, reinstalls Python/Node deps, rebuilds Next, and
restarts both services. The database and uploads are untouched because they
live outside the checkout.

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
  port-80 redirect, but then Flask's per-IP rate limiting would see Cloudflare
  addresses instead of visitor addresses.
- `autoDeleteSeconds` on the VM is 30 days of continuous pause/stop. It runs
  continuously, so this only matters if the site is stopped for a month.
- The site and API share one VM; restarting the VM takes the site down for a
  few seconds.

