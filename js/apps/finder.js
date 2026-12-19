import { createFolder, getAllNodes, getIconForNode, getNodeByPath, listDirectory, searchVfs } from "../vfs.js";

/**
 * Finder Application
 * Supports history back/forward, view modes (icons, list, columns, coverflow),
 * sidebar filtering (Devices, Places, Search For), live search, Get Info, and breadcrumbs.
 */
export class FinderApp {
  constructor({ windowManager, onOpenFile, onGetInfo }) {
    this.wm = windowManager;
    this.onOpenFile = onOpenFile;
    this.onGetInfo = onGetInfo;
    this.windowId = "finder-main";
    this.currentPath = "/";
    this.history = ["/"];
    this.historyIndex = 0;
    this.viewMode = "icons";
    this.iconSize = "medium"; // small | medium | large
    this.showPathBar = true;
    this.showViewOptions = false;
    this.searchQuery = "";
    this.smartFilter = null; // null | "films" | "docs" | "music"
    this.selectedPath = null;
    this.inlineRenameNew = false;
  }

  open(initialPath = "/") {
    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      if (initialPath) this.navigateTo(initialPath);
      return;
    }

    const toolbarHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <div class="aqua-btn-group">
          <button type="button" class="aqua-btn" data-finder-nav="back" title="Back" aria-label="Back">◀</button>
          <button type="button" class="aqua-btn" data-finder-nav="forward" title="Forward" aria-label="Forward">▶</button>
        </div>
        <div class="aqua-btn-group" role="group" aria-label="View Mode">
          <button type="button" class="aqua-btn is-active" data-finder-view="icons" title="Icons View">Icons</button>
          <button type="button" class="aqua-btn" data-finder-view="list" title="List View">List</button>
          <button type="button" class="aqua-btn" data-finder-view="columns" title="Columns View">Columns</button>
          <button type="button" class="aqua-btn" data-finder-view="coverflow" title="Cover Flow">Cover Flow</button>
        </div>
        <button type="button" class="aqua-btn" data-finder-info title="Get Info">Get Info</button>
        <button type="button" class="aqua-btn" data-finder-view-options title="View Options">View</button>
      </div>
      <div>
        <input type="search" class="finder-search-input" placeholder="Search Portfolio" aria-label="Search Finder" />
      </div>
    `;

    const bodyHTML = `
      <aside class="finder-sidebar" aria-label="Finder Sidebar">
        <div class="sidebar-group">
          <div class="sidebar-heading">Devices</div>
          <button type="button" class="sidebar-item" data-sidebar-path="/">
            <img src="./assets/icons/hd.svg" alt="" />
            <span>Macintosh HD</span>
          </button>
        </div>
        <div class="sidebar-group">
          <div class="sidebar-heading">Places</div>
          <button type="button" class="sidebar-item is-active" data-sidebar-path="/">
            <img src="./assets/icons/folder.svg" alt="" />
            <span>Hashibur Reza Kallol</span>
          </button>
          <button type="button" class="sidebar-item" data-sidebar-path="/About">
            <img src="./assets/icons/folder.svg" alt="" />
            <span>About</span>
          </button>
          <button type="button" class="sidebar-item" data-sidebar-path="/Films">
            <img src="./assets/icons/film.svg" alt="" />
            <span>Films</span>
          </button>
          <button type="button" class="sidebar-item" data-sidebar-path="/Media-and-Leadership">
            <img src="./assets/icons/folder.svg" alt="" />
            <span>Media &amp; Leadership</span>
          </button>
          <button type="button" class="sidebar-item" data-sidebar-path="/Music-and-Poetry">
            <img src="./assets/icons/music.svg" alt="" />
            <span>Music &amp; Poetry</span>
          </button>
          <button type="button" class="sidebar-item" data-sidebar-path="/Photos">
            <img src="./assets/icons/preview.svg" alt="" />
            <span>Photos</span>
          </button>
          <button type="button" class="sidebar-item" data-sidebar-path="/Links">
            <img src="./assets/icons/link.svg" alt="" />
            <span>Links</span>
          </button>
        </div>
        <div class="sidebar-group">
          <div class="sidebar-heading">Search For</div>
          <button type="button" class="sidebar-item" data-smart-filter="films">
            <img src="./assets/icons/film.svg" alt="" />
            <span>All Films</span>
          </button>
          <button type="button" class="sidebar-item" data-smart-filter="docs">
            <img src="./assets/icons/document.svg" alt="" />
            <span>All Documents</span>
          </button>
          <button type="button" class="sidebar-item" data-smart-filter="music">
            <img src="./assets/icons/music.svg" alt="" />
            <span>Music &amp; Lyrics</span>
          </button>
        </div>
      </aside>
      <section class="finder-main">
        <div class="finder-view-options" hidden style="padding:8px 14px;background:#eef2f7;border-bottom:1px solid #d2d9e4;display:flex;align-items:center;gap:14px;font-size:11.5px;">
          <label style="display:flex;align-items:center;gap:6px;">
            Icon Size:
            <select class="aqua-btn" data-vo-size>
              <option value="small">Small</option>
              <option value="medium" selected>Medium</option>
              <option value="large">Large</option>
            </select>
          </label>
          <label style="display:flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" data-vo-pathbar checked /> Show Path Bar
          </label>
        </div>
        <div class="finder-breadcrumbs" aria-label="Path Breadcrumbs"></div>
        <div class="finder-content"></div>
      </section>
    `;

    const statusHTML = `
      <span class="finder-status-count">5 items</span>
      <span class="finder-status-space">Mac OS X 10.5 Portfolio • Click to open</span>
    `;

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(790, Math.max(360, layerW - 80));
    const x = Math.max(20, Math.round((layerW - width) / 2));

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "finder",
      title: "Hashibur Reza Kallol",
      icon: "./assets/icons/finder.svg",
      width,
      height: 500,
      x,
      y: 44,
      toolbarHTML,
      bodyHTML,
      statusHTML
    });

    this.#bindEvents(rec.el);
    this.navigateTo(initialPath, false);
  }

  #bindEvents(winEl) {
    winEl.querySelector('[data-finder-nav="back"]').addEventListener("click", () => this.goBack());
    winEl.querySelector('[data-finder-nav="forward"]').addEventListener("click", () => this.goForward());

    winEl.querySelectorAll("[data-finder-view]").forEach((btn) => {
      btn.addEventListener("click", () => this.setViewMode(btn.dataset.finderView));
    });

    winEl.querySelector("[data-finder-info]").addEventListener("click", () => {
      const targetPath = this.selectedPath || this.currentPath || "/";
      if (this.onGetInfo) {
        this.onGetInfo(targetPath);
      }
    });

    // Double-click empty Finder canvas to create a New Folder (disabled on touch/mobile)
    const contentEl = winEl.querySelector(".finder-content");
    contentEl.addEventListener("dblclick", (e) => {
      if (window.matchMedia("(max-width: 768px), (pointer: coarse)").matches) return;
      if (e.target.closest(".finder-icon-item, .finder-table tr, .finder-column-item, .coverflow-card")) return;
      this.createNewFolderPrompt();
    });

    winEl.querySelector("[data-finder-view-options]").addEventListener("click", () => {
      this.toggleViewOptions();
    });

    winEl.querySelector("[data-vo-size]")?.addEventListener("change", (e) => {
      this.iconSize = e.target.value;
      this.render();
    });

    winEl.querySelector("[data-vo-pathbar]")?.addEventListener("change", (e) => {
      this.showPathBar = e.target.checked;
      this.render();
    });

    winEl.querySelector(".finder-search-input").addEventListener("input", (e) => {
      this.searchQuery = e.target.value;
      this.smartFilter = null;
      this.render();
    });

    winEl.querySelectorAll("[data-sidebar-path]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.smartFilter = null;
        this.searchQuery = "";
        const searchEl = winEl.querySelector(".finder-search-input");
        if (searchEl) searchEl.value = "";
        this.navigateTo(btn.dataset.sidebarPath);
      });
    });

    winEl.querySelectorAll("[data-smart-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.smartFilter = btn.dataset.smartFilter;
        this.searchQuery = "";
        const searchEl = winEl.querySelector(".finder-search-input");
        if (searchEl) searchEl.value = "";
        this.render();
      });
    });
  }

  navigateTo(path, pushHistory = true) {
    const node = getNodeByPath(path);
    if (!node) return;
    if (node.type === "file") {
      if (this.onOpenFile) this.onOpenFile(node);
      return;
    }

    this.smartFilter = null;
    this.currentPath = node.path;
    this.selectedPath = null;

    if (pushHistory) {
      this.history = this.history.slice(0, this.historyIndex + 1);
      if (this.history[this.history.length - 1] !== node.path) {
        this.history.push(node.path);
        this.historyIndex = this.history.length - 1;
      }
    }

    if (window.location.hash !== `#${node.path}`) {
      history.replaceState(null, "", `#${node.path}`);
    }

    this.wm.setWindowTitle(this.windowId, node.name);
    this.render();
  }

  goBack() {
    if (this.historyIndex > 0) {
      this.historyIndex -= 1;
      this.navigateTo(this.history[this.historyIndex], false);
    }
  }

  goForward() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex += 1;
      this.navigateTo(this.history[this.historyIndex], false);
    }
  }

  createNewFolderPrompt() {
    if (this.smartFilter || this.searchQuery.trim()) {
      this.smartFilter = null;
      this.searchQuery = "";
    }
    const created = createFolder(this.currentPath, "Untitled Folder");
    this.selectedPath = created.path;
    this.inlineRenameNew = created.path;
    this.render();
  }

  toggleViewOptions() {
    this.showViewOptions = !this.showViewOptions;
    const rec = this.wm.windows.get(this.windowId);
    if (rec) {
      const panel = rec.el.querySelector(".finder-view-options");
      if (panel) panel.hidden = !this.showViewOptions;
    }
  }

  setViewMode(mode) {
    this.viewMode = mode;
    const rec = this.wm.windows.get(this.windowId);
    if (rec) {
      rec.el.querySelectorAll("[data-finder-view]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.finderView === mode);
      });
    }
    this.render();
  }

  #getActiveItems() {
    if (this.searchQuery.trim()) {
      return searchVfs(this.searchQuery);
    }
    if (this.smartFilter === "films") {
      return getAllNodes().filter((n) => n.type === "file" && n.category === "film");
    }
    if (this.smartFilter === "docs") {
      return getAllNodes().filter((n) => n.type === "file" && n.category === "document");
    }
    if (this.smartFilter === "music") {
      return getAllNodes().filter((n) => n.type === "file" && n.category === "music");
    }
    return listDirectory(this.currentPath);
  }

  render() {
    const rec = this.wm.windows.get(this.windowId);
    if (!rec) return;
    const winEl = rec.el;

    const backBtn = winEl.querySelector('[data-finder-nav="back"]');
    const fwdBtn = winEl.querySelector('[data-finder-nav="forward"]');
    if (backBtn) backBtn.disabled = this.historyIndex <= 0;
    if (fwdBtn) fwdBtn.disabled = this.historyIndex >= this.history.length - 1;

    winEl.querySelectorAll("[data-sidebar-path]").forEach((btn) => {
      const isMatch = !this.smartFilter && !this.searchQuery.trim() && btn.dataset.sidebarPath === this.currentPath;
      btn.classList.toggle("is-active", isMatch);
    });
    winEl.querySelectorAll("[data-smart-filter]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.smartFilter === this.smartFilter);
    });

    this.#renderBreadcrumbs(winEl);

    const items = this.#getActiveItems();
    const contentEl = winEl.querySelector(".finder-content");
    const statusCountEl = winEl.querySelector(".finder-status-count");
    if (statusCountEl) {
      statusCountEl.textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;
    }

    if (items.length === 0) {
      contentEl.innerHTML = `<p style="color:#5c6573;text-align:center;margin-top:42px;">No matching items found in portfolio.</p>`;
      return;
    }

    if (this.viewMode === "list") {
      this.#renderListView(contentEl, items);
    } else if (this.viewMode === "columns") {
      this.#renderColumnsView(contentEl);
    } else if (this.viewMode === "coverflow") {
      this.#renderCoverFlow(contentEl, items);
    } else {
      this.#renderIconsView(contentEl, items);
    }
  }

  #renderBreadcrumbs(winEl) {
    const crumbsEl = winEl.querySelector(".finder-breadcrumbs");
    if (!crumbsEl) return;
    crumbsEl.hidden = !this.showPathBar;
    if (!this.showPathBar) return;

    if (this.searchQuery.trim()) {
      crumbsEl.innerHTML = `<span>Search Results for “${this.#escape(this.searchQuery)}”</span>`;
      return;
    }
    if (this.smartFilter) {
      const labels = {
        films: "Smart Search: All Films",
        docs: "Smart Search: All Documents",
        music: "Smart Search: Music & Lyrics"
      };
      crumbsEl.innerHTML = `<span>${labels[this.smartFilter] || "Smart Search"}</span>`;
      return;
    }

    const parts = this.currentPath.split("/").filter(Boolean);
    let html = `<button type="button" class="crumb-btn" data-crumb="/">Hashibur Reza Kallol</button>`;
    let running = "";
    parts.forEach((seg) => {
      running += `/${seg}`;
      html += `<span>›</span><button type="button" class="crumb-btn" data-crumb="${running}">${seg}</button>`;
    });

    crumbsEl.innerHTML = html;
    crumbsEl.querySelectorAll("[data-crumb]").forEach((btn) => {
      btn.addEventListener("click", () => this.navigateTo(btn.dataset.crumb));
    });
  }

  #openNode(node) {
    if (node.type === "folder") {
      this.navigateTo(node.path);
    } else if (this.onOpenFile) {
      history.replaceState(null, "", `#${node.path}`);
      this.onOpenFile(node);
    }
  }

  #makeDraggable(el, node) {
    el.setAttribute("draggable", "true");
    el.addEventListener("dragstart", (e) => {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/vfs-path", node.path);
      e.dataTransfer.setData("text/plain", node.path);
    });
  }

  #renderIconsView(container, items) {
    const grid = document.createElement("div");
    grid.className = "finder-grid";
    const px = this.iconSize === "small" ? 38 : this.iconSize === "large" ? 66 : 52;

    items.forEach((node) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "finder-icon-item";
      if (this.selectedPath === node.path) btn.classList.add("is-selected");

      const countBadge =
        node.type === "folder" && Array.isArray(node.children)
          ? `<span class="badge-archive" style="font-size:10px;padding:1px 6px;">${node.children.length}</span>`
          : "";

      btn.innerHTML = `
        <img src="${getIconForNode(node)}" alt="" style="width:${px}px;height:${px}px;" />
        <span class="finder-icon-label">${this.#escape(node.name)}</span>
        ${countBadge}
      `;
      btn.dataset.vfsPath = node.path;

      this.#makeDraggable(btn, node);
      btn.addEventListener("click", () => {
        this.selectedPath = node.path;
        this.#openNode(node);
      });
      grid.appendChild(btn);
    });

    if (this.inlineRenameNew) {
      const targetPath = this.inlineRenameNew;
      this.inlineRenameNew = false;
      const targetBtn = Array.from(grid.children).find((el) => el.dataset.vfsPath === targetPath);
      const labelEl = targetBtn?.querySelector(".finder-icon-label");
      if (labelEl) {
        const input = document.createElement("input");
        input.type = "text";
        input.value = labelEl.textContent;
        input.style.cssText = "width:96px;font-size:11.5px;text-align:center;border:1px solid #2e77d0;border-radius:3px;padding:1px 4px;";
        labelEl.replaceWith(input);
        input.focus();
        input.select();
        const commit = () => {
          const nextName = input.value.trim();
          const node = getNodeByPath(targetPath);
          if (node && nextName && nextName !== node.name) {
            const parent = getNodeByPath(this.currentPath);
            const dup = parent?.children?.some((c) => c.path !== node.path && c.name.toLowerCase() === nextName.toLowerCase());
            if (!dup) {
              node.name = nextName;
              node.path = this.currentPath === "/" ? `/${nextName}` : `${this.currentPath}/${nextName}`;
              this.selectedPath = node.path;
              // Persist rename
              import("../vfs.js").then((m) => m.saveVfs());
            }
          }
          this.render();
        };
        input.addEventListener("click", (e) => e.stopPropagation());
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          } else if (e.key === "Escape") {
            this.render();
          }
        });
        input.addEventListener("blur", commit);
      }
    }

    container.innerHTML = "";
    container.appendChild(grid);
  }

  #renderListView(container, items) {
    const table = document.createElement("table");
    table.className = "finder-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>Name</th>
          <th>Date Modified</th>
          <th>Kind</th>
          <th>Year / Status</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector("tbody");
    items.forEach((node) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="finder-list-name">
            <img src="${getIconForNode(node)}" alt="" />
            <span>${this.#escape(node.name)}</span>
          </div>
        </td>
        <td>${this.#escape(node.modified || "Dec 19, 2026")}</td>
        <td>${this.#escape(node.kind || "Item")}</td>
        <td>${this.#escape(node.year || node.status || "—")}</td>
      `;
      tr.dataset.vfsPath = node.path;
      this.#makeDraggable(tr, node);
      tr.addEventListener("click", () => this.#openNode(node));
      tbody.appendChild(tr);
    });

    container.innerHTML = "";
    container.appendChild(table);
  }

  #renderColumnsView(container) {
    const colWrap = document.createElement("div");
    colWrap.className = "finder-columns";

    const rootItems = listDirectory("/");
    const col1 = document.createElement("div");
    col1.className = "finder-column";
    rootItems.forEach((node) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "finder-column-item";
      if (this.currentPath === node.path || this.currentPath.startsWith(`${node.path}/`)) {
        btn.classList.add("is-selected");
      }
      btn.innerHTML = `
        <span class="finder-column-item-left">
          <img src="${getIconForNode(node)}" alt="" />
          <span>${this.#escape(node.name)}</span>
        </span>
        <span>${node.type === "folder" ? "▸" : ""}</span>
      `;
      btn.dataset.vfsPath = node.path;
      this.#makeDraggable(btn, node);
      btn.addEventListener("click", () => this.#openNode(node));
      col1.appendChild(btn);
    });
    colWrap.appendChild(col1);

    if (this.currentPath !== "/") {
      const subItems = listDirectory(this.currentPath);
      const col2 = document.createElement("div");
      col2.className = "finder-column";
      subItems.forEach((node) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "finder-column-item";
        btn.innerHTML = `
          <span class="finder-column-item-left">
            <img src="${getIconForNode(node)}" alt="" />
            <span>${this.#escape(node.name)}</span>
          </span>
        `;
        btn.dataset.vfsPath = node.path;
      this.#makeDraggable(btn, node);
      btn.addEventListener("click", () => this.#openNode(node));
        col2.appendChild(btn);
      });
      colWrap.appendChild(col2);
    }

    container.innerHTML = "";
    container.appendChild(colWrap);
  }

  #renderCoverFlow(container, items) {
    const stage = document.createElement("div");
    stage.className = "coverflow-stage";

    const carousel = document.createElement("div");
    carousel.className = "coverflow-carousel";

    items.forEach((node) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "coverflow-card";
      card.innerHTML = `
        <img src="${getIconForNode(node)}" alt="" />
        <strong style="font-size:12px;">${this.#escape(node.name)}</strong>
        <span style="font-size:10.5px;opacity:0.75;">${this.#escape(node.year || node.kind)}</span>
      `;
      card.addEventListener("click", () => this.#openNode(node));
      carousel.appendChild(card);
    });

    stage.appendChild(carousel);

    const listHint = document.createElement("div");
    listHint.style.fontSize = "12px";
    listHint.style.color = "#4b5563";
    listHint.textContent = "Cover Flow: Click any card above to open the folder or inspect the dossier in Preview.";
    stage.appendChild(listHint);

    container.innerHTML = "";
    container.appendChild(stage);
  }

  #escape(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
}
