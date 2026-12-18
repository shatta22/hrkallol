import { getIconForNode, getNodeByPath, updateNodeMeta } from "../vfs.js";

/**
 * Complete Get Info Inspector Window
 * Works on folders, files, films, tracks, and Desktop icons (Macintosh HD).
 */
export class GetInfoApp {
  constructor({ windowManager, onOpenNode, onMoveToTrash, onVfsChanged, onToast }) {
    this.wm = windowManager;
    this.onOpenNode = onOpenNode;
    this.onMoveToTrash = onMoveToTrash;
    this.onVfsChanged = onVfsChanged;
    this.onToast = onToast;
    this.windowId = "get-info-inspector";
    this.currentPath = "/";
  }

  open(path = "/") {
    const node = getNodeByPath(path) || getNodeByPath("/");
    if (!node) return;
    this.currentPath = node.path;

    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      this.render();
      return;
    }

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(390, Math.max(320, layerW - 40));
    const x = Math.max(16, Math.round((layerW - width) / 2) + 80);

    this.wm.registerWindow({
      id: this.windowId,
      appId: "finder",
      title: `${node.name} Info`,
      icon: getIconForNode(node),
      width,
      height: 480,
      x,
      y: 62,
      toolbarHTML: `<span style="font-size:11.5px;color:#3d4450;">Inspector</span>`,
      bodyHTML: `<div class="get-info-modal-body" style="flex:1;overflow-y:auto;padding:16px;background:#f4f6f9;"></div>`,
      statusHTML: `<span class="gi-status-path">${node.path}</span><span>Archival Inspector</span>`
    });

    this.render();
  }

  render() {
    const rec = this.wm.windows.get(this.windowId);
    if (!rec) return;
    const node = getNodeByPath(this.currentPath);
    if (!node) return;

    this.wm.setWindowTitle(this.windowId, `${node.name} Info`);
    const bodyEl = rec.el.querySelector(".get-info-modal-body");
    const statusPath = rec.el.querySelector(".gi-status-path");
    if (statusPath) statusPath.textContent = node.path;

    const countOrYear =
      node.type === "folder"
        ? `${(node.children || []).length} item(s)`
        : node.year || "Archive";

    const tagsVal = Array.isArray(node.tags) ? node.tags.join(", ") : "";
    const isRoot = node.path === "/";

    bodyEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid #d5dce6;margin-bottom:12px;">
        <img src="${isRoot ? "./assets/icons/hd.svg" : getIconForNode(node)}" alt="" width="44" height="44" />
        <div style="min-width:0;">
          <strong style="font-size:15px;display:block;word-break:break-word;">${this.#escape(node.name)}</strong>
          <span style="font-size:11.5px;color:#545e6e;">${this.#escape(node.kind || (node.type === "folder" ? "Folder" : "File"))}</span>
        </div>
      </div>

      <div style="background:#ffffff;border:1px solid #d5dce6;border-radius:6px;padding:10px 12px;font-size:12px;display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
        <div><strong>Where:</strong> Macintosh HD${this.#escape(node.path)}</div>
        <div><strong>${node.type === "folder" ? "Contents:" : "Year / Duration:"}</strong> ${this.#escape(countOrYear)}</div>
        ${node.role ? `<div><strong>Credits / Role:</strong> ${this.#escape(node.role)}</div>` : ""}
        ${node.status ? `<div><strong>Status:</strong> ${this.#escape(node.status)}</div>` : ""}
        <div><strong>Modified:</strong> ${this.#escape(node.modified || "Dec 19, 2026")}</div>
      </div>

      <form id="gi-meta-form" style="display:flex;flex-direction:column;gap:10px;">
        <div class="editor-row">
          <label for="gi-tags">Tags (comma-separated)</label>
          <input id="gi-tags" type="text" value="${this.#escape(tagsVal)}" placeholder="cinema, poetry, archive" />
        </div>
        <div class="editor-row">
          <label for="gi-notes">Notes</label>
          <textarea id="gi-notes" rows="3" placeholder="Add archival notes...">${this.#escape(node.notes || "")}</textarea>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
          <button type="submit" class="aqua-primary-btn">Save Notes</button>
          <button type="button" class="aqua-btn" data-gi-open>Open</button>
          ${!isRoot ? `<button type="button" class="aqua-btn" data-gi-trash>Move to Trash</button>` : ""}
        </div>
      </form>
    `;

    bodyEl.querySelector("#gi-meta-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const notes = bodyEl.querySelector("#gi-notes").value;
      const tags = bodyEl
        .querySelector("#gi-tags")
        .value.split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      updateNodeMeta(node.path, { notes, tags });
      if (this.onVfsChanged) this.onVfsChanged();
      if (this.onToast) this.onToast(`Saved info for “${node.name}”`);
    });

    bodyEl.querySelector("[data-gi-open]")?.addEventListener("click", () => {
      if (this.onOpenNode) this.onOpenNode(node);
    });

    bodyEl.querySelector("[data-gi-trash]")?.addEventListener("click", () => {
      if (this.onMoveToTrash && this.onMoveToTrash(node.path)) {
        this.wm.closeWindow(this.windowId);
      }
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
