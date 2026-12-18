#!/usr/bin/env bash
# Restores the original blade files and removes VexonTheme assets.
set -euo pipefail
PANEL="${1:-/var/www/pterodactyl}"
BACKUP="$PANEL/storage/vexon-backup"
for f in resources/views/templates/wrapper.blade.php resources/views/layouts/admin.blade.php; do
  b="$BACKUP/$(echo "$f" | tr '/' '_').bak"
  if [ -f "$b" ]; then cp "$b" "$PANEL/$f"; echo "restored: $f"; fi
done
rm -rf "$PANEL/public/themes/vexon"
cd "$PANEL" && php artisan view:clear >/dev/null 2>&1 || true
echo "VexonTheme removed."
