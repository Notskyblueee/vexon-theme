# VexonTheme for Pterodactyl

An original dark-glass theme for the client panel and the admin panel, with a built-in live customizer
(gear button, bottom-right). No panel rebuild or `yarn build` needed. It is pure CSS and JS plus a small
patch to two Blade files.

## Install
1. Upload the `VexonTheme` folder to your server and run, as root:
   `bash install.sh` (or `bash install.sh /path/to/panel` if it is not in `/var/www/pterodactyl`)
2. Hard-refresh the browser.

## Uninstall
`bash uninstall.sh`. It restores the backed-up Blade files.

## Options (customizer)
- 8 colour presets, plus custom Accent / Second accent / Highlight / Background colours
- 6 backgrounds: aurora, grid, particles, mesh, sunset, solid
- Glass blur, glass opacity, corner radius, glow strength, animation speed
- Border styles: soft, neon, gradient, none
- Layouts: default, compact, wide, floating
- 7 fonts, 3 console looks (default, neon, matrix)
- Effects: cursor glow, rainbow colour cycle, CRT scanlines, film grain, animations on/off
- Custom header name, Randomize, Reset, Export / Import settings as JSON

Settings are saved per browser. To set defaults for everyone, edit `public/themes/vexon/vexon.config.js`
(set `showCustomizer: false` to hide the gear for users).

## Notes
- The client panel's React UI uses generated class names, so the CSS matches them by substring
  (e.g. `[class*="ServerRow"]`). Pterodactyl updates can rename components; if a spot looks unstyled,
  inspect it in dev tools and add a selector in `vexon.css`.
- Panel updates (`php artisan p:upgrade`) overwrite the Blade files, so re-run `install.sh` afterwards.
- Fonts load from Google Fonts. If you use a strict Content-Security-Policy, allow `fonts.googleapis.com`.
