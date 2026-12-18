/**
 * System Preferences — Desktop & Wallpaper Switcher
 * Persists wallpaper selection to localStorage and applies it immediately.
 */

const WALLPAPER_STORAGE_KEY = "hrk_leopard_wallpaper_v1";

export const WALLPAPER_PRESETS = [
  {
    id: "leopard-aurora",
    name: "Leopard Aurora (Default)",
    css: 'url("./assets/wallpaper.svg") center center / cover no-repeat fixed',
    swatch: "linear-gradient(135deg, #2b1657, #d153be, #3477d4)"
  },
  {
    id: "deep-space",
    name: "Deep Space Indigo",
    css: "radial-gradient(circle at 30% 30%, #27488a 0%, #0e1a3a 55%, #050712 100%)",
    swatch: "linear-gradient(135deg, #27488a, #0e1a3a, #050712)"
  },
  {
    id: "aqua-graphite",
    name: "Aqua Graphite",
    css: "linear-gradient(145deg, #2d3748 0%, #1a202c 55%, #0f131a 100%)",
    swatch: "linear-gradient(145deg, #4a5568, #1a202c)"
  },
  {
    id: "midnight-violet",
    name: "Midnight Violet",
    css: "radial-gradient(circle at 65% 40%, #7c2ae8 0%, #2d1259 50%, #0b0517 100%)",
    swatch: "linear-gradient(135deg, #7c2ae8, #2d1259, #0b0517)"
  },
  {
    id: "silver-mist",
    name: "Leopard Silver Mist",
    css: "linear-gradient(160deg, #9aa5b4 0%, #5c6778 52%, #2f3642 100%)",
    swatch: "linear-gradient(160deg, #b8c2cf, #5c6778)"
  }
];

export function applySavedWallpaper() {
  try {
    const raw = localStorage.getItem(WALLPAPER_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved?.css) {
      document.body.style.background = saved.css;
    }
  } catch {
    // Ignore storage errors
  }
}

export class PreferencesApp {
  constructor({ windowManager, onToast }) {
    this.wm = windowManager;
    this.onToast = onToast;
    this.windowId = "system-preferences";
  }

  open() {
    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      return;
    }

    const cards = WALLPAPER_PRESETS.map(
      (p) => `
      <button type="button" class="wallpaper-card" data-wp-preset="${p.id}">
        <span class="wallpaper-swatch" style="background:${p.swatch};"></span>
        <span class="wallpaper-name">${p.name}</span>
      </button>
    `
    ).join("");

    const bodyHTML = `
      <div class="editor-body">
        <section class="editor-form">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid #e4e9f0;padding-bottom:8px;">
            <strong style="font-size:14px;">Desktop &amp; Screen Saver — Wallpaper</strong>
            <button type="button" class="aqua-btn" data-wp-reset>Reset to Default</button>
          </div>

          <div class="wallpaper-grid">${cards}</div>

          <div class="editor-grid" style="margin-top:6px;">
            <div class="editor-row">
              <label for="wp-custom-url">Custom Image URL</label>
              <div style="display:flex;gap:6px;">
                <input id="wp-custom-url" type="url" placeholder="https://..." style="flex:1;" />
                <button type="button" class="aqua-btn" data-wp-apply-url>Apply</button>
              </div>
            </div>
            <div class="editor-row">
              <label for="wp-custom-file">Upload Wallpaper Image</label>
              <input id="wp-custom-file" type="file" accept="image/*" />
            </div>
          </div>
        </section>
      </div>
    `;

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(580, Math.max(340, layerW - 100));
    const x = Math.max(20, Math.round((layerW - width) / 2));

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "finder",
      title: "Desktop & Screen Saver",
      icon: "./assets/icons/hd.svg",
      width,
      height: 410,
      x,
      y: 72,
      toolbarHTML: `<span style="font-size:11.5px;color:#3d4450;">System Preferences</span>`,
      bodyHTML,
      statusHTML: `<span>Saved to localStorage</span><span>Mac OS X 10.5</span>`
    });

    this.#bindEvents(rec.el);
  }

  #setWallpaper(css, label) {
    document.body.style.background = css;
    try {
      localStorage.setItem(WALLPAPER_STORAGE_KEY, JSON.stringify({ css, label }));
    } catch {
      // Ignore quota errors
    }
    if (this.onToast) this.onToast(`Wallpaper changed: ${label}`);
  }

  #bindEvents(winEl) {
    winEl.querySelectorAll("[data-wp-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = WALLPAPER_PRESETS.find((p) => p.id === btn.dataset.wpPreset);
        if (preset) this.#setWallpaper(preset.css, preset.name);
      });
    });

    winEl.querySelector("[data-wp-reset]")?.addEventListener("click", () => {
      const def = WALLPAPER_PRESETS[0];
      this.#setWallpaper(def.css, def.name);
    });

    winEl.querySelector("[data-wp-apply-url]")?.addEventListener("click", () => {
      const url = winEl.querySelector("#wp-custom-url")?.value.trim();
      if (!url) return;
      this.#setWallpaper(`url("${url}") center center / cover no-repeat fixed`, "Custom URL");
    });

    winEl.querySelector("#wp-custom-file")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          this.#setWallpaper(`url("${reader.result}") center center / cover no-repeat fixed`, file.name);
        }
      };
      reader.readAsDataURL(file);
    });
  }
}
