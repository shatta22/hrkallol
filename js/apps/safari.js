import { SAFARI_BOOKMARKS, getNodeByPath } from "../vfs.js";

/**
 * Safari Application
 * Curated portfolio bookmarks, filmography links, and official social channels.
 */
export class SafariApp {
  constructor({ windowManager, onOpenFile }) {
    this.wm = windowManager;
    this.onOpenFile = onOpenFile;
    this.windowId = "safari-main";
    this.currentUrl = "https://www.youtube.com/@HashiburRezaKallol0";
  }

  open(url = null) {
    if (url) this.currentUrl = url;

    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      this.render();
      return;
    }

    const toolbarHTML = `
      <div class="aqua-btn-group">
        <button type="button" class="aqua-btn" data-safari-home title="Bookmarks Home">🏠</button>
      </div>
      <input type="text" class="safari-address-bar" value="${this.currentUrl}" aria-label="Safari Address Bar" readonly />
      <div class="aqua-btn-group">
        <button type="button" class="aqua-btn" data-safari-open-ext>Open External ↗</button>
      </div>
    `;

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(720, Math.max(360, layerW - 100));
    const x = Math.max(24, Math.round((layerW - width) / 2) - 20);

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "safari",
      title: "Safari — Official Links & Filmography",
      icon: "./assets/icons/safari.svg",
      width,
      height: 490,
      x,
      y: 56,
      toolbarHTML,
      bodyHTML: `<div class="safari-body"></div>`,
      statusHTML: `<span>Official Channels &amp; Filmography Index</span><span>Hashibur Reza Kallol</span>`
    });

    this.#bindEvents(rec.el);
    this.render();
  }

  #bindEvents(winEl) {
    winEl.querySelector("[data-safari-home]").addEventListener("click", () => {
      this.currentUrl = "https://www.youtube.com/@HashiburRezaKallol0";
      this.render();
    });

    winEl.querySelector("[data-safari-open-ext]").addEventListener("click", () => {
      if (this.currentUrl.startsWith("http")) {
        window.open(this.currentUrl, "_blank", "noopener,noreferrer");
      }
    });
  }

  render() {
    const rec = this.wm.windows.get(this.windowId);
    if (!rec) return;

    const addr = rec.el.querySelector(".safari-address-bar");
    if (addr) addr.value = this.currentUrl;

    const cardsHTML = SAFARI_BOOKMARKS.map(
      (b) => `
      <article class="safari-card">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span style="font-size:10.5px;font-weight:700;color:#2e6bc4;text-transform:uppercase;">${this.#escape(b.category)}</span>
          </div>
          <h3>${this.#escape(b.title)}</h3>
          <p>${this.#escape(b.description)}</p>
        </div>
        <div class="safari-card-actions">
          <button type="button" class="aqua-btn" data-safari-vfs="${this.#escape(b.vfsPath)}">Open in Preview</button>
          <a href="${this.#escape(b.url)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px;font-weight:600;">Visit Link ↗</a>
        </div>
      </article>
    `
    ).join("");

    const bodyEl = rec.el.querySelector(".safari-body");
    bodyEl.innerHTML = `
      <section class="safari-hero">
        <h2>Hashibur Reza Kallol — Official Links &amp; Filmography</h2>
        <p>Direct access to feature films, soundtrack releases, and official social profiles.</p>
      </section>
      <section class="safari-cards">
        ${cardsHTML}
      </section>
    `;

    bodyEl.querySelectorAll("[data-safari-vfs]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const node = getNodeByPath(btn.dataset.safariVfs);
        if (node && this.onOpenFile) {
          this.onOpenFile(node);
        }
      });
    });
  }

  #escape(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
}
