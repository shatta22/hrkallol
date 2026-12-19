import { getNodeByPath, searchVfs, getIconForNode } from "./vfs.js";

/**
 * iOS 4 (iPhone OS 4) Mobile Experience Controller
 * Active only on mobile viewports (<= 768px).
 * Provides iOS 4 Status Bar, SpringBoard Home Screen, Dock, and App Navigation Bar.
 */
export class MobileIOS4Controller {
  constructor({ onLaunchApp, onOpenFile, onOpenFolder, onOpenPreferences, onOpenEditor, onSleep }) {
    this.onLaunchApp = onLaunchApp;
    this.onOpenFile = onOpenFile;
    this.onOpenFolder = onOpenFolder;
    this.onOpenPreferences = onOpenPreferences;
    this.onOpenEditor = onOpenEditor;
    this.onSleep = onSleep;

    this.homeEl = document.getElementById("ios4-home-screen");
    this.windowLayerEl = document.getElementById("window-layer");
    this.navbarEl = document.getElementById("ios4-app-navbar");
    this.navTitleEl = document.getElementById("ios4-nav-title");
    this.clockEl = document.getElementById("ios4-clock");
    this.searchInputEl = document.getElementById("ios4-spotlight-input");
    this.searchResultsEl = document.getElementById("ios4-search-results");

    this.isMobileQuery = window.matchMedia("(max-width: 768px)");
    this.#init();
  }

  isMobile() {
    return this.isMobileQuery.matches;
  }

  #init() {
    this.#updateClock();
    setInterval(() => this.#updateClock(), 15000);

    document.getElementById("ios4-home-btn")?.addEventListener("click", () => this.showHome());
    document.getElementById("ios4-lock-btn")?.addEventListener("click", () => this.onSleep?.());

    // Bind SpringBoard & Dock icons
    document.querySelectorAll("[data-ios4-launch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.ios4Launch;
        const path = btn.dataset.ios4Path;

        if (target === "preferences") {
          this.showApp("Settings");
          this.onOpenPreferences?.();
        } else if (target === "editor") {
          this.showApp("Editor");
          this.onOpenEditor?.();
        } else if (target === "finder" && path) {
          this.showApp(btn.querySelector(".ios4-app-label")?.textContent || "Finder");
          this.onOpenFolder?.(path);
        } else if (target === "preview" && path) {
          const node = getNodeByPath(path);
          this.showApp("Preview");
          this.onOpenFile?.(node);
        } else {
          this.showApp(btn.querySelector(".ios4-app-label")?.textContent || target);
          this.onLaunchApp?.(target);
        }
      });
    });

    // iOS 4 Spotlight Search
    this.searchInputEl?.addEventListener("input", () => {
      const q = this.searchInputEl.value.trim();
      if (!q) {
        this.searchResultsEl.hidden = true;
        this.searchResultsEl.innerHTML = "";
        return;
      }

      const matches = searchVfs(q).slice(0, 6);
      this.searchResultsEl.hidden = false;
      this.searchResultsEl.innerHTML = "";

      if (matches.length === 0) {
        this.searchResultsEl.innerHTML = `<div style="padding:8px 12px;color:#d6deeb;font-size:12px;">No matches for “${q}”</div>`;
        return;
      }

      matches.forEach((node) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "spotlight-result-item";
        btn.style.color = "#1b212a";
        btn.innerHTML = `
          <img src="${getIconForNode(node)}" alt="" width="20" height="20" />
          <div>
            <div style="font-size:12px;font-weight:700;">${node.name}</div>
            <small>${node.path}</small>
          </div>
        `;
        btn.addEventListener("click", () => {
          this.searchInputEl.value = "";
          this.searchResultsEl.hidden = true;
          if (node.type === "folder") {
            this.showApp(node.name);
            this.onOpenFolder?.(node.path);
          } else {
            this.showApp(node.name);
            this.onOpenFile?.(node);
          }
        });
        this.searchResultsEl.appendChild(btn);
      });
    });

    // Show Home Screen by default on mobile boot
    if (this.isMobile()) {
      this.showHome();
    }

    this.isMobileQuery.addEventListener("change", (e) => {
      if (e.matches) {
        this.showHome();
      } else {
        if (this.homeEl) this.homeEl.hidden = true;
        if (this.navbarEl) this.navbarEl.hidden = true;
        if (this.windowLayerEl) this.windowLayerEl.hidden = false;
      }
    });
  }

  #updateClock() {
    if (!this.clockEl) return;
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    this.clockEl.textContent = `${h}:${m} ${ampm}`;
  }

  showHome() {
    if (!this.isMobile()) return;
    if (this.homeEl) this.homeEl.hidden = false;
    if (this.navbarEl) this.navbarEl.hidden = true;
    if (this.windowLayerEl) this.windowLayerEl.hidden = true;
  }

  showApp(title = "Portfolio") {
    if (!this.isMobile()) return;
    if (this.homeEl) this.homeEl.hidden = true;
    if (this.navbarEl) this.navbarEl.hidden = false;
    if (this.windowLayerEl) this.windowLayerEl.hidden = false;
    if (this.navTitleEl) this.navTitleEl.textContent = title;
  }
}
