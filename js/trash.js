import { VFS_ROOT, getIconForNode, getNodeByPath, saveVfs } from "./vfs.js";
import { soundFX } from "./sound.js";

const TRASH_STORAGE_KEY = "hrk_leopard_trash_v1";

/**
 * Trash & Bin Controller
 * Manages virtual Trash state, drag-to-trash drops, Restore, Delete Permanently,
 * Empty Trash (with confirmation), and Undo support.
 */
export class TrashController {
  constructor({ windowManager, dockTrashBtn, dockTrashBadge, onVfsChanged, onToast }) {
    this.wm = windowManager;
    this.dockTrashBtn = dockTrashBtn;
    this.dockTrashBadge = dockTrashBadge;
    this.onVfsChanged = onVfsChanged;
    this.onToast = onToast;
    this.windowId = "trash-main";
    this.items = this.#load();
    this.undoStack = [];
    this.confirmEmpty = false;

    this.#bindDockDrop();
    this.updateBadge();
  }

  #load() {
    try {
      const raw = localStorage.getItem(TRASH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore malformed storage
    }
    return [];
  }

  #save() {
    try {
      localStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // Ignore quota errors
    }
    this.updateBadge();
  }

  updateBadge() {
    if (!this.dockTrashBadge) return;
    const count = this.items.length;
    this.dockTrashBadge.hidden = count === 0;
    this.dockTrashBadge.textContent = String(count);
  }

  #bindDockDrop() {
    if (!this.dockTrashBtn) return;

    this.dockTrashBtn.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      this.dockTrashBtn.classList.add("is-drag-over");
    });

    this.dockTrashBtn.addEventListener("dragleave", () => {
      this.dockTrashBtn.classList.remove("is-drag-over");
    });

    this.dockTrashBtn.addEventListener("drop", (e) => {
      e.preventDefault();
      this.dockTrashBtn.classList.remove("is-drag-over");
      const path = e.dataTransfer.getData("text/vfs-path") || e.dataTransfer.getData("text/plain");
      if (path) {
        this.moveToTrash(path);
      }
    });
  }

  moveToTrash(path) {
    if (!path || path === "/") {
      if (this.onToast) this.onToast("Macintosh HD cannot be moved to Trash.");
      return false;
    }

    const parentPath = path.slice(0, path.lastIndexOf("/")) || "/";
    const parent = getNodeByPath(parentPath);
    if (!parent || !Array.isArray(parent.children)) return false;

    const idx = parent.children.findIndex((c) => c.path === path);
    if (idx < 0) return false;

    const [removed] = parent.children.splice(idx, 1);
    const entry = {
      id: `${removed.id}-${Date.now()}`,
      node: removed,
      parentPath,
      trashedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    this.items.push(entry);
    this.undoStack.push({ type: "trash", entryId: entry.id });
    saveVfs(VFS_ROOT);
    this.#save();
    this.render();
    soundFX.trash();
    if (this.onVfsChanged) this.onVfsChanged();
    if (this.onToast) this.onToast(`Moved “${removed.name}” to Trash (⌘Z to Undo)`);
    return true;
  }

  restoreItem(entryId) {
    const idx = this.items.findIndex((i) => i.id === entryId);
    if (idx < 0) return false;

    const [entry] = this.items.splice(idx, 1);
    const parent = getNodeByPath(entry.parentPath) || VFS_ROOT;
    if (!parent.children) parent.children = [];
    parent.children.push(entry.node);

    saveVfs(VFS_ROOT);
    this.#save();
    this.render();
    soundFX.trash();
    if (this.onVfsChanged) this.onVfsChanged();
    if (this.onToast) this.onToast(`Restored “${entry.node.name}”`);
    return true;
  }

  undoLast() {
    const last = this.undoStack.pop();
    if (!last || last.type !== "trash") {
      if (this.onToast) this.onToast("Nothing to undo.");
      return false;
    }
    return this.restoreItem(last.entryId);
  }

  deletePermanently(entryId) {
    const idx = this.items.findIndex((i) => i.id === entryId);
    if (idx < 0) return;
    const [removed] = this.items.splice(idx, 1);
    this.#save();
    this.render();
    if (this.onToast) this.onToast(`Permanently deleted “${removed.node.name}”`);
  }

  emptyTrash() {
    this.items = [];
    this.undoStack = [];
    this.confirmEmpty = false;
    soundFX.trash();
    this.#save();
    this.render();
    if (this.onToast) this.onToast("Trash emptied.");
  }

  open() {
    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      this.render();
      return;
    }

    const toolbarHTML = `
      <div class="aqua-btn-group">
        <button type="button" class="aqua-btn" data-trash-undo>Undo</button>
        <button type="button" class="aqua-btn" data-trash-empty>Empty Trash</button>
      </div>
      <span class="trash-toolbar-note" style="font-size:11.5px;color:#3d4450;">Drag items onto Dock Trash to remove</span>
    `;

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(540, Math.max(360, layerW - 120));
    const x = Math.max(24, Math.round((layerW - width) / 2));

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "trash",
      title: "Trash",
      icon: "./assets/icons/trash.svg",
      width,
      height: 360,
      x,
      y: 100,
      toolbarHTML,
      bodyHTML: `<div class="trash-body" style="flex:1;overflow-y:auto;padding:16px;"></div>`,
      statusHTML: `<span class="trash-status-count">0 items</span><span>Macintosh HD</span>`
    });

    this.#bindWindowEvents(rec.el);
    this.render();
  }

  #bindWindowEvents(winEl) {
    winEl.querySelector("[data-trash-undo]").addEventListener("click", () => this.undoLast());
    winEl.querySelector("[data-trash-empty]").addEventListener("click", () => {
      if (this.items.length === 0) return;
      this.confirmEmpty = !this.confirmEmpty;
      this.render();
    });
  }

  render() {
    const rec = this.wm.windows.get(this.windowId);
    if (!rec) return;
    const winEl = rec.el;
    const bodyEl = winEl.querySelector(".trash-body");
    const countEl = winEl.querySelector(".trash-status-count");

    if (countEl) {
      countEl.textContent = `${this.items.length} item${this.items.length === 1 ? "" : "s"}`;
    }

    if (this.items.length === 0) {
      bodyEl.innerHTML = `
        <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#4f5866;padding:24px;">
          <img src="./assets/icons/trash.svg" alt="" width="64" height="64" style="margin-bottom:10px;opacity:0.85;" />
          <strong style="font-size:14px;color:#1e232a;">Trash is Empty</strong>
          <p style="margin:6px 0 0;font-size:12px;">Drag any folder or file from Finder onto the Trash icon in the Dock.</p>
        </div>
      `;
      return;
    }

    const confirmBanner = this.confirmEmpty
      ? `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:12px;border-radius:6px;background:#fdeaea;border:1px solid #e6a1a1;color:#851f1f;font-size:12px;">
          <span>Permanently delete all ${this.items.length} item(s) in Trash?</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="aqua-btn" data-trash-cancel-empty>Cancel</button>
            <button type="button" class="aqua-primary-btn" style="background:linear-gradient(180deg,#f06b65,#c72c25);border-color:#961a14;" data-trash-confirm-empty>Empty Now</button>
          </div>
        </div>
      `
      : "";

    const rows = this.items
      .map(
        (entry) => `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border-bottom:1px solid #edf0f5;">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <img src="${getIconForNode(entry.node)}" alt="" width="24" height="24" />
            <div style="min-width:0;">
              <div style="font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${entry.node.name}</div>
              <div style="font-size:11px;color:#5c6573;">From ${entry.parentPath} • ${entry.trashedAt}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button type="button" class="aqua-btn" data-trash-restore="${entry.id}">Restore</button>
            <button type="button" class="aqua-btn" data-trash-delete="${entry.id}">Delete</button>
          </div>
        </div>
      `
      )
      .join("");

    bodyEl.innerHTML = `${confirmBanner}<div>${rows}</div>`;

    bodyEl.querySelector("[data-trash-cancel-empty]")?.addEventListener("click", () => {
      this.confirmEmpty = false;
      this.render();
    });
    bodyEl.querySelector("[data-trash-confirm-empty]")?.addEventListener("click", () => this.emptyTrash());
    bodyEl.querySelectorAll("[data-trash-restore]").forEach((btn) => {
      btn.addEventListener("click", () => this.restoreItem(btn.dataset.trashRestore));
    });
    bodyEl.querySelectorAll("[data-trash-delete]").forEach((btn) => {
      btn.addEventListener("click", () => this.deletePermanently(btn.dataset.trashDelete));
    });
  }
}
