#!/usr/bin/env sh
# =========================================
# Skripizee — Database Backup (pg_dump)
# -----------------------------------------
# Usage: DATABASE_URL=postgresql://... ./scripts/backup-db.sh
# Cron contoh (setiap hari 03:00):
#   0 3 * * * cd /opt/skripizee && DATABASE_URL=... ./scripts/backup-db.sh
# =========================================
set -e

BACKUP_DIR="${BACKUP_DIR:-./backups}"
STAMP=$(date +%Y%m%d-%H%M%S)

if [ -z "$DATABASE_URL" ]; then
  echo "DATABASE_URL wajib diisi" >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
pg_dump "$DATABASE_URL" -Fc -f "$BACKUP_DIR/skripizee-$STAMP.dump"
echo "Backup tersimpan: $BACKUP_DIR/skripizee-$STAMP.dump"
