import { exportVfsJson, getAllNodes, importVfsJson, resetVfs, upsertVfsFile } from "../vfs.js";

/**
 * Toggleable Portfolio Editor
 * Supports editing/adding VFS entries, localStorage persistence,
 * image upload (Data URL) or external image URL, and Import/Export vfs.json.
 */
export class PortfolioEditorApp {
  constructor({ windowManager, onVfsChanged }) {
    this.wm = windowManager;
    this.onVfsChanged = onVfsChanged;
    this.windowId = "portfolio-editor";
  }

  toggle() {
    if (this.wm.windows.has(this.windowId)) {
      this.wm.closeWindow(this.windowId);
    } else {
      this.open();
    }
  }

  open() {
    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      return;
    }

    const files = getAllNodes().filter((n) => n.type === "file");
    const fileOptions = files.map((f) => `<option value="${f.path}">${f.path}</option>`).join("");

    const toolbarHTML = `
      <div class="aqua-btn-group">
        <button type="button" class="aqua-btn" data-editor-export>Export vfs.json</button>
        <label class="aqua-btn" style="cursor:pointer;">
          Import vfs.json
          <input type="file" accept="application/json" data-editor-import hidden />
        </label>
        <button type="button" class="aqua-btn" data-editor-reset>Reset Defaults</button>
      </div>
    `;

    const bodyHTML = `
      <div class="editor-body">
        <form class="editor-form" id="portfolio-editor-form">
          <div class="editor-row">
            <label for="ed-select-existing">Load Existing Entry (or create new below)</label>
            <select id="ed-select-existing">
              <option value="">-- New Entry --</option>
              ${fileOptions}
            </select>
          </div>

          <div class="editor-grid">
            <div class="editor-row">
              <label for="ed-folder">Folder</label>
              <select id="ed-folder" name="folder">
                <option value="/About">/About</option>
                <option value="/Films">/Films</option>
                <option value="/Media-and-Leadership">/Media-and-Leadership</option>
                <option value="/Music-and-Poetry">/Music-and-Poetry</option>
                <option value="/Links">/Links</option>
              </select>
            </div>
            <div class="editor-row">
              <label for="ed-name">File Name</label>
              <input id="ed-name" name="name" type="text" placeholder="e.g., New-Film.md" required />
            </div>
            <div class="editor-row">
              <label for="ed-category">Category</label>
              <select id="ed-category" name="category">
                <option value="document">Document</option>
                <option value="film">Film</option>
                <option value="music">Music &amp; Lyrics</option>
                <option value="link">Link</option>
              </select>
            </div>
          </div>

          <div class="editor-grid">
            <div class="editor-row">
              <label for="ed-year">Year</label>
              <input id="ed-year" name="year" type="text" placeholder="2026" />
            </div>
            <div class="editor-row">
              <label for="ed-role">Role</label>
              <input id="ed-role" name="role" type="text" placeholder="Director / Poet" />
            </div>
            <div class="editor-row">
              <label for="ed-status">Status</label>
              <input id="ed-status" name="status" type="text" placeholder="Released" />
            </div>
          </div>

          <div class="editor-grid">
            <div class="editor-row">
              <label for="ed-youtube">YouTube Video ID or URL</label>
              <input id="ed-youtube" name="youtube" type="text" placeholder="e.g., eBgK7dYcjVo" />
            </div>
            <div class="editor-row">
              <label for="ed-image-url">Poster / Image URL</label>
              <input id="ed-image-url" name="imageUrl" type="url" placeholder="https://..." />
            </div>
            <div class="editor-row">
              <label for="ed-image-file">Or Upload Image</label>
              <input id="ed-image-file" type="file" accept="image/*" />
            </div>
          </div>

          <div class="editor-row">
            <label for="ed-summary">Summary</label>
            <input id="ed-summary" name="summary" type="text" placeholder="Concise archival summary" />
          </div>

          <div class="editor-row">
            <label for="ed-paragraphs">Body Paragraphs (one per line)</label>
            <textarea id="ed-paragraphs" name="paragraphs" rows="4"></textarea>
          </div>

          <div class="editor-row">
            <label for="ed-stanzas">Lyrics / Poetry Stanzas (separate stanzas with blank line)</label>
            <textarea id="ed-stanzas" name="stanzas" rows="3"></textarea>
          </div>

          <div class="mail-actions">
            <button type="submit" class="aqua-primary-btn">Save to Portfolio</button>
          </div>
          <div id="editor-feedback" class="mail-feedback" hidden></div>
        </form>
      </div>
    `;

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(720, Math.max(360, layerW - 100));
    const x = Math.max(24, Math.round((layerW - width) / 2));

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "editor",
      title: "Portfolio Editor (localStorage)",
      icon: "./assets/icons/document.svg",
      width,
      height: 540,
      x,
      y: 42,
      toolbarHTML,
      bodyHTML,
      statusHTML: `<span>Persists to localStorage</span><span>Import / Export vfs.json</span>`
    });

    this.#bindEvents(rec.el);
  }

  #extractYoutubeId(val) {
    const trimmed = (val || "").trim();
    if (!trimmed) return "";
    const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([A-Za-z0-9_-]{6,})/);
    return match ? match[1] : trimmed;
  }

  #bindEvents(winEl) {
    const form = winEl.querySelector("#portfolio-editor-form");
    const selectExisting = winEl.querySelector("#ed-select-existing");
    const feedback = winEl.querySelector("#editor-feedback");
    const imageFileInput = winEl.querySelector("#ed-image-file");
    const imageUrlInput = winEl.querySelector("#ed-image-url");

    const showMsg = (txt) => {
      feedback.hidden = false;
      feedback.textContent = txt;
    };

    selectExisting.addEventListener("change", () => {
      const files = getAllNodes().filter((n) => n.type === "file");
      const node = files.find((f) => f.path === selectExisting.value);
      if (!node) return;
      const folderPath = node.path.slice(0, node.path.lastIndexOf("/")) || "/";
      form.folder.value = folderPath;
      form.name.value = node.name;
      form.category.value = node.category || "document";
      form.year.value = node.year || "";
      form.role.value = node.role || "";
      form.status.value = node.status || "";
      form.youtube.value = node.youtubeId || "";
      form.imageUrl.value = node.imageUrl || "";
      form.summary.value = node.summary || "";
      form.paragraphs.value = (node.paragraphs || []).join("\n");
      form.stanzas.value = (node.stanzas || []).join("\n\n");
    });

    imageFileInput.addEventListener("change", () => {
      const file = imageFileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          imageUrlInput.value = reader.result;
          showMsg(`Loaded image "${file.name}" into form.`);
        }
      };
      reader.readAsDataURL(file);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const folderPath = form.folder.value;
      const name = form.name.value.trim();
      if (!name) return;

      const ytId = this.#extractYoutubeId(form.youtube.value);
      const paragraphs = form.paragraphs.value
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const stanzas = form.stanzas.value
        .split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const saved = upsertVfsFile(folderPath, {
        name,
        category: form.category.value,
        year: form.year.value.trim(),
        role: form.role.value.trim(),
        status: form.status.value.trim(),
        youtubeId: ytId,
        youtubeUrl: ytId ? `https://youtu.be/${ytId}` : "",
        imageUrl: form.imageUrl.value.trim(),
        summary: form.summary.value.trim(),
        paragraphs,
        stanzas
      });

      showMsg(`Saved ${saved.path} to localStorage.`);
      if (this.onVfsChanged) this.onVfsChanged();
    });

    winEl.querySelector("[data-editor-export]").addEventListener("click", () => {
      const blob = new Blob([exportVfsJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "vfs.json";
      a.click();
      URL.revokeObjectURL(url);
      showMsg("Exported vfs.json.");
    });

    winEl.querySelector("[data-editor-import]").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importVfsJson(String(reader.result));
          showMsg("Imported vfs.json into localStorage.");
          if (this.onVfsChanged) this.onVfsChanged();
        } catch (err) {
          showMsg(`Import failed: ${err.message}`);
        }
      };
      reader.readAsText(file);
    });

    winEl.querySelector("[data-editor-reset]").addEventListener("click", () => {
      // Automatic backup download before resetting defaults
      const blob = new Blob([exportVfsJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `vfs-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);

      resetVfs();
      showMsg("Downloaded backup vfs-backup.json and reset portfolio to defaults.");
      if (this.onVfsChanged) this.onVfsChanged();
    });
  }
}
