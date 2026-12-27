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
| `/srv/portfolio` | symlink to the active release |
| `/srv/portfolio.releases/` | staged builds, active checkout and original checkout after migration |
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

Run this from the repository root.

```bash
npm run deploy
```

The [PowerShell script](deploy.ps1) captures the full commit ID before lint,
typecheck and a production build. It pushes that commit to `main` and passes
the branch and commit to the VM. After activation it checks the live commit,
HTTP 200 on `/`, `/api/status` and `/blog`, and the JavaScript chunks referenced
by the pages. A remote branch ahead of the checked commit blocks deployment.

- Use `-Branch name` to deploy the checked-out branch instead of `main`.
- `-NoPush` requires the remote branch to already point at the commit.
- `-SkipChecks` skips the local gate. `-AllowDirty` deploys the committed
  revision even with local edits. The setup script must still match the commit.

For manual provisioning, run the following in Bash from a clean checkout
already pushed to the VM's configured repository. This bypasses local checks
and public verification. The unique filename keeps simultaneous uploads apart.

```bash
(
  set -e
  sha=$(git rev-parse --verify HEAD)
  branch=$(git symbolic-ref --short HEAD)
  git diff --exit-code "$sha" -- deploy/freestyle/setup.sh
  remote="/root/portfolio-setup-$(python3 -c 'import uuid; print(uuid.uuid4())').sh"
  trap 'freestyle vm exec portfolio --linux-user root -- rm "$remote"' EXIT
  freestyle vm scp ./deploy/freestyle/setup.sh "portfolio:$remote"
  freestyle vm exec portfolio --linux-user root --timeout-ms 1800000 -- bash "$remote" "$sha" "$branch"
)
```

Every push to `main` runs CI
([.github/workflows/ci.yml](../../.github/workflows/ci.yml): lint, typecheck,
build, an `npm audit --omit=dev` gate, plus backend checks for the public
endpoints, CSRF `403`, SVG upload `400`, draft privacy, login throttling, and
unit tests). Once both jobs pass, the `Deploy to ejbari.me` job runs the same
script with `-SkipChecks`, serialized so two merges cannot deploy at once. It
uses the repository secrets `FREESTYLE_API_KEY` and `FREESTYLE_TEAM` and still
verifies the live commit, pages, and client chunks. A manual run is available
from the Actions tab via `workflow_dispatch`.

## Activation and recovery

`setup.sh` holds a VM lock across provisioning, build and activation, including
manual runs. It checks the selected branch against the full commit ID before
building and again before switching releases. Each build gets a fresh Python
environment and Next.js cache. Allow disk space for both the live and staged
checkouts. The database and uploads stay in `/srv/data`. After the build the
script copies the current `.env` unless a seed file (`/root/portfolio.env` by
default) overrides it. Remove a one-time seed after provisioning.

The first upgrade moves the original checkout to `portfolio.releases/legacy.*`
and replaces it with a symlink. Subsequent switches atomically replace that
link. Both services restart, so expect a short interruption. The VM checks
Flask's `/readyz` directly and requests `/` and `/api/status` through Next.
Use Flask's `/healthz` for liveness only.

If restart or these checks fail, setup restores the previous link and systemd
units and restarts the previous services. On a first install there is no
previous release to restart. Successful activation retires the preceding
managed release. The original checkout is retained for manual inspection.
This rollback does not revert database changes or cover failures in later
public checks. To roll back a successful release, revert the change in Git
and deploy the new branch tip.

The default account is `portfolio`. Set `APP_USER` when invoking setup on the
VM to use another account and its primary group. Supply the same overrides on
every deployment. Setup uses a system Node installation (at least 20.9) and
writes the resolved executable path into the frontend unit.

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

