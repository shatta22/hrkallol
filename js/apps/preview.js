import { getAllNodes, getIconForNode, getNodeByPath } from "../vfs.js";

/**
 * Preview & Quick Look Application
 * Renders archival dossiers, embedded YouTube-nocookie media playback,
 * playlist switching, lyrics/poetry stanza panels, and a Get Info drawer.
 */
export class PreviewApp {
  constructor({ windowManager, onOpenInSafari, onNowPlayingChange }) {
    this.wm = windowManager;
    this.onOpenInSafari = onOpenInSafari;
    this.onNowPlayingChange = onNowPlayingChange;
    this.windowId = "preview-main";
    this.currentFile = getNodeByPath("/Music-and-Poetry/Ami-Toke-Chai.txt") || getNodeByPath("/About/Bio.txt");
    this.showInfoDrawer = false;
    this.autoplayActive = true;
  }

  open(fileNode = null, options = {}) {
    if (fileNode) {
      this.currentFile = fileNode;
    } else if (!this.currentFile) {
      this.currentFile = getNodeByPath("/About/Bio.txt");
    }

    if (typeof options.showInfo === "boolean") {
      this.showInfoDrawer = options.showInfo;
    }

    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      this.render();
      return;
    }

    const allFiles = getAllNodes().filter((n) => n.type === "file");
    const optionsHTML = allFiles
      .map((f) => `<option value="${f.path}">${f.name}</option>`)
      .join("");

    const toolbarHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <label for="preview-doc-select" style="font-size:11.5px;font-weight:600;color:#2b313a;">Archive:</label>
        <select id="preview-doc-select" class="aqua-btn" style="padding:0 8px;">${optionsHTML}</select>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <button type="button" class="aqua-btn" data-preview-info>Get Info</button>
        <button type="button" class="aqua-btn" data-preview-presskit>Press Kit</button>
        <div class="aqua-btn-group">
          <button type="button" class="aqua-btn" data-preview-nav="prev">◀ Prev</button>
          <button type="button" class="aqua-btn" data-preview-nav="next">Next ▶</button>
        </div>
      </div>
    `;

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(760, Math.max(360, layerW - 100));
    const x = Math.max(24, Math.round((layerW - width) / 2) + 36);

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "preview",
      title: `Preview — ${this.currentFile?.name || "Archive"}`,
      icon: "./assets/icons/preview.svg",
      width,
      height: 540,
      x,
      y: 52,
      toolbarHTML,
      bodyHTML: `<div class="preview-layout"><div class="preview-body"></div><aside class="get-info-drawer" hidden></aside></div>`,
      statusHTML: `<span class="preview-status-left">Quick Look &amp; Media Player</span><span class="preview-status-right"></span>`
    });

    this.#bindEvents(rec.el);
    this.render();
  }

  #bindEvents(winEl) {
    const select = winEl.querySelector("#preview-doc-select");
    select.addEventListener("change", (e) => {
      const node = getNodeByPath(e.target.value);
      if (node) {
        this.currentFile = node;
        this.autoplayActive = true;
        this.render();
      }
    });

    winEl.querySelector("[data-preview-info]").addEventListener("click", () => {
      this.showInfoDrawer = !this.showInfoDrawer;
      this.render();
    });

    winEl.querySelector("[data-preview-presskit]").addEventListener("click", () => {
      const bio = getNodeByPath("/About/Bio.txt");
      if (bio) {
        this.currentFile = bio;
        this.showInfoDrawer = true;
        this.render();
      }
    });

    winEl.querySelector('[data-preview-nav="prev"]').addEventListener("click", () => this.#step(-1));
    winEl.querySelector('[data-preview-nav="next"]').addEventListener("click", () => this.#step(1));
  }

  #step(delta) {
    const files = getAllNodes().filter((n) => n.type === "file");
    if (!files.length) return;
    const idx = files.findIndex((f) => f.path === this.currentFile?.path);
    const nextIdx = (idx + delta + files.length) % files.length;
    this.currentFile = files[nextIdx];
    this.autoplayActive = true;
    this.render();
  }

  refreshFileList() {
    const rec = this.wm.windows.get(this.windowId);
    if (!rec) return;
    const select = rec.el.querySelector("#preview-doc-select");
    if (!select) return;
    const allFiles = getAllNodes().filter((n) => n.type === "file");
    select.innerHTML = allFiles.map((f) => `<option value="${f.path}">${f.name}</option>`).join("");
    if (this.currentFile) select.value = this.currentFile.path;
  }

  render() {
    const rec = this.wm.windows.get(this.windowId);
    if (!rec || !this.currentFile) return;

    this.refreshFileList();

    const file = this.currentFile;
    this.wm.setWindowTitle(this.windowId, `Preview — ${file.name}`);

    if (this.onNowPlayingChange) {
      this.onNowPlayingChange(file.youtubeId ? file : null);
    }

    const infoBtn = rec.el.querySelector("[data-preview-info]");
    if (infoBtn) infoBtn.classList.toggle("is-active", this.showInfoDrawer);

    const playableItems = getAllNodes().filter((n) => n.type === "file" && n.youtubeId);

    const youtubeHTML = file.youtubeId
      ? `
        <section class="yt-player-card" aria-label="YouTube Media Player">
          <div class="yt-player-bar">
            <strong>Now Playing: ${this.#escape(file.name.replace(/\.(txt|md)$/i, ""))}</strong>
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" class="aqua-btn" data-yt-replay>▶ Play / Replay</button>
              <a href="${this.#escape(file.youtubeUrl || `https://youtu.be/${file.youtubeId}`)}" target="_blank" rel="noopener noreferrer" style="color:#9ccbff;font-size:11.5px;">Open on YouTube ↗</a>
            </div>
          </div>
          <div class="yt-embed-wrap">
            <iframe
              src="https://www.youtube-nocookie.com/embed/${this.#escape(file.youtubeId)}?autoplay=${this.autoplayActive ? "1" : "0"}&rel=0"
              title="${this.#escape(file.name)}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen>
            </iframe>
          </div>
          <div class="yt-playlist" aria-label="Media Playlist">
            ${playableItems
              .map(
                (item) => `
                  <button type="button" class="yt-track-btn ${item.path === file.path ? "is-active" : ""}" data-yt-switch="${this.#escape(item.path)}">
                    ${item.category === "music" ? "♫" : "🎬"} ${this.#escape(item.name.replace(/\.(txt|md)$/i, ""))}
                  </button>`
              )
              .join("")}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;background:#12161d;border-top:1px solid #262d38;font-size:11.5px;color:#b8c4d4;">
            <span>Embedded via YouTube (privacy-enhanced). Direct fallback:</span>
            <a href="${this.#escape(file.youtubeUrl || `https://youtu.be/${file.youtubeId}`)}" target="_blank" rel="noopener noreferrer" class="aqua-btn" style="text-decoration:none;">Watch on YouTube ↗</a>
          </div>
        </section>
      `
      : "";

    const imageHTML = file.imageUrl
      ? `<figure class="leopard-photo-frame">
          <img src="${this.#escape(file.imageUrl)}" alt="${this.#escape(file.name)}" class="preview-media-image" />
          <figcaption class="leopard-photo-caption">${this.#escape(file.name)} — Archival Plate</figcaption>
        </figure>`
      : "";

    const stanzasHTML = file.stanzas?.length
      ? `
        <section class="stanza-panel" aria-label="Lyrics and Poetry Stanzas">
          <h3>Lyrics &amp; Stanzas</h3>
          ${file.stanzas.map((s) => `<p class="stanza-block">${this.#escape(s)}</p>`).join("")}
        </section>
      `
      : "";

    const paragraphsHTML = (file.paragraphs || [])
      .map((p) => `<p>${this.#escape(p)}</p>`)
      .join("");

    const highlightsHTML = file.highlights?.length
      ? `<ul>${file.highlights.map((h) => `<li>${this.#escape(h)}</li>`).join("")}</ul>`
      : "";

    const linksHTML = file.externalLinks?.length
      ? `<div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;">
          ${file.externalLinks
            .map(
              (l) => `
              <a href="${this.#escape(l.url)}" target="_blank" rel="noopener noreferrer" class="aqua-btn" style="text-decoration:none;">
                🌐 ${this.#escape(l.label)} ↗
              </a>`
            )
            .join("")}
        </div>`
      : "";

    const bodyEl = rec.el.querySelector(".preview-body");
    bodyEl.innerHTML = `
      <article class="preview-sheet">
        <header class="preview-header">
          <div class="preview-title-block">
            <img src="${getIconForNode(file)}" alt="" />
            <div>
              <h2>${this.#escape(file.name)}</h2>
              <p class="preview-subtitle">${this.#escape(file.summary || file.kind)}</p>
            </div>
          </div>
          <span class="badge-archive">${this.#escape(file.status || "Archive")}</span>
        </header>

        ${youtubeHTML}
        ${imageHTML}

        <section class="preview-meta-grid" aria-label="Metadata">
          <div class="preview-meta-item">
            <small>Year</small>
            <span>${this.#escape(file.year || "—")}</span>
          </div>
          <div class="preview-meta-item">
            <small>Role</small>
            <span>${this.#escape(file.role || "—")}</span>
          </div>
          <div class="preview-meta-item">
            <small>Kind</small>
            <span>${this.#escape(file.kind || "Document")}</span>
          </div>
          <div class="preview-meta-item">
            <small>Path</small>
            <span>${this.#escape(file.path)}</span>
          </div>
        </section>

        ${stanzasHTML}

        <section class="preview-prose">
          ${paragraphsHTML}
          ${highlightsHTML}
        </section>

        ${linksHTML}
      </article>
    `;

    bodyEl.querySelectorAll("[data-yt-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextNode = getNodeByPath(btn.dataset.ytSwitch);
        if (nextNode) {
          this.currentFile = nextNode;
          this.autoplayActive = true;
          this.render();
        }
      });
    });

    const replayBtn = bodyEl.querySelector("[data-yt-replay]");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        this.autoplayActive = true;
        this.render();
      });
    }

    // Get Info Drawer
    const drawerEl = rec.el.querySelector(".get-info-drawer");
    drawerEl.hidden = !this.showInfoDrawer;
    if (this.showInfoDrawer) {
      drawerEl.innerHTML = `
        <h3>Get Info</h3>
        <div class="get-info-row"><strong>Name</strong><span>${this.#escape(file.name)}</span></div>
        <div class="get-info-row"><strong>Kind</strong><span>${this.#escape(file.kind || "Archival File")}</span></div>
        <div class="get-info-row"><strong>Year</strong><span>${this.#escape(file.year || "—")}</span></div>
        <div class="get-info-row"><strong>Role</strong><span>${this.#escape(file.role || "—")}</span></div>
        <div class="get-info-row"><strong>Status</strong><span>${this.#escape(file.status || "Published")}</span></div>
        <div class="get-info-row"><strong>Modified</strong><span>${this.#escape(file.modified || "Dec 19, 2026")}</span></div>
        <div class="get-info-row"><strong>Where</strong><span>Macintosh HD${this.#escape(file.path)}</span></div>
      `;
    }

    const statusRight = rec.el.querySelector(".preview-status-right");
    if (statusRight) statusRight.textContent = file.kind || "Archival Document";
  }

  #escape(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
}
