#!/usr/bin/env bash
# VexonTheme installer for Pterodactyl 1.x. Run as root:  bash install.sh [/var/www/pterodactyl]
set -euo pipefail

PANEL="${1:-/var/www/pterodactyl}"
HERE="$(cd "$(dirname "$0")" && pwd)"
MARK="<!-- VEXONTHEME -->"
FILES=(
  "resources/views/templates/wrapper.blade.php"
  "resources/views/layouts/admin.blade.php"
)

[ -d "$PANEL/resources/views" ] || { echo "Panel not found at $PANEL. Pass the path as the first argument."; exit 1; }

BACKUP="$PANEL/storage/vexon-backup"
mkdir -p "$BACKUP"
echo "==> Copying theme assets"
mkdir -p "$PANEL/public/themes/vexon"
cp -r "$HERE/public/themes/vexon/." "$PANEL/public/themes/vexon/"

for f in "${FILES[@]}"; do
  target="$PANEL/$f"
  [ -f "$target" ] || { echo "   skip (missing): $f"; continue; }
  if grep -q "VEXONTHEME" "$target"; then echo "   already installed: $f"; continue; fi
  cp "$target" "$BACKUP/$(echo "$f" | tr '/' '_').bak"
  # head: stylesheet + admin defaults. end of body: engine script.
  sed -i "s#</head>#${MARK}<link rel=\"stylesheet\" href=\"/themes/vexon/vexon.css?v=$(date +%s)\">\n<script src=\"/themes/vexon/vexon.config.js\"></script>\n</head>#" "$target"
  sed -i "s#</body>#${MARK}<script src=\"/themes/vexon/vexon.js?v=$(date +%s)\"></script>\n</body>#" "$target"
  echo "   patched: $f"
done

cd "$PANEL"
php artisan view:clear >/dev/null 2>&1 || true
chown -R www-data:www-data "$PANEL/public/themes" 2>/dev/null || true
echo "==> VexonTheme installed. Hard-refresh your browser (Ctrl+Shift+R)."
echo "    Backups are in $BACKUP. Run uninstall.sh to remove."
