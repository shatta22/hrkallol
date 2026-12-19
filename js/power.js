import { getNodeByPath } from "./vfs.js";
import { soundFX } from "./sound.js";

/**
 * Power & System Controller
 * Handles About This Mac, Sleep, Restart, Shut Down, and Log Out states.
 */
export class PowerController {
  constructor({ overlayEl, windowManager, onRestartSession, onOpenFile }) {
    this.overlayEl = overlayEl;
    this.wm = windowManager;
    this.onRestartSession = onRestartSession;
    this.onOpenFile = onOpenFile;
    this.state = "awake";
  }

  openAboutThisMac() {
    const winId = "about-this-mac";
    if (this.wm.windows.has(winId)) {
      this.wm.restoreWindow(winId);
      this.wm.focusWindow(winId);
      return;
    }

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(430, Math.max(340, layerW - 40));
    const x = Math.max(16, Math.round((layerW - width) / 2));

    const bodyHTML = `
      <div style="flex:1;padding:22px 24px;text-align:center;background:linear-gradient(180deg,#f7f9fc,#e8edf4);">
        <img src="./assets/photos/kallol-portrait.jpg" alt="Hashibur Reza Kallol" width="76" height="76" style="margin-bottom:8px;border-radius:50%;object-fit:cover;border:2px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.22);" />
        <h2 style="margin:0 0 2px;font-size:19px;">Mac OS X Leopard</h2>
        <p style="margin:0 0 14px;font-size:12px;color:#515a68;">Version 10.5.8 • Archival Portfolio Edition</p>
        <div style="text-align:left;background:#ffffff;border:1px solid #cfd6e0;border-radius:6px;padding:12px 14px;font-size:12px;line-height:1.55;margin-bottom:14px;">
          <div><strong>Subject:</strong> Hashibur Reza Kallol</div>
          <div><strong>Disciplines:</strong> Film Director, Journalist, Media Executive, Writer &amp; Poet</div>
          <div><strong>Highlights:</strong> Swatta (2017), Andho Nirangam (2011), Channel 9 CEO, Attoprotikriti (আত্মপ্রতিকৃতি)</div>
        </div>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="aqua-btn" data-about-open="/About/Bio.txt">Open Bio</button>
          <button type="button" class="aqua-btn" data-about-open="/Films/Swatta.md">Open Swatta</button>
          <button type="button" class="aqua-btn" data-about-open="/Links/Socials.txt">Official Links</button>
        </div>
      </div>
    `;

    const rec = this.wm.registerWindow({
      id: winId,
      appId: "finder",
      title: "About This Mac",
      icon: "./assets/icons/finder.svg",
      width,
      height: 360,
      x,
      y: 72,
      toolbarHTML: `<span style="font-size:11.5px;color:#3d4450;">Hashibur Reza Kallol Archive</span>`,
      bodyHTML,
      statusHTML: `<span>Mac OS X 10.5.8</span><span>Vanilla ES Modules</span>`
    });

    rec.el.querySelectorAll("[data-about-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const node = getNodeByPath(btn.dataset.aboutOpen);
        if (node && this.onOpenFile) this.onOpenFile(node);
      });
    });
  }

  sleep() {
    this.state = "sleep";
    this.overlayEl.hidden = false;
    this.overlayEl.className = "power-overlay is-sleep";
    this.overlayEl.innerHTML = `
      <div style="text-align:center;color:rgba(255,255,255,0.62);font-size:13px;">
        <div style="font-size:28px;margin-bottom:8px;">☾</div>
        <div>Display Asleep — Click or press any key to wake</div>
      </div>
    `;

    const wake = () => {
      window.removeEventListener("keydown", wake);
      this.overlayEl.removeEventListener("click", wake);
      this.wake();
    };
    window.addEventListener("keydown", wake, { once: true });
    this.overlayEl.addEventListener("click", wake, { once: true });
  }

  wake() {
    this.state = "awake";
    this.overlayEl.hidden = true;
    this.overlayEl.className = "power-overlay";
    this.overlayEl.innerHTML = "";
  }

  restart() {
    this.state = "boot";
    soundFX.chime();
    this.overlayEl.hidden = false;
    this.overlayEl.className = "power-overlay is-boot";
    this.overlayEl.innerHTML = `
      <div class="power-card">
        <div class="power-spinner" aria-hidden="true"></div>
        <h2>Restarting Mac OS X…</h2>
        <p>Preserving saved localStorage portfolio entries and resetting active windows.</p>
      </div>
    `;

    setTimeout(() => {
      if (this.onRestartSession) this.onRestartSession();
      this.wake();
    }, 1100);
  }

  shutDown() {
    this.state = "shutdown";
    this.overlayEl.hidden = false;
    this.overlayEl.className = "power-overlay is-shutdown";
    this.overlayEl.innerHTML = `
      <div class="power-card" style="background:rgba(24,28,36,0.94);color:#f3f6fa;border-color:#3a4250;">
        <h2>System Powered Off</h2>
        <p style="color:#aeb7c4;">Your saved portfolio archive remains intact in localStorage.</p>
        <button type="button" class="aqua-primary-btn" id="power-on-btn">Power On</button>
      </div>
    `;

    this.overlayEl.querySelector("#power-on-btn")?.addEventListener("click", () => {
      this.restart();
    });
  }

  logOut() {
    this.state = "login";
    this.overlayEl.hidden = false;
    this.overlayEl.className = "power-overlay is-login";
    this.overlayEl.innerHTML = `
      <div class="power-card">
        <img src="./assets/icons/finder.svg" alt="" width="56" height="56" />
        <h2>Hashibur Reza Kallol</h2>
        <p>Guest / Archive Session</p>
        <button type="button" class="aqua-primary-btn" id="enter-archive-btn">Enter Archive</button>
      </div>
    `;

    this.overlayEl.querySelector("#enter-archive-btn")?.addEventListener("click", () => {
      if (this.onRestartSession) this.onRestartSession();
      this.wake();
    });
  }
}
