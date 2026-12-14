#!/usr/bin/env bash
# Back up the live SQLite database and uploaded images.
#
# Installed by setup.sh as /usr/local/sbin/portfolio-backup and run daily by
# portfolio-backup.timer. Uses sqlite3's online backup API, so it is safe to run
# while the site is up.
set -euo pipefail

DATA_DIR=${DATA_DIR:-/srv/data}
BACKUP_DIR=${BACKUP_DIR:-/srv/backups}
KEEP_DAYS=${KEEP_DAYS:-14}
STAMP=$(date -u +%Y%m%dT%H%M%SZ)

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

if [ -f "$DATA_DIR/blog.db" ]; then
  python3 - "$DATA_DIR/blog.db" "$BACKUP_DIR/blog-$STAMP.db" <<'PY'
import sqlite3
import sys

src = sqlite3.connect(sys.argv[1])
dst = sqlite3.connect(sys.argv[2])
with dst:
    src.backup(dst)
dst.close()
src.close()
PY
  chmod 600 "$BACKUP_DIR/blog-$STAMP.db"
fi

if [ -d "$DATA_DIR/uploads" ]; then
  tar -czf "$BACKUP_DIR/uploads-$STAMP.tar.gz" -C "$DATA_DIR" uploads
  chmod 600 "$BACKUP_DIR/uploads-$STAMP.tar.gz"
fi

find "$BACKUP_DIR" -type f -mtime +"$KEEP_DAYS" -delete
echo "backup complete: $BACKUP_DIR ($(du -sh "$BACKUP_DIR" | cut -f1))"
