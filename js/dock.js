import { soundFX } from "./sound.js";

/**
 * Reflective 3D Dock Controller
 * Handles hover magnification, click bounce animation, running dots, app launch, and minimized window restore.
 */

export class DockController {
  constructor({ dockEl, minimizedTrayEl, onLaunchApp, onRestoreWindow }) {
    this.dockEl = dockEl;
    this.minimizedTrayEl = minimizedTrayEl;
    this.onLaunchApp = onLaunchApp;
    this.onRestoreWindow = onRestoreWindow;

    this.#bindEvents();
  }

  #bindEvents() {
    const items = Array.from(this.dockEl.querySelectorAll(".dock-item"));

    items.forEach((item) => {
      item.addEventListener("click", () => {
        const appId = item.dataset.app;
        soundFX.open();
        this.bounce(appId);
        if (this.onLaunchApp) {
          this.onLaunchApp(appId);
        }
      });
    });

    // Proximity magnification across Dock items
    this.dockEl.addEventListener("mousemove", (e) => {
      const allItems = Array.from(this.dockEl.querySelectorAll(".dock-item"));
      allItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const distance = Math.abs(e.clientX - center);
        const maxDist = 115;
        const factor = Math.max(0, 1 - distance / maxDist);
        const scale = 1 + factor * 0.42;
        const lift = factor * -10;
        item.style.transform = `translateY(${lift.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      });
    });

    this.dockEl.addEventListener("mouseleave", () => {
      const allItems = Array.from(this.dockEl.querySelectorAll(".dock-item"));
      allItems.forEach((item) => {
        item.style.transform = "";
      });
    });
  }

  bounce(appId) {
    const item = this.dockEl.querySelector(`.dock-item[data-app="${appId}"]`);
    if (!item) return;
    item.classList.remove("is-bouncing");
    // Force reflow so rapid clicks replay animation
    void item.offsetWidth;
    item.classList.add("is-bouncing");
    setTimeout(() => item.classList.remove("is-bouncing"), 700);
  }

  setRunning(appId, isRunning) {
    const item = this.dockEl.querySelector(`.dock-item[data-app="${appId}"]`);
    if (item) {
      item.classList.toggle("is-running", Boolean(isRunning));
    }
  }

  renderMinimizedWindows(minimizedList) {
    this.minimizedTrayEl.innerHTML = "";
    minimizedList.forEach((win) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dock-item dock-minimized-item";
      btn.title = `Restore ${win.title}`;
      btn.setAttribute("aria-label", `Restore ${win.title}`);
      btn.innerHTML = `
        <span class="dock-tooltip">${win.title}</span>
        <img src="${win.icon}" alt="" class="dock-icon" />
      `;
      btn.addEventListener("click", () => {
        if (this.onRestoreWindow) this.onRestoreWindow(win.id);
      });
      this.minimizedTrayEl.appendChild(btn);
    });
  }
}
