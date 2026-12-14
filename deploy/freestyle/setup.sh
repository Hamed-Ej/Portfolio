#!/usr/bin/env bash
# Provision the portfolio (Next.js frontend + Flask API) on a Freestyle VM.
#
# Usage: sudo bash deploy/freestyle/setup.sh
#
# Idempotent: safe to re-run to deploy a new commit. State that must survive a
# deploy (SQLite database, uploaded images) lives in /srv/data, never in the git
# checkout.
set -euo pipefail

APP_DIR=${APP_DIR:-/srv/portfolio}
DATA_DIR=${DATA_DIR:-/srv/data}
BACKUP_DIR=${BACKUP_DIR:-/srv/backups}
APP_USER=${APP_USER:-portfolio}
REPO_URL=${REPO_URL:-https://github.com/Hamed-Ej/Portfolio.git}
BRANCH=${BRANCH:-main}
SITE_URL=${SITE_URL:-https://ejbari.me}
BACKEND_PORT=${BACKEND_PORT:-5000}
FRONTEND_PORT=${FRONTEND_PORT:-3000}

log() { printf '\n==> %s\n' "$*"; }

log "Installing system packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq python3-venv python3-pip git curl xz-utils ca-certificates procps unattended-upgrades

# The checkout is handed to the unprivileged service user at the end of this
# script, but deploys run git as root. Without this, every later deploy dies
# with "detected dubious ownership in repository".
git config --system --get-all safe.directory | grep -qxF "${APP_DIR}" || \
  git config --system --add safe.directory "${APP_DIR}"

# Security updates install automatically; the services still run as an
# unprivileged user, so a compromise does not land on root.
cat >/etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
systemctl enable --now unattended-upgrades >/dev/null 2>&1 || true

log "Ensuring unprivileged service user ${APP_USER}"
id -u "${APP_USER}" >/dev/null 2>&1 || \
  useradd --system --no-create-home --home-dir "${APP_DIR}" --shell /usr/sbin/nologin "${APP_USER}"

log "Ensuring Node.js LTS (Next.js 16 needs >= 20.9)"
NODE_MAJOR=$(node -v 2>/dev/null | sed 's/^v//' | cut -d. -f1 || true)
if [ -z "${NODE_MAJOR}" ] || [ "${NODE_MAJOR}" -lt 20 ]; then
  NODE_VER=$(curl -fsSL https://nodejs.org/dist/index.json \
    | python3 -c "import sys,json;print([r['version'] for r in json.load(sys.stdin) if r['lts']][0])")
  case "$(uname -m)" in
    x86_64) NARCH=x64 ;;
    aarch64 | arm64) NARCH=arm64 ;;
    *) echo "unsupported arch $(uname -m)" >&2; exit 1 ;;
  esac
  curl -fsSL "https://nodejs.org/dist/${NODE_VER}/node-${NODE_VER}-linux-${NARCH}.tar.xz" -o /tmp/node.tar.xz
  mkdir -p /usr/local/lib/nodejs
  tar -xJf /tmp/node.tar.xz -C /usr/local/lib/nodejs
  for bin in node npm npx; do
    ln -sf "/usr/local/lib/nodejs/node-${NODE_VER}-linux-${NARCH}/bin/${bin}" "/usr/local/bin/${bin}"
  done
  rm -f /tmp/node.tar.xz
fi
node -v

log "Syncing repository"
if [ -d "${APP_DIR}/.git" ]; then
  git -C "${APP_DIR}" fetch --depth 1 origin "${BRANCH}"
  git -C "${APP_DIR}" reset --hard "origin/${BRANCH}"
  git -C "${APP_DIR}" clean -fd -e node_modules -e .next -e .venv
else
  git clone --depth 1 --branch "${BRANCH}" "${REPO_URL}" "${APP_DIR}"
fi

log "Preparing persistent data dir ${DATA_DIR}"
mkdir -p "${DATA_DIR}/uploads"
# Seed the database from the copy tracked in the repo the first time only.
if [ ! -f "${DATA_DIR}/blog.db" ] && [ -f "${APP_DIR}/backend/instance/blog.db" ]; then
  cp "${APP_DIR}/backend/instance/blog.db" "${DATA_DIR}/blog.db"
fi

log "Creating .env (kept out of git)"
# A seed file (scp'd to the VM) wins over generating defaults.
if [ -f "${ENV_SEED:-/root/portfolio.env}" ]; then
  install -m 600 "${ENV_SEED:-/root/portfolio.env}" "${APP_DIR}/.env"
  log "Installed ${APP_DIR}/.env from ${ENV_SEED:-/root/portfolio.env}"
fi
if [ ! -f "${APP_DIR}/.env" ]; then
  cat >"${APP_DIR}/.env" <<EOF
SECRET_KEY=$(python3 -c 'import secrets;print(secrets.token_urlsafe(48))')
JWT_SECRET=$(python3 -c 'import secrets;print(secrets.token_urlsafe(48))')
ADMIN_USERNAME=${ADMIN_USERNAME:-admin}
ADMIN_PASSWORD=${ADMIN_PASSWORD:-}
DATABASE_URL=sqlite:///${DATA_DIR}/blog.db
UPLOAD_FOLDER=${DATA_DIR}/uploads
CORS_ORIGINS=${SITE_URL},$(printf '%s' "${SITE_URL}" | sed 's#://#://www.#')
MAX_UPLOAD_MB=10
EOF
  chmod 600 "${APP_DIR}/.env"
  log "Wrote ${APP_DIR}/.env — edit it there to change admin credentials"
fi

log "Installing Python dependencies"
[ -d "${APP_DIR}/.venv" ] || python3 -m venv "${APP_DIR}/.venv"
"${APP_DIR}/.venv/bin/pip" install --quiet --upgrade pip
"${APP_DIR}/.venv/bin/pip" install --quiet --no-cache-dir -r "${APP_DIR}/backend/requirements.txt"

log "Building frontend"
cd "${APP_DIR}"
# Turbopack keeps a persistent cache keyed by compiler version (.next/cache).
# Building a new Next release on top of the previous one's cache emitted chunks
# whose names collided with the old build's while their code no longer matched
# the new module table; browsers then cached the mismatch for a year (the
# "(0, n.useReducedMotion) is not a function" crash after 16.3.4 -> 16.5.1).
# Always build from scratch: ~20s slower, no mixed artifacts.
rm -rf .next
npm ci --no-audit --no-fund
BACKEND_URL="http://127.0.0.1:${BACKEND_PORT}" \
  NEXT_PUBLIC_SITE_URL="${SITE_URL}" \
  npm run build
# next output:standalone ships its own server.js; static assets must be copied in.
rm -rf .next/standalone/.next/static .next/standalone/public
cp -r .next/static .next/standalone/.next/static
[ -d public ] && cp -r public .next/standalone/public

log "Handing ownership to ${APP_USER}"
mkdir -p "${DATA_DIR}/uploads" "${APP_DIR}/.next/standalone/.next/cache"
chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}" "${DATA_DIR}"
[ -f "${APP_DIR}/.env" ] && chmod 600 "${APP_DIR}/.env"

log "Installing systemd units"
sed -e "s#__APP_DIR__#${APP_DIR}#g" \
  -e "s#__DATA_DIR__#${DATA_DIR}#g" \
  -e "s#__BACKEND_PORT__#${BACKEND_PORT}#g" \
  -e "s#__FRONTEND_PORT__#${FRONTEND_PORT}#g" \
  -e "s#__SITE_URL__#${SITE_URL}#g" \
  "${APP_DIR}/deploy/freestyle/portfolio-backend.service" >/etc/systemd/system/portfolio-backend.service
sed -e "s#__APP_DIR__#${APP_DIR}#g" \
  -e "s#__BACKEND_PORT__#${BACKEND_PORT}#g" \
  -e "s#__FRONTEND_PORT__#${FRONTEND_PORT}#g" \
  -e "s#__SITE_URL__#${SITE_URL}#g" \
  "${APP_DIR}/deploy/freestyle/portfolio-frontend.service" >/etc/systemd/system/portfolio-frontend.service
systemctl daemon-reload
systemctl enable portfolio-backend portfolio-frontend >/dev/null

log "Installing daily backup (${BACKUP_DIR}, keep ${KEEP_DAYS:-14} days)"
mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"
install -m 0755 "${APP_DIR}/deploy/freestyle/backup.sh" /usr/local/sbin/portfolio-backup
cat >/etc/systemd/system/portfolio-backup.service <<EOF
[Unit]
Description=Back up the portfolio SQLite database and uploads

[Service]
Type=oneshot
Environment=DATA_DIR=${DATA_DIR}
Environment=BACKUP_DIR=${BACKUP_DIR}
Environment=KEEP_DAYS=${KEEP_DAYS:-14}
ExecStart=/usr/local/sbin/portfolio-backup
EOF
cat >/etc/systemd/system/portfolio-backup.timer <<'EOF'
[Unit]
Description=Daily portfolio backup

[Timer]
OnCalendar=*-*-* 03:30:00
Persistent=true

[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now portfolio-backup.timer >/dev/null

systemctl restart portfolio-backend
systemctl restart portfolio-frontend

log "Waiting for services"
for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${FRONTEND_PORT}/" >/dev/null 2>&1 \
    && curl -fsS "http://127.0.0.1:${BACKEND_PORT}/healthz" >/dev/null 2>&1; then
    log "Frontend on :${FRONTEND_PORT} and API on :${BACKEND_PORT} are up"
    log "Deployed $(git -C "${APP_DIR}" rev-parse --short HEAD) on ${SITE_URL}"
    curl -fsS "http://127.0.0.1:${BACKEND_PORT}/api/status" && echo
    exit 0
  fi
  sleep 2
done

log "Services did not come up in time; recent logs:"
journalctl -u portfolio-backend -u portfolio-frontend -n 40 --no-pager || true
exit 1
