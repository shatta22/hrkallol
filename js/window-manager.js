/**
 * Window Manager for Mac OS X Leopard Portfolio
 * Handles window creation, drag, resize, focus/z-index, close, minimize, zoom, and mobile switching.
 */

const BASE_Z = 100;

export class WindowManager {
  constructor({ layerEl, onFocusApp, onMinimizeChange, onCloseWindow }) {
    this.layerEl = layerEl;
    this.onFocusApp = onFocusApp;
    this.onMinimizeChange = onMinimizeChange;
    this.onCloseWindow = onCloseWindow;
    this.windows = new Map();
    this.zCounter = BASE_Z;
    this.activeWindowId = null;
  }

  isMobile() {
    return window.matchMedia("(max-width: 768px)").matches;
  }

  registerWindow({
    id,
    appId,
    title,
    icon,
    width = 760,
    height = 490,
    x = 120,
    y = 48,
    toolbarHTML = "",
    bodyHTML = "",
    statusHTML = ""
  }) {
    if (this.windows.has(id)) {
      const existing = this.windows.get(id);
      this.restoreWindow(id);
      this.focusWindow(id);
      return existing;
    }

    const winEl = document.createElement("article");
    winEl.className = "leopard-window";
    winEl.dataset.windowId = id;
    winEl.dataset.appId = appId;
    winEl.style.width = `${width}px`;
    winEl.style.height = `${height}px`;
    winEl.style.left = `${x}px`;
    winEl.style.top = `${y}px`;
    winEl.setAttribute("role", "dialog");
    winEl.setAttribute("aria-label", title);

    winEl.innerHTML = `
      <header class="window-titlebar">
        <div class="window-title-row">
          <div class="traffic-lights">
            <button type="button" class="traffic-btn traffic-close" aria-label="Close window" title="Close">×</button>
            <button type="button" class="traffic-btn traffic-minimize" aria-label="Minimize window" title="Minimize">−</button>
            <button type="button" class="traffic-btn traffic-zoom" aria-label="Zoom window" title="Zoom">+</button>
          </div>
          <div class="window-title">
            <img src="${icon}" alt="" />
            <span class="window-title-text">${title}</span>
          </div>
        </div>
        <div class="window-toolbar">${toolbarHTML}</div>
      </header>
      <div class="window-body">${bodyHTML}</div>
      <footer class="window-statusbar">${statusHTML}</footer>
      <div class="window-resize-handle" aria-hidden="true"></div>
    `;

    this.layerEl.appendChild(winEl);

    const record = {
      id,
      appId,
      title,
      icon,
      el: winEl,
      isMinimized: false,
      isZoomed: false,
      savedRect: null
    };
    this.windows.set(id, record);

    this.#bindWindowEvents(record);
    this.focusWindow(id);
    return record;
  }

  #bindWindowEvents(record) {
    const { el, id } = record;
    const titleRow = el.querySelector(".window-title-row");
    const closeBtn = el.querySelector(".traffic-close");
    const minBtn = el.querySelector(".traffic-minimize");
    const zoomBtn = el.querySelector(".traffic-zoom");
    const resizeHandle = el.querySelector(".window-resize-handle");

    el.addEventListener("mousedown", () => this.focusWindow(id));

    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.closeWindow(id);
    });

    minBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.minimizeWindow(id);
    });

    zoomBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.toggleZoom(id);
    });

    // Dragging (desktop only)
    titleRow.addEventListener("mousedown", (e) => {
      if (this.isMobile() || e.target.closest(".traffic-btn")) return;
      e.preventDefault();
      this.focusWindow(id);

      const startX = e.clientX;
      const startY = e.clientY;
      const startLeft = el.offsetLeft;
      const startTop = el.offsetTop;

      const onMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        const maxLeft = Math.max(0, this.layerEl.clientWidth - 120);
        const maxTop = Math.max(0, this.layerEl.clientHeight - 80);
        const nextLeft = Math.min(maxLeft, Math.max(-el.offsetWidth + 120, startLeft + dx));
        const nextTop = Math.min(maxTop, Math.max(0, startTop + dy));
        el.style.left = `${nextLeft}px`;
        el.style.top = `${nextTop}px`;
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });

    // Resizing (desktop only)
    resizeHandle.addEventListener("mousedown", (e) => {
      if (this.isMobile()) return;
      e.preventDefault();
      e.stopPropagation();
      this.focusWindow(id);

      const startX = e.clientX;
      const startY = e.clientY;
      const startW = el.offsetWidth;
      const startH = el.offsetHeight;

      const onMove = (moveEvent) => {
        const nextW = Math.max(360, startW + (moveEvent.clientX - startX));
        const nextH = Math.max(250, startH + (moveEvent.clientY - startY));
        el.style.width = `${nextW}px`;
        el.style.height = `${nextH}px`;
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
  }

  focusWindow(id) {
    const target = this.windows.get(id);
    if (!target) return;

    this.zCounter += 1;
    target.el.style.zIndex = String(this.zCounter);
    this.activeWindowId = id;

    for (const [winId, rec] of this.windows.entries()) {
      rec.el.classList.toggle("is-focused", winId === id);
      rec.el.classList.toggle("is-mobile-active", winId === id);
    }

    if (this.onFocusApp) {
      this.onFocusApp(target.appId, target);
    }
  }

  focusApp(appId) {
    for (const rec of this.windows.values()) {
      if (rec.appId === appId) {
        this.restoreWindow(rec.id);
        this.focusWindow(rec.id);
        return true;
      }
    }
    return false;
  }

  setWindowTitle(id, newTitle) {
    const rec = this.windows.get(id);
    if (!rec) return;
    rec.title = newTitle;
    const titleEl = rec.el.querySelector(".window-title-text");
    if (titleEl) titleEl.textContent = newTitle;
    rec.el.setAttribute("aria-label", newTitle);
  }

  closeWindow(id) {
    const rec = this.windows.get(id);
    if (!rec) return;
    rec.el.remove();
    this.windows.delete(id);

    if (this.activeWindowId === id) {
      this.activeWindowId = null;
      const remaining = Array.from(this.windows.values()).filter((w) => !w.isMinimized);
      if (remaining.length > 0) {
        this.focusWindow(remaining[remaining.length - 1].id);
      }
    }

    if (this.onMinimizeChange) this.onMinimizeChange(this.getMinimizedWindows());
    if (this.onCloseWindow) this.onCloseWindow(rec.appId, id);
  }

  minimizeWindow(id) {
    const rec = this.windows.get(id);
    if (!rec) return;
    rec.isMinimized = true;
    rec.el.classList.add("is-minimized");
    if (this.onMinimizeChange) this.onMinimizeChange(this.getMinimizedWindows());
  }

  restoreWindow(id) {
    const rec = this.windows.get(id);
    if (!rec) return;
    rec.isMinimized = false;
    rec.el.classList.remove("is-minimized");
    if (this.onMinimizeChange) this.onMinimizeChange(this.getMinimizedWindows());
    this.focusWindow(id);
  }

  toggleZoom(id) {
    const rec = this.windows.get(id);
    if (!rec || this.isMobile()) return;
    const { el } = rec;

    if (!rec.isZoomed) {
      rec.savedRect = {
        left: el.style.left,
        top: el.style.top,
        width: el.style.width,
        height: el.style.height
      };
      el.style.left = "14px";
      el.style.top = "10px";
      el.style.width = `${Math.max(420, this.layerEl.clientWidth - 28)}px`;
      el.style.height = `${Math.max(300, this.layerEl.clientHeight - 96)}px`;
      rec.isZoomed = true;
    } else if (rec.savedRect) {
      el.style.left = rec.savedRect.left;
      el.style.top = rec.savedRect.top;
      el.style.width = rec.savedRect.width;
      el.style.height = rec.savedRect.height;
      rec.isZoomed = false;
    }
  }

  bringAllToFront() {
    for (const rec of this.windows.values()) {
      if (rec.isMinimized) {
        rec.isMinimized = false;
        rec.el.classList.remove("is-minimized");
      }
      this.zCounter += 1;
      rec.el.style.zIndex = String(this.zCounter);
    }
    if (this.onMinimizeChange) this.onMinimizeChange(this.getMinimizedWindows());
  }

  getMinimizedWindows() {
    return Array.from(this.windows.values()).filter((w) => w.isMinimized);
  }

  hasOpenApp(appId) {
    for (const rec of this.windows.values()) {
      if (rec.appId === appId) return true;
    }
    return false;
  }
}
