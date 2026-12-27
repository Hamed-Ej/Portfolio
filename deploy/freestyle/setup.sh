#!/usr/bin/env bash
# Provision the portfolio (Next.js frontend + Flask API) on a Freestyle VM.
#
# Usage: sudo bash deploy/freestyle/setup.sh <full commit SHA> [branch]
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
EXPECTED_SHA=${1:?Supply the full commit SHA}
BRANCH=${2:-${BRANCH:-main}}
SITE_URL=${SITE_URL:-https://ejbari.me}
BACKEND_PORT=${BACKEND_PORT:-5000}
FRONTEND_PORT=${FRONTEND_PORT:-3000}

log() { printf '\n==> %s\n' "$*"; }
fail() { echo "$*" >&2; exit 1; }

[[ "$EXPECTED_SHA" =~ ^[0-9a-f]{40}$ ]] || fail "Invalid commit SHA"
SETUP=$(realpath "$0")
exec 9>/run/lock/portfolio-deploy.lock
flock -w 600 9 || fail "Another deployment is still running"

log "Installing system packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq python3-venv python3-pip git curl xz-utils ca-certificates procps unattended-upgrades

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
APP_GROUP=$(id -gn "$APP_USER")

log "Ensuring Node.js LTS (Next.js 16 needs >= 20.9)"
# ProtectHome hides root's version managers from the systemd service.
export PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/sbin:/usr/sbin:/sbin
if ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 20 || (major === 20 && minor >= 9) ? 0 : 1)' 2>/dev/null \
  || ! command -v npm >/dev/null; then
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
  hash -r
fi
NODE_BIN=$(realpath "$(command -v node)")
node -v

log "Staging $BRANCH at $EXPECTED_SHA"
git check-ref-format --branch "$BRANCH" >/dev/null
RELEASES="${APP_DIR}.releases"
mkdir -p "$RELEASES"
RELEASE=$(mktemp -d "$RELEASES/release.XXXXXXXX")
trap 'rm -rf -- "$RELEASE"' EXIT
git clone --depth 1 --single-branch --branch "$BRANCH" "$REPO_URL" "$RELEASE"
cd "$RELEASE"
[[ $(git rev-parse HEAD) == "$EXPECTED_SHA" ]] || fail "Remote branch differs from the checked commit"
cmp -s "$SETUP" deploy/freestyle/setup.sh || fail "Setup script differs from the checked commit"

log "Installing Python dependencies"
python3 -m venv .venv
.venv/bin/pip install --quiet --upgrade pip
.venv/bin/pip install --quiet --no-cache-dir -r backend/requirements.txt

# Start with an empty Turbopack cache. Keep backend secrets out of the
# standalone output by installing .env only after the frontend is built.
log "Building frontend"
npm ci --no-audit --no-fund
BACKEND_URL="http://127.0.0.1:${BACKEND_PORT}" \
  NEXT_PUBLIC_SITE_URL="${SITE_URL}" \
  npm run build
cp -rT .next/static .next/standalone/.next/static
cp -rT public .next/standalone/public
mkdir -p .next/standalone/.next/cache
chown -R "$APP_USER:$APP_GROUP" .next/standalone/.next

log "Preparing persistent data dir ${DATA_DIR}"
mkdir -p "${DATA_DIR}/uploads"
# Seed the database from the copy tracked in the repo the first time only.
if [ ! -f "${DATA_DIR}/blog.db" ] && [ -f backend/instance/blog.db ]; then
  cp backend/instance/blog.db "${DATA_DIR}/blog.db"
fi

log "Creating .env (kept out of git)"
# A seed file (scp'd to the VM) wins over generating defaults.
if [ -f "${ENV_SEED:-/root/portfolio.env}" ]; then
  install -m 600 "${ENV_SEED:-/root/portfolio.env}" .env
elif [ -f "$APP_DIR/.env" ]; then
  install -m 600 "$APP_DIR/.env" .env
else
  cat >.env <<EOF
SECRET_KEY=$(python3 -c 'import secrets;print(secrets.token_urlsafe(48))')
JWT_SECRET=$(python3 -c 'import secrets;print(secrets.token_urlsafe(48))')
ADMIN_USERNAME=${ADMIN_USERNAME:-admin}
ADMIN_PASSWORD=${ADMIN_PASSWORD:-}
DATABASE_URL=sqlite:///${DATA_DIR}/blog.db
UPLOAD_FOLDER=${DATA_DIR}/uploads
CORS_ORIGINS=${SITE_URL},$(printf '%s' "${SITE_URL}" | sed 's#://#://www.#')
MAX_UPLOAD_MB=10
EOF
  chmod 600 .env
  log "Wrote ${APP_DIR}/.env — edit it there to change admin credentials"
fi

chown "$APP_USER:$APP_GROUP" .env
chmod 755 "$RELEASE"

log "Preparing systemd units"
UNITS=/etc/systemd/system
SERVICES=(portfolio-backend portfolio-frontend)
STATE="$RELEASE/.deploy"
mkdir -m 700 "$STATE"
for service in "${SERVICES[@]}"; do
  if [[ -f "$UNITS/$service.service" ]]; then
    cp "$UNITS/$service.service" "$STATE/$service.old"
  fi
  sed -e "s#__APP_DIR__#$APP_DIR#g" \
      -e "s#__DATA_DIR__#$DATA_DIR#g" \
      -e "s#__APP_USER__#$APP_USER#g" \
      -e "s#__APP_GROUP__#$APP_GROUP#g" \
      -e "s#__NODE_BIN__#$NODE_BIN#g" \
      -e "s#__BACKEND_PORT__#$BACKEND_PORT#g" \
      -e "s#__FRONTEND_PORT__#$FRONTEND_PORT#g" \
      -e "s#__SITE_URL__#$SITE_URL#g" \
      "deploy/freestyle/$service.service" >"$STATE/$service.new"
done
install -m 0700 deploy/freestyle/run.sh /root/run.sh

log "Installing daily backup (${BACKUP_DIR}, keep ${KEEP_DAYS:-14} days)"
mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"
install -m 0755 deploy/freestyle/backup.sh /usr/local/sbin/portfolio-backup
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

PREVIOUS=
if [[ -L "$APP_DIR" ]]; then
  PREVIOUS=$(realpath -e "$APP_DIR")
elif [[ -d "$APP_DIR" ]]; then
  # First upgrade from the original in-place checkout.
  PREVIOUS="$RELEASES/legacy.${RELEASE##*.}"
fi
DATA_OWNER=$(stat -c '%u:%g' "$DATA_DIR")
ln -s "$RELEASE" "$STATE/live"

rollback() {
  trap - EXIT
  log "Activation failed. Restoring the previous deployment"
  systemctl stop "${SERVICES[@]}" || true
  if [[ -n "$PREVIOUS" ]]; then
    ln -s "$PREVIOUS" "$STATE/previous"
    mv -Tf "$STATE/previous" "$APP_DIR"
  else
    rm -f -- "$APP_DIR"
  fi
  for service in "${SERVICES[@]}"; do
    if [[ -f "$STATE/$service.old" ]]; then
      install -m 0644 "$STATE/$service.old" "$UNITS/$service.service"
    else
      systemctl disable "$service" || true
      rm -f -- "$UNITS/$service.service"
    fi
  done
  chown -R "$DATA_OWNER" "$DATA_DIR"
  systemctl daemon-reload
  if [[ -n "$PREVIOUS" ]]; then
    systemctl restart "${SERVICES[@]}"
  fi
  rm -rf -- "$RELEASE"
  exit 1
}

# Refuse a stale build even if the branch advanced while npm was running.
[[ $(git rev-parse HEAD) == "$EXPECTED_SHA" ]] || fail "Build changed HEAD"
tip=$(git ls-remote --exit-code origin "refs/heads/$BRANCH")
[[ ${tip%%$'\t'*} == "$EXPECTED_SHA" ]] || fail "Remote branch moved during build"
log "Activating $EXPECTED_SHA"
if [[ -d "$APP_DIR" && ! -L "$APP_DIR" ]]; then
  mv -T "$APP_DIR" "$PREVIOUS"
fi
trap rollback EXIT
mv -Tf "$STATE/live" "$APP_DIR"
chown -R "$APP_USER:$APP_GROUP" "$DATA_DIR"
for service in "${SERVICES[@]}"; do
  install -m 0644 "$STATE/$service.new" "$UNITS/$service.service"
done
systemctl daemon-reload
systemctl enable "${SERVICES[@]}" >/dev/null
systemctl restart "${SERVICES[@]}"

log "Waiting for services"
for i in $(seq 1 30); do
  if curl -fsS --max-time 3 "http://127.0.0.1:${BACKEND_PORT}/readyz" >/dev/null 2>&1 \
    && curl -fsS --max-time 3 "http://127.0.0.1:${FRONTEND_PORT}/" >/dev/null 2>&1 \
    && curl -fsS --max-time 3 "http://127.0.0.1:${FRONTEND_PORT}/api/status" >/dev/null 2>&1; then
    [[ $(git -C "$APP_DIR" rev-parse HEAD) == "$EXPECTED_SHA" ]] || fail "Unexpected live commit"
    trap - EXIT
    log "Frontend on :${FRONTEND_PORT} and API on :${BACKEND_PORT} are up"
    log "Deployed $EXPECTED_SHA on $SITE_URL"
    # Only retire releases created by this script. Keep the original checkout.
    if [[ "$PREVIOUS" == "$RELEASES"/release.???????? && -d "$PREVIOUS/.deploy" ]]; then
      rm -rf -- "$PREVIOUS" || log "Could not retire $PREVIOUS"
    fi
    exit 0
  fi
  sleep 2
done

log "Services did not come up in time; recent logs:"
journalctl -u portfolio-backend -u portfolio-frontend -n 40 --no-pager || true
exit 1
