/* VexonTheme engine: applies settings, builds background layers, runs the live customizer. */
(function () {
  'use strict';

  var STORE = 'vexon:settings:v1';
  var root = document.documentElement;

  var PRESETS = {
    'Ultraviolet': { accent: '#8b5cf6', accent2: '#22d3ee', hot: '#ff2e93', bg: '#07060d' },
    'Cyber Blue':  { accent: '#3b82f6', accent2: '#06b6d4', hot: '#a855f7', bg: '#050a14' },
    'Toxic':       { accent: '#22c55e', accent2: '#a3e635', hot: '#14b8a6', bg: '#040b07' },
    'Blood Moon':  { accent: '#ef4444', accent2: '#f97316', hot: '#ec4899', bg: '#0d0506' },
    'Sunset':      { accent: '#f97316', accent2: '#ec4899', hot: '#facc15', bg: '#0e0708' },
    'Ice':         { accent: '#67e8f9', accent2: '#a5b4fc', hot: '#f0abfc', bg: '#060a10' },
    'Gold Rush':   { accent: '#eab308', accent2: '#f59e0b', hot: '#fb7185', bg: '#0b0904' },
    'Mono':        { accent: '#e5e7eb', accent2: '#9ca3af', hot: '#ffffff', bg: '#060606' }
  };

  var DEFAULTS = {
    preset: 'Ultraviolet',
    accent: '#8b5cf6', accent2: '#22d3ee', hot: '#ff2e93', bg: '#07060d',
    background: 'aurora',      // aurora | grid | particles | mesh | sunset | solid
    blur: 16, opacity: 62, radius: 14, glow: 55, speed: 100,
    font: 'Space Grotesk',
    layout: 'default',         // default | compact | wide | floating
    border: 'soft',            // soft | neon | gradient | none
    terminal: 'default',       // default | neon | matrix
    animations: true, rainbow: false, scanlines: false, noise: true,
    cursorGlow: true, particleCount: 70, showCustomizer: true,
    brand: ''                  // replaces the panel name in the header text if set
  };

  var FONTS = {
    'Space Grotesk': 'Space+Grotesk:wght@400;500;600;700',
    'Inter': 'Inter:wght@400;500;600;700',
    'Poppins': 'Poppins:wght@400;500;600;700',
    'Orbitron': 'Orbitron:wght@400;600;800',
    'Rajdhani': 'Rajdhani:wght@500;600;700',
    'JetBrains Mono': 'JetBrains+Mono:wght@400;600;800',
    'Sora': 'Sora:wght@400;600;700'
  };

  function load() {
    var s = {}, base = Object.assign({}, DEFAULTS, window.VEXON_DEFAULTS || {});
    try { s = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) {}
    return Object.assign(base, s);
  }
  var cfg = load();
  function save() { try { localStorage.setItem(STORE, JSON.stringify(cfg)); } catch (e) {} }

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function loadFont(name) {
    var id = 'vx-font-link';
    var l = document.getElementById(id);
    if (!l) { l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; document.head.appendChild(l); }
    l.href = 'https://fonts.googleapis.com/css2?family=' + FONTS[name] + '&display=swap';
  }

  function apply() {
    var s = root.style;
    s.setProperty('--vx-accent', cfg.accent);
    s.setProperty('--vx-accent2', cfg.accent2);
    s.setProperty('--vx-hot', cfg.hot);
    s.setProperty('--vx-bg', cfg.bg);
    // glass surface tint is derived from the background colour
    var rgb = hexToRgb(cfg.bg).map(function (v) { return Math.min(255, v + 14); });
    s.setProperty('--vx-surface', rgb.join(','));
    s.setProperty('--vx-surface-alpha', (cfg.opacity / 100).toFixed(2));
    s.setProperty('--vx-blur', cfg.blur + 'px');
    s.setProperty('--vx-radius', cfg.radius + 'px');
    s.setProperty('--vx-glow', (cfg.glow / 100).toFixed(2));
    s.setProperty('--vx-speed', (cfg.speed / 100).toFixed(2));
    s.setProperty('--vx-font', "'" + cfg.font + "', system-ui, sans-serif");
    loadFont(cfg.font);

    root.dataset.vxBg = cfg.background;
    root.dataset.vxLayout = cfg.layout;
    root.dataset.vxBorder = cfg.border;
    root.dataset.vxTerminal = cfg.terminal;
    root.dataset.vxAnim = cfg.animations ? 'on' : 'off';
    root.dataset.vxRainbow = cfg.rainbow ? 'on' : 'off';
    root.dataset.vxScan = cfg.scanlines ? 'on' : 'off';
    root.dataset.vxNoise = cfg.noise ? 'on' : 'off';
    root.dataset.vxCursor = cfg.cursorGlow ? 'on' : 'off';

    var fab = document.getElementById('vx-fab');
    if (fab) fab.style.display = cfg.showCustomizer ? 'grid' : 'none';
    initParticles();
    applyBrand();
  }

  /* ---------- background layers ---------- */
  function buildLayers() {
    if (document.getElementById('vx-bg')) return;
    var bg = document.createElement('div'); bg.id = 'vx-bg';
    ['aurora', 'aurora-dim', 'grid', 'mesh', 'sunset'].forEach(function (n) {
      var d = document.createElement('div'); d.className = 'vx-layer vx-' + n; bg.appendChild(d);
    });
    var cv = document.createElement('canvas'); cv.id = 'vx-particles'; bg.appendChild(cv);
    document.body.prepend(bg);

    ['vx-scan', 'vx-noise'].forEach(function (c) {
      var d = document.createElement('div'); d.className = c; document.body.appendChild(d);
    });
    var cur = document.createElement('div'); cur.id = 'vx-cursor'; document.body.appendChild(cur);
    window.addEventListener('pointermove', function (e) {
      cur.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    }, { passive: true });
  }

  /* ---------- particles ---------- */
  var raf = null, pts = [];
  function initParticles() {
    var cv = document.getElementById('vx-particles');
    if (!cv) return;
    cancelAnimationFrame(raf);
    if (cfg.background !== 'particles' || !cfg.animations) { var c0 = cv.getContext('2d'); c0.clearRect(0, 0, cv.width, cv.height); return; }
    var ctx = cv.getContext('2d');
    function size() { cv.width = innerWidth; cv.height = innerHeight; }
    size(); window.onresize = size;
    pts = [];
    for (var i = 0; i < cfg.particleCount; i++) {
      pts.push({ x: Math.random() * cv.width, y: Math.random() * cv.height,
                 vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, r: Math.random() * 1.8 + .6 });
    }
    (function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      var k = cfg.speed / 100;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx * k; p.y += p.vy * k;
        if (p.x < 0 || p.x > cv.width) p.vx *= -1;
        if (p.y < 0 || p.y > cv.height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = cfg.accent2; ctx.globalAlpha = .8; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 14000) {
            ctx.globalAlpha = (1 - d / 14000) * .35; ctx.strokeStyle = cfg.accent;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    })();
  }

  /* ---------- optional brand text ---------- */
  function applyBrand() {
    if (!cfg.brand) return;
    var el = document.querySelector('.main-header .logo .logo-lg, .main-header .logo');
    if (el && el.dataset.vxBrand !== cfg.brand) { el.textContent = cfg.brand; el.dataset.vxBrand = cfg.brand; }
  }

  /* ---------- customizer UI ---------- */
  function el(html) { var t = document.createElement('div'); t.innerHTML = html.trim(); return t.firstChild; }

  function buildPanel() {
    if (document.getElementById('vx-panel')) return;
    var fab = el('<button id="vx-fab" title="VexonTheme settings" aria-label="Open VexonTheme settings">&#9881;</button>');
    var presetBtns = Object.keys(PRESETS).map(function (n) {
      var p = PRESETS[n];
      return '<button class="vx-preset" data-preset="' + n + '" style="background:linear-gradient(135deg,' + p.accent + ',' + p.accent2 + ')">' + n + '</button>';
    }).join('');
    function opts(list, cur) { return list.map(function (o) { return '<option' + (o === cur ? ' selected' : '') + '>' + o + '</option>'; }).join(''); }
    function range(k, min, max, label) { return '<label>' + label + '<input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" value="' + cfg[k] + '"></label>'; }
    function sw(k, label) { return '<label>' + label + '<input type="checkbox" class="vx-switch" data-k="' + k + '"' + (cfg[k] ? ' checked' : '') + '></label>'; }
    function sel(k, list, label) { return '<label>' + label + '<select data-k="' + k + '">' + opts(list, cfg[k]) + '</select></label>'; }
    function col(k, label) { return '<label>' + label + '<input type="color" data-k="' + k + '" value="' + cfg[k] + '"></label>'; }

    var panel = el(
      '<div id="vx-panel" role="dialog" aria-label="VexonTheme settings">' +
        '<header><b>VexonTheme</b><button id="vx-close" aria-label="Close">Close</button></header>' +
        '<div class="vx-body">' +
          '<h6>Presets</h6><div class="vx-presets">' + presetBtns + '</div>' +
          '<h6>Colours</h6>' + col('accent', 'Accent') + col('accent2', 'Second accent') + col('hot', 'Highlight') + col('bg', 'Background') +
          '<h6>Background</h6>' + sel('background', ['aurora', 'grid', 'particles', 'mesh', 'sunset', 'solid'], 'Style') +
            range('particleCount', 20, 160, 'Particles') + range('speed', 20, 300, 'Animation speed') +
          '<h6>Surfaces</h6>' + range('blur', 0, 40, 'Glass blur') + range('opacity', 20, 95, 'Glass opacity') +
            range('radius', 0, 30, 'Corner radius') + range('glow', 0, 100, 'Glow strength') +
            sel('border', ['soft', 'neon', 'gradient', 'none'], 'Borders') +
          '<h6>Layout &amp; type</h6>' + sel('layout', ['default', 'compact', 'wide', 'floating'], 'Layout') +
            sel('font', Object.keys(FONTS), 'Font') + sel('terminal', ['default', 'neon', 'matrix'], 'Console look') +
          '<h6>Effects</h6>' + sw('animations', 'Animations') + sw('cursorGlow', 'Cursor glow') + sw('rainbow', 'Rainbow colour cycle') +
            sw('scanlines', 'CRT scanlines') + sw('noise', 'Film grain') +
          '<h6>Branding</h6><label>Header name<input type="text" data-k="brand" value="' + (cfg.brand || '').replace(/"/g, '&quot;') + '" placeholder="Keep default"></label>' +
          '<div class="vx-row"><button id="vx-random">Randomize</button><button id="vx-reset">Reset</button></div>' +
          '<div class="vx-row"><button id="vx-export">Export</button><button id="vx-import">Import</button></div>' +
        '</div></div>');

    document.body.appendChild(panel); document.body.appendChild(fab);
    fab.onclick = function () { panel.classList.toggle('open'); };
    panel.querySelector('#vx-close').onclick = function () { panel.classList.remove('open'); };

    function onChange(e) {
      var t = e.target, k = t.dataset && t.dataset.k;
      if (!k) return;
      cfg[k] = t.type === 'checkbox' ? t.checked : (t.type === 'range' ? Number(t.value) : t.value);
      save(); apply();
    }
    panel.addEventListener('input', onChange);
    panel.addEventListener('change', onChange);

    panel.querySelectorAll('.vx-preset').forEach(function (b) {
      b.onclick = function () {
        Object.assign(cfg, PRESETS[b.dataset.preset], { preset: b.dataset.preset });
        save(); apply(); syncInputs();
      };
    });
    function syncInputs() {
      panel.querySelectorAll('[data-k]').forEach(function (i) {
        var v = cfg[i.dataset.k];
        if (i.type === 'checkbox') i.checked = !!v; else i.value = v;
      });
    }
    panel.querySelector('#vx-reset').onclick = function () { localStorage.removeItem(STORE); cfg = load(); apply(); syncInputs(); };
    panel.querySelector('#vx-random').onclick = function () {
      var names = Object.keys(PRESETS), pick = PRESETS[names[Math.floor(Math.random() * names.length)]];
      var bgs = ['aurora', 'grid', 'particles', 'mesh', 'sunset'], borders = ['soft', 'neon', 'gradient'];
      Object.assign(cfg, pick, {
        background: bgs[Math.floor(Math.random() * bgs.length)],
        border: borders[Math.floor(Math.random() * borders.length)],
        radius: Math.floor(Math.random() * 28), glow: 30 + Math.floor(Math.random() * 70),
        blur: 8 + Math.floor(Math.random() * 28)
      });
      save(); apply(); syncInputs();
    };
    panel.querySelector('#vx-export').onclick = function () {
      var json = JSON.stringify(cfg);
      if (navigator.clipboard) navigator.clipboard.writeText(json);
      window.prompt('Your Vexon settings (copied to clipboard):', json);
    };
    panel.querySelector('#vx-import').onclick = function () {
      var raw = window.prompt('Paste Vexon settings JSON:');
      if (!raw) return;
      try { Object.assign(cfg, JSON.parse(raw)); save(); apply(); syncInputs(); } catch (e) { alert('That is not valid Vexon settings JSON.'); }
    };
  }

  /* ---------- boot ---------- */
  function boot() {
    buildLayers(); buildPanel(); apply();
    // React re-renders the header on navigation, so re-apply branding when the DOM changes.
    new MutationObserver(function () { applyBrand(); }).observe(document.body, { childList: true, subtree: true });
    window.Vexon = { get: function () { return cfg; }, set: function (o) { Object.assign(cfg, o); save(); apply(); }, presets: PRESETS };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  // apply colours before first paint to avoid a flash
  apply();
})();
