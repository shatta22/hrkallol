import { getIconForNode, getNodeByPath, searchVfs } from "./vfs.js";
import { WindowManager } from "./window-manager.js";
import { DockController } from "./dock.js";
import { PowerController } from "./power.js";
import { TrashController } from "./trash.js";
import { FinderApp } from "./apps/finder.js";
import { PreviewApp } from "./apps/preview.js";
import { SafariApp } from "./apps/safari.js";
import { MailApp } from "./apps/mail.js";
import { PortfolioEditorApp } from "./apps/editor.js";
import { TerminalApp } from "./apps/terminal.js";
import { PreferencesApp, applySavedWallpaper } from "./apps/preferences.js";
import { GetInfoApp } from "./apps/get-info.js";
import { MobileIOS4Controller } from "./mobile-ios4.js";
import { soundFX } from "./sound.js";

const APP_DISPLAY_NAMES = {
  finder: "Finder",
  preview: "Preview",
  safari: "Safari",
  mail: "Mail",
  terminal: "Terminal",
  editor: "Portfolio Editor",
  trash: "Trash"
};

function updateMenuClock(clockEl) {
  const now = new Date();
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const day = days[now.getDay()];
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  clockEl.textContent = `${day} ${hours}:${minutes} ${ampm}`;
}

function boot() {
  window.__LEOPARD_BOOTED__ = true;
  applySavedWallpaper();

  const bootIntroEl = document.getElementById("boot-intro");
  if (bootIntroEl) {
    const finishBootIntro = () => {
      if (bootIntroEl.classList.contains("is-done")) return;
      bootIntroEl.classList.add("is-done");
      setTimeout(() => bootIntroEl.remove(), 600);
    };
    setTimeout(finishBootIntro, 1750);
    bootIntroEl.addEventListener("click", finishBootIntro, { once: true });
    window.addEventListener("keydown", finishBootIntro, { once: true });
  }

  const windowLayerEl = document.getElementById("window-layer");
  const activeAppLabelEl = document.getElementById("active-app-label");
  const clockEl = document.getElementById("menu-clock");
  const dockAppsEl = document.getElementById("dock-apps");
  const minimizedTrayEl = document.getElementById("dock-minimized-tray");
  const dockTrashBtn = document.getElementById("dock-trash-btn");
  const dockTrashBadge = document.getElementById("dock-trash-badge");
  const nowPlayingPill = document.getElementById("now-playing-pill");
  const nowPlayingTitle = document.getElementById("now-playing-title");
  const powerOverlayEl = document.getElementById("power-overlay");
  const toastEl = document.getElementById("desktop-toast");

  const soundToggleBtn = document.getElementById("sound-toggle-btn");
  if (soundToggleBtn) {
    const syncSoundBtn = () => {
      soundToggleBtn.classList.toggle("is-muted", !soundFX.enabled);
      soundToggleBtn.setAttribute("aria-pressed", String(soundFX.enabled));
    };
    syncSoundBtn();
    soundToggleBtn.addEventListener("click", () => {
      const next = soundFX.toggle();
      syncSoundBtn();
      if (next) soundFX.click();
      showToast(next ? "Sound Effects On" : "Sound Effects Muted");
    });
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  updateMenuClock(clockEl);
  setInterval(() => updateMenuClock(clockEl), 15000);

  let dock = null;
  let mobileIOS4 = null;

  const wm = new WindowManager({
    layerEl: windowLayerEl,
    onFocusApp: (appId, rec) => {
      activeAppLabelEl.textContent = APP_DISPLAY_NAMES[appId] || "Finder";
      document.querySelectorAll(".mobile-tab").forEach((tab) => {
        tab.classList.toggle("is-active", tab.dataset.mobileApp === appId);
      });
      if (mobileIOS4?.isMobile() && rec) {
        const navTitle = document.getElementById("ios4-nav-title");
        if (navTitle) navTitle.textContent = rec.title || APP_DISPLAY_NAMES[appId] || "Portfolio";
      }
    },
    onMinimizeChange: (minimizedList) => {
      if (dock) dock.renderMinimizedWindows(minimizedList);
    },
    onCloseWindow: (appId) => {
      if (dock && !wm.hasOpenApp(appId)) {
        dock.setRunning(appId, false);
      }
      if (appId === "preview" && nowPlayingPill) {
        nowPlayingPill.hidden = true;
      }
    }
  });

  const previewApp = new PreviewApp({
    windowManager: wm,
    onOpenInSafari: (url) => launchApp("safari", url),
    onNowPlayingChange: (file) => {
      if (!nowPlayingPill || !nowPlayingTitle) return;
      if (file && file.youtubeId) {
        nowPlayingTitle.textContent = file.name.replace(/\.(txt|md)$/i, "");
        nowPlayingPill.hidden = false;
      } else {
        nowPlayingPill.hidden = true;
      }
    }
  });

  nowPlayingPill?.addEventListener("click", () => {
    launchApp("preview", previewApp.currentFile);
  });

  const safariApp = new SafariApp({
    windowManager: wm,
    onOpenFile: (node) => {
      previewApp.open(node);
      dock?.setRunning("preview", true);
    }
  });

  const mailApp = new MailApp({
    windowManager: wm
  });

  const finderApp = new FinderApp({
    windowManager: wm,
    onOpenFile: (node) => {
      previewApp.open(node);
      dock?.setRunning("preview", true);
    },
    onGetInfo: (path) => {
      getInfoApp.open(typeof path === "string" ? path : path?.path || "/");
    }
  });

  const editorApp = new PortfolioEditorApp({
    windowManager: wm,
    onVfsChanged: () => {
      finderApp.render();
      previewApp.render();
    }
  });

  const terminalApp = new TerminalApp({
    windowManager: wm,
    onOpenFile: (node) => launchApp("preview", node),
    onOpenFolder: (path) => launchApp("finder", path),
    onOpenMail: () => launchApp("mail"),
    onReset: () => {
      trashCtrl.emptyTrash();
      finderApp.navigateTo("/", false);
      previewApp.refreshFileList();
      showToast("Portfolio reset to default archive.");
    }
  });

  const trashCtrl = new TrashController({
    windowManager: wm,
    dockTrashBtn,
    dockTrashBadge,
    onVfsChanged: () => {
      finderApp.render();
      previewApp.refreshFileList();
    },
    onToast: showToast
  });

  const preferencesApp = new PreferencesApp({
    windowManager: wm,
    onToast: showToast
  });

  const getInfoApp = new GetInfoApp({
    windowManager: wm,
    onOpenNode: (node) => {
      if (node.type === "folder") launchApp("finder", node.path);
      else launchApp("preview", node);
    },
    onMoveToTrash: (path) => trashCtrl.moveToTrash(path),
    onVfsChanged: () => {
      finderApp.render();
      previewApp.render();
    },
    onToast: showToast
  });

  const powerCtrl = new PowerController({
    overlayEl: powerOverlayEl,
    windowManager: wm,
    onOpenFile: (node) => launchApp("preview", node),
    onRestartSession: () => {
      Array.from(wm.windows.keys()).forEach((id) => wm.closeWindow(id));
      launchApp("finder", "/");
    }
  });

  function launchApp(appId, arg = null) {
    if (appId === "finder") {
      finderApp.open(typeof arg === "string" ? arg : "/");
      dock.setRunning("finder", true);
    } else if (appId === "preview") {
      previewApp.open(arg);
      dock.setRunning("preview", true);
    } else if (appId === "safari") {
      safariApp.open(typeof arg === "string" ? arg : null);
      dock.setRunning("safari", true);
    } else if (appId === "mail") {
      mailApp.open();
      dock.setRunning("mail", true);
    } else if (appId === "terminal") {
      terminalApp.open();
      dock.setRunning("terminal", true);
    } else if (appId === "trash") {
      trashCtrl.open();
      dock.setRunning("trash", true);
    }

    if (mobileIOS4?.isMobile()) {
      mobileIOS4.showApp(APP_DISPLAY_NAMES[appId] || "Portfolio");
    }
  }

  mobileIOS4 = new MobileIOS4Controller({
    onLaunchApp: (appId) => launchApp(appId),
    onOpenFile: (node) => launchApp("preview", node),
    onOpenFolder: (path) => launchApp("finder", path),
    onOpenPreferences: () => preferencesApp.open(),
    onOpenEditor: () => editorApp.open(),
    onSleep: () => powerCtrl.sleep()
  });

  dock = new DockController({
    dockEl: dockAppsEl,
    minimizedTrayEl,
    onLaunchApp: (appId) => launchApp(appId),
    onRestoreWindow: (winId) => wm.restoreWindow(winId)
  });

  // Macintosh HD desktop icon (click to open, draggable onto Trash)
  const hdIcon = document.getElementById("macintosh-hd-icon");
  hdIcon?.addEventListener("click", () => launchApp("finder", "/"));
  hdIcon?.setAttribute("draggable", "true");
  hdIcon?.addEventListener("dragstart", (e) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/vfs-path", "/");
  });

  // Mobile Bottom Switcher
  document.querySelectorAll(".mobile-tab").forEach((tab) => {
    tab.addEventListener("click", () => launchApp(tab.dataset.mobileApp));
  });

  // Top Menu Bar Dropdowns & Actions
  const menuWraps = Array.from(document.querySelectorAll(".menu-item-wrap"));
  const closeMenus = () => {
    menuWraps.forEach((w) => {
      w.classList.remove("is-open");
      w.querySelector(".menu-trigger")?.setAttribute("aria-expanded", "false");
    });
  };

  menuWraps.forEach((wrap) => {
    const trigger = wrap.querySelector(".menu-trigger");
    trigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("is-open");
      closeMenus();
      if (willOpen) {
        wrap.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", closeMenus);

  document.querySelectorAll(".dropdown-item").forEach((item) => {
    item.addEventListener("click", () => {
      const action = item.dataset.action;
      closeMenus();

      if (action === "open-app") {
        launchApp(item.dataset.app);
      } else if (action === "new-finder") {
        launchApp("finder", "/");
      } else if (action === "navigate-path") {
        launchApp("finder", item.dataset.path);
      } else if (action === "finder-view") {
        launchApp("finder");
        finderApp.setViewMode(item.dataset.view);
      } else if (action === "finder-view-options") {
        launchApp("finder");
        finderApp.toggleViewOptions();
      } else if (action === "new-folder") {
        launchApp("finder", finderApp.currentPath);
        finderApp.createNewFolderPrompt();
      } else if (action === "get-info-active") {
        getInfoApp.open(finderApp.selectedPath || finderApp.currentPath || "/");
      } else if (action === "open-preferences") {
        preferencesApp.open();
      } else if (action === "toggle-editor") {
        editorApp.toggle();
      } else if (action === "undo-trash") {
        trashCtrl.undoLast();
      } else if (action === "close-active") {
        if (wm.activeWindowId) wm.closeWindow(wm.activeWindowId);
      } else if (action === "minimize-active") {
        if (wm.activeWindowId) wm.minimizeWindow(wm.activeWindowId);
      } else if (action === "zoom-active") {
        if (wm.activeWindowId) wm.toggleZoom(wm.activeWindowId);
      } else if (action === "bring-all-front") {
        wm.bringAllToFront();
      } else if (action === "about-mac") {
        powerCtrl.openAboutThisMac();
      } else if (action === "power-sleep") {
        powerCtrl.sleep();
      } else if (action === "power-restart") {
        powerCtrl.restart();
      } else if (action === "power-shutdown") {
        powerCtrl.shutDown();
      } else if (action === "power-logout") {
        powerCtrl.logOut();
      } else if (action === "about-portfolio" || action === "open-help") {
        launchApp("preview", getNodeByPath("/About/Bio.txt"));
      }
    });
  });

  // Keyboard shortcuts: Cmd/Ctrl+E (Editor), Cmd/Ctrl+Z (Undo), Cmd/Ctrl+Shift+N (New Folder), Cmd/Ctrl+I (Get Info)
  document.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (!mod) return;
    const key = e.key.toLowerCase();
    if (key === "e") {
      e.preventDefault();
      editorApp.toggle();
    } else if (key === "n" && e.shiftKey) {
      e.preventDefault();
      launchApp("finder", finderApp.currentPath);
      finderApp.createNewFolderPrompt();
    } else if (key === "i" && !e.target.closest("input, textarea")) {
      e.preventDefault();
      getInfoApp.open(finderApp.selectedPath || finderApp.currentPath || "/");
    } else if (key === "z" && !e.target.closest("input, textarea")) {
      e.preventDefault();
      trashCtrl.undoLast();
    }
  });

  // Right-click OS Context Menu (Desktop, Finder items, Finder canvas)
  const ctxMenu = document.getElementById("os-context-menu");
  const hideContextMenu = () => {
    if (ctxMenu) ctxMenu.hidden = true;
  };
  document.addEventListener("click", hideContextMenu);

  const showContextMenu = (x, y, entries) => {
    if (!ctxMenu) return;
    ctxMenu.innerHTML = "";
    entries.forEach((entry) => {
      if (entry.sep) {
        const sep = document.createElement("div");
        sep.className = "dropdown-sep";
        ctxMenu.appendChild(sep);
        return;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "os-context-item";
      btn.textContent = entry.label;
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        hideContextMenu();
        entry.action();
      });
      ctxMenu.appendChild(btn);
    });
    ctxMenu.hidden = false;
    const maxX = Math.max(8, window.innerWidth - 220);
    const maxY = Math.max(8, window.innerHeight - 180);
    ctxMenu.style.left = `${Math.min(maxX, x)}px`;
    ctxMenu.style.top = `${Math.min(maxY, y)}px`;
  };

  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("input, textarea")) return;

    const vfsEl = e.target.closest("[data-vfs-path]");
    if (vfsEl) {
      e.preventDefault();
      const path = vfsEl.dataset.vfsPath;
      const node = getNodeByPath(path);
      if (!node) return;
      showContextMenu(e.clientX, e.clientY, [
        {
          label: "Open",
          action: () => (node.type === "folder" ? launchApp("finder", node.path) : launchApp("preview", node))
        },
        { label: "Get Info", action: () => getInfoApp.open(node.path) },
        { sep: true },
        { label: "Move to Trash", action: () => trashCtrl.moveToTrash(node.path) }
      ]);
      return;
    }

    if (e.target.closest("#macintosh-hd-icon")) {
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, [
        { label: "Open Macintosh HD", action: () => launchApp("finder", "/") },
        { label: "Get Info", action: () => getInfoApp.open("/") }
      ]);
      return;
    }

    if (e.target.closest(".finder-content")) {
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, [
        { label: "New Folder", action: () => finderApp.createNewFolderPrompt() },
        { label: "Show View Options…", action: () => finderApp.toggleViewOptions() },
        { sep: true },
        { label: "Get Info", action: () => getInfoApp.open(finderApp.currentPath) }
      ]);
      return;
    }

    if (e.target.closest("#desktop-stage") && !e.target.closest(".leopard-window")) {
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY, [
        {
          label: "New Folder",
          action: () => {
            launchApp("finder", "/");
            finderApp.createNewFolderPrompt();
          }
        },
        { label: "Change Desktop Background…", action: () => preferencesApp.open() },
        { sep: true },
        { label: "Get Info (Macintosh HD)", action: () => getInfoApp.open("/") }
      ]);
    }
  });

  // Spotlight Search
  const spotlightInput = document.getElementById("spotlight-input");
  const spotlightResults = document.getElementById("spotlight-results");

  spotlightInput.addEventListener("input", () => {
    const query = spotlightInput.value.trim();
    if (!query) {
      spotlightResults.hidden = true;
      spotlightResults.innerHTML = "";
      return;
    }

    const matches = searchVfs(query).slice(0, 8);
    spotlightResults.hidden = false;

    if (matches.length === 0) {
      spotlightResults.innerHTML = `<div style="padding:8px 10px;font-size:12px;color:#5c6573;">No matches for “${query}”</div>`;
      return;
    }

    spotlightResults.innerHTML = "";
    matches.forEach((node) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spotlight-result-item";
      btn.innerHTML = `
        <img src="${getIconForNode(node)}" alt="" width="20" height="20" />
        <div>
          <div style="font-size:12px;font-weight:600;">${node.name}</div>
          <small>${node.path} • ${node.kind}</small>
        </div>
      `;
      btn.addEventListener("click", () => {
        spotlightResults.hidden = true;
        spotlightInput.value = "";
        if (node.type === "folder") {
          launchApp("finder", node.path);
        } else {
          launchApp("preview", node);
        }
      });
      spotlightResults.appendChild(btn);
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".spotlight-wrap")) {
      spotlightResults.hidden = true;
    }
  });

  // Deep linking via URL hash (#/Films/Swatta.md or #/Music-and-Poetry)
  const rawHash = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : "";
  const deepNode = rawHash ? getNodeByPath(rawHash) : null;

  if (deepNode && deepNode.type === "file") {
    const parentPath = deepNode.path.slice(0, deepNode.path.lastIndexOf("/")) || "/";
    launchApp("finder", parentPath);
    launchApp("preview", deepNode);
  } else if (deepNode && deepNode.type === "folder") {
    launchApp("finder", deepNode.path);
  } else {
    launchApp("finder", "/");
    if (mobileIOS4?.isMobile()) {
      mobileIOS4.showLockScreen();
    }
  }
}

document.addEventListener("DOMContentLoaded", boot);
