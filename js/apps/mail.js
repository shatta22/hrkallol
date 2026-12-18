import { CONTACT_EMAIL } from "../vfs.js";

/**
 * Mail Application
 * Immediately redirects to mailto:kallolreza@gmail.com and provides
 * a fallback card with a one-click copy-email action if mailto is blocked.
 */
export class MailApp {
  constructor({ windowManager }) {
    this.wm = windowManager;
    this.windowId = "mail-main";
  }

  open() {
    // Trigger direct mailto redirect immediately
    window.location.href = `mailto:${CONTACT_EMAIL}`;

    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      return;
    }

    const toolbarHTML = `
      <div class="aqua-btn-group">
        <button type="button" class="aqua-btn" data-mail-copy>Copy Email</button>
      </div>
      <span style="font-size:11.5px;color:#3d4450;">${CONTACT_EMAIL}</span>
    `;

    const bodyHTML = `
      <div class="mail-body">
        <section class="mail-card">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="./assets/icons/mail.svg" alt="" width="40" height="40" />
            <div>
              <strong style="font-size:15px;">Contact Hashibur Reza Kallol</strong>
              <p style="margin:2px 0 0;font-size:12px;color:#4e5663;">Direct email: ${CONTACT_EMAIL}</p>
            </div>
          </div>
          <p style="margin:0;font-size:12.5px;color:#2c333d;">
            Your default mail application has been launched. If your browser blocked the <code>mailto:</code> redirect, use the buttons below.
          </p>
          <div class="mail-actions">
            <a href="mailto:${CONTACT_EMAIL}" class="aqua-primary-btn">Open Mail App</a>
            <button type="button" class="aqua-btn" data-mail-copy-inline>Copy ${CONTACT_EMAIL}</button>
          </div>
          <div id="mail-feedback" class="mail-feedback" hidden></div>
        </section>
      </div>
    `;

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(540, Math.max(360, layerW - 140));
    const x = Math.max(24, Math.round((layerW - width) / 2) + 60);

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "mail",
      title: `Mail — ${CONTACT_EMAIL}`,
      icon: "./assets/icons/mail.svg",
      width,
      height: 290,
      x,
      y: 88,
      toolbarHTML,
      bodyHTML,
      statusHTML: `<span>mailto:${CONTACT_EMAIL}</span><span>Direct Contact</span>`
    });

    this.#bindEvents(rec.el);
  }

  #bindEvents(winEl) {
    const feedbackEl = winEl.querySelector("#mail-feedback");
    const copyEmail = async () => {
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        feedbackEl.hidden = false;
        feedbackEl.textContent = `Copied ${CONTACT_EMAIL} to clipboard.`;
      } catch {
        feedbackEl.hidden = false;
        feedbackEl.textContent = `Email address: ${CONTACT_EMAIL}`;
      }
    };

    winEl.querySelector("[data-mail-copy]")?.addEventListener("click", copyEmail);
    winEl.querySelector("[data-mail-copy-inline]")?.addEventListener("click", copyEmail);
  }
}
