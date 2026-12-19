import { getNodeByPath, searchVfs, getIconForNode } from "./vfs.js";
import { soundFX } from "./sound.js";

/**
 * iOS 4 (iPhone OS 4) Mobile Experience Controller
 * Active only on mobile viewports (<= 768px).
 * Includes Lock Screen (Slide to Unlock), real Battery/Network mirroring,
 * Control Center, Multi-Page SpringBoard, and App Navigation Bar.
 */
export class MobileIOS4Controller {
  constructor({ onLaunchApp, onOpenFile, onOpenFolder, onOpenPreferences, onOpenEditor, onSleep }) {
    this.onLaunchApp = onLaunchApp;
    this.onOpenFile = onOpenFile;
    this.onOpenFolder = onOpenFolder;
    this.onOpenPreferences = onOpenPreferences;
    this.onOpenEditor = onOpenEditor;
    this.onSleep = onSleep;

    this.statusBarEl = document.getElementById("ios4-status-bar");
    this.carrierEl = document.getElementById("ios4-carrier");
    this.clockEl = document.getElementById("ios4-clock");
    this.batteryPctEl = document.getElementById("ios4-battery-pct");
    this.batteryFillEl = document.getElementById("ios4-battery-fill");

    this.lockScreenEl = document.getElementById("ios4-lock-screen");
    this.lockTimeEl = document.getElementById("ios4-lock-time");
    this.lockDateEl = document.getElementById("ios4-lock-date");
    this.slideTrackEl = document.getElementById("ios4-slide-track");
    this.slideKnobEl = document.getElementById("ios4-slide-knob");

    this.ccEl = document.getElementById("ios4-control-center");
    this.ccNetworkEl = document.getElementById("ios4-cc-network");
    this.ccPowerEl = document.getElementById("ios4-cc-power");
    this.ccBrightnessEl = document.getElementById("ios4-cc-brightness");

    this.homeEl = document.getElementById("ios4-home-screen");
    this.pagesTrackEl = document.getElementById("ios4-pages-track");
    this.windowLayerEl = document.getElementById("window-layer");
    this.navbarEl = document.getElementById("ios4-app-navbar");
    this.navTitleEl = document.getElementById("ios4-nav-title");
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
    setInterval(() => this.#updateClock(), 10000);

    this.#bindTelemetry();
    this.#bindSlideToUnlock();
    this.#bindControlCenter();
    this.#bindPages();

    document.getElementById("ios4-home-btn")?.addEventListener("click", () => {
      soundFX.click();
      this.showHome();
    });
    document.getElementById("ios4-lock-btn")?.addEventListener("click", () => {
      soundFX.lock();
      this.showLockScreen();
    });
    document.getElementById("ios4-quick-unlock-btn")?.addEventListener("click", () => this.unlock());

    // Bind SpringBoard & Dock icons
    document.querySelectorAll("[data-ios4-launch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        soundFX.open();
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
        this.searchResultsEl.innerHTML = `<div style="padding:8px 12px;color:#1b212a;font-size:12px;">No matches for “${q}”</div>`;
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

    if (this.isMobile()) {
      this.showLockScreen();
    }

    this.isMobileQuery.addEventListener("change", (e) => {
      if (e.matches) {
        this.showLockScreen();
      } else {
        if (this.lockScreenEl) this.lockScreenEl.hidden = true;
        if (this.ccEl) this.ccEl.hidden = true;
        if (this.homeEl) this.homeEl.hidden = true;
        if (this.navbarEl) this.navbarEl.hidden = true;
        if (this.windowLayerEl) this.windowLayerEl.hidden = false;
      }
    });
  }

  #bindTelemetry() {
    const updateNetwork = () => {
      const online = navigator.onLine;
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const label = !online ? "No Service" : conn?.effectiveType ? conn.effectiveType.toUpperCase() : "Wi-Fi";
      if (this.carrierEl) this.carrierEl.textContent = label;
      if (this.ccNetworkEl) this.ccNetworkEl.textContent = `Network: ${online ? label : "Offline"}`;
    };
    updateNetwork();
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    navigator.connection?.addEventListener?.("change", updateNetwork);

    if (typeof navigator.getBattery === "function") {
      navigator.getBattery().then((battery) => {
        const updateBat = () => {
          const pct = Math.round(battery.level * 100);
          if (this.batteryPctEl) this.batteryPctEl.textContent = `${pct}%`;
          if (this.batteryFillEl) {
            this.batteryFillEl.style.width = `${pct}%`;
            this.batteryFillEl.style.background =
              pct <= 20
                ? "linear-gradient(180deg, #ff7a70, #d9261c)"
                : "linear-gradient(180deg, #b6f59e, #54c93a)";
          }
          if (this.ccPowerEl) {
            this.ccPowerEl.textContent = `Battery: ${pct}%${battery.charging ? " (Charging)" : ""}`;
          }
        };
        updateBat();
        battery.addEventListener("levelchange", updateBat);
        battery.addEventListener("chargingchange", updateBat);
      }).catch(() => {});
    } else if (this.ccPowerEl) {
      this.ccPowerEl.textContent = "Battery: Browser Restricted";
    }
  }

  #bindSlideToUnlock() {
    if (!this.slideTrackEl || !this.slideKnobEl) return;
    let dragging = false;
    let startX = 0;
    let currentOffset = 0;

    const getMaxOffset = () => Math.max(40, this.slideTrackEl.clientWidth - this.slideKnobEl.offsetWidth - 8);

    const onStart = (clientX) => {
      dragging = true;
      startX = clientX - currentOffset;
      this.slideKnobEl.style.transition = "none";
    };

    const onMove = (clientX) => {
      if (!dragging) return;
      const max = getMaxOffset();
      currentOffset = Math.min(max, Math.max(0, clientX - startX));
      this.slideKnobEl.style.transform = `translateX(${currentOffset}px)`;
      if (currentOffset >= max * 0.84) {
        dragging = false;
        this.unlock();
      }
    };

    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      currentOffset = 0;
      this.slideKnobEl.style.transition = "transform 0.22s ease";
      this.slideKnobEl.style.transform = "translateX(0px)";
    };

    this.slideKnobEl.addEventListener("mousedown", (e) => onStart(e.clientX));
    window.addEventListener("mousemove", (e) => onMove(e.clientX));
    window.addEventListener("mouseup", onEnd);

    this.slideKnobEl.addEventListener("touchstart", (e) => onStart(e.touches[0].clientX), { passive: true });
    window.addEventListener("touchmove", (e) => {
      if (dragging) onMove(e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener("touchend", onEnd);

    this.slideKnobEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
        e.preventDefault();
        this.unlock();
      }
    });
  }

  #bindControlCenter() {
    this.statusBarEl?.addEventListener("click", () => {
      if (!this.isMobile() || !this.ccEl) return;
      this.ccEl.hidden = !this.ccEl.hidden;
    });

    document.getElementById("ios4-cc-close")?.addEventListener("click", () => {
      if (this.ccEl) this.ccEl.hidden = true;
    });

    this.ccBrightnessEl?.addEventListener("input", (e) => {
      const val = Number(e.target.value) / 100;
      document.getElementById("desktop-stage").style.filter = `brightness(${val})`;
    });

    const soundBtn = document.getElementById("ios4-cc-sound-btn");
    if (soundBtn) {
      soundBtn.textContent = soundFX.enabled ? "Sound: On" : "Sound: Off";
    }

    document.querySelectorAll("[data-cc-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.ccAction;
        if (act === "sound") {
          const next = soundFX.toggle();
          if (soundBtn) soundBtn.textContent = next ? "Sound: On" : "Sound: Off";
          if (next) soundFX.click();
          return;
        }
        if (this.ccEl) this.ccEl.hidden = true;
        if (act === "lock") {
          soundFX.lock();
          this.showLockScreen();
        } else if (act === "settings") {
          soundFX.open();
          this.showApp("Settings");
          this.onOpenPreferences?.();
        } else if (act === "now-playing") {
          soundFX.open();
          this.showApp("iTunes");
          this.onOpenFile?.(getNodeByPath("/Music-and-Poetry/Ami-Toke-Chai.txt"));
        }
      });
    });
  }

  #bindPages() {
    if (!this.pagesTrackEl) return;
    const dotBtns = Array.from(document.querySelectorAll("[data-ios4-dot]"));

    const syncDots = () => {
      const w = this.pagesTrackEl.clientWidth || 1;
      const idx = Math.round(this.pagesTrackEl.scrollLeft / w);
      dotBtns.forEach((b) => b.classList.toggle("is-active", Number(b.dataset.ios4Dot) === idx));
    };

    this.pagesTrackEl.addEventListener("scroll", syncDots, { passive: true });
    dotBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ios4Dot);
        this.pagesTrackEl.scrollTo({ left: idx * this.pagesTrackEl.clientWidth, behavior: "smooth" });
      });
    });
  }

  #updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const timeStr = `${hh}:${mm}`;
    if (this.clockEl) this.clockEl.textContent = timeStr;
    if (this.lockTimeEl) this.lockTimeEl.textContent = timeStr;

    if (this.lockDateEl) {
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      this.lockDateEl.textContent = `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
    }
  }

  showLockScreen() {
    if (!this.isMobile() || !this.lockScreenEl) return;
    if (this.slideKnobEl) {
      this.slideKnobEl.style.transition = "none";
      this.slideKnobEl.style.transform = "translateX(0px)";
    }
    this.lockScreenEl.classList.remove("is-unlocking");
    this.lockScreenEl.hidden = false;
    this.showHome();
  }

  unlock() {
    if (!this.lockScreenEl) return;
    soundFX.unlock();
    this.lockScreenEl.classList.add("is-unlocking");
    setTimeout(() => {
      this.lockScreenEl.hidden = true;
      this.lockScreenEl.classList.remove("is-unlocking");
    }, 340);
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
