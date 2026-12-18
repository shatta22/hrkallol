# Hashibur Reza Kallol — Mac OS X Leopard (10.5) Portfolio

An interactive Mac OS X Leopard (10.5) themed portfolio website built with semantic HTML5, modular CSS, and vanilla ES modules (zero frameworks).

## Local Development

Because the app uses native ES modules (`<script type="module">`), serve the folder over HTTP rather than opening `index.html` via `file://`:

```bash
npx serve .
```

Or use **VS Code Live Server** or Python's built-in server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` (or the port printed by `npx serve`).

## Architecture

- `index.html` — Semantic desktop shell (Menu Bar, Desktop Stage, Window Layer, 3D Dock)
- `assets/` — Custom SVG cosmic aurora wallpaper and tribute icons
- `css/base.css` — Reset, typography, and mobile tabbed/stacked fallback (`<= 768px`)
- `css/leopard-theme.css` — Translucent menu bar, brushed Aqua windows, traffic lights, 3D reflective Dock
- `css/apps.css` — Finder, Preview, Safari, and Mail UI styles
- `js/vfs.js` — Virtual File System with all biography, filmography, media leadership, music/poetry, and verification flags
- `js/window-manager.js` — Window drag, resize, z-index focus, minimize-to-dock, zoom, and close
- `js/dock.js` — Hover magnification, click bounce, running dots, and minimized window restore
- `js/apps/finder.js` — Folder navigation, back/forward history, view modes (Icons, List, Columns, Cover Flow), sidebar, search, breadcrumbs
- `js/apps/preview.js` — Structured case-study sheets with Year, Role, Status, and Verification Note
- `js/apps/safari.js` — Curated press/film cards and external link fallback
- `js/apps/mail.js` — Press inquiry form with validation and copy-email button
- `js/main.js` — Desktop boot, live clock, Spotlight search, and menu bar actions
