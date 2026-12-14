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
| `deploy/freestyle/*.service` | systemd units (`portfolio-backend`, `portfolio-frontend`) |

## Redeploy a new commit

```bash
freestyle vm scp ./deploy/freestyle/setup.sh portfolio:/root/setup.sh
freestyle vm exec portfolio --linux-user root -- bash /root/setup.sh
```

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
