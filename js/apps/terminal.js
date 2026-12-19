import { CONTACT_EMAIL, getNodeByPath, listDirectory, resetVfs } from "../vfs.js";

/**
 * Sandboxed Read-Only Terminal Application
 * Wired to the Virtual File System with zero eval().
 * Supports: help, ls, cd, pwd, cat, open, awards, contact, clear, and up/down history.
 */
export class TerminalApp {
  constructor({ windowManager, onOpenFile, onOpenFolder, onOpenMail, onReset }) {
    this.wm = windowManager;
    this.onOpenFile = onOpenFile;
    this.onOpenFolder = onOpenFolder;
    this.onOpenMail = onOpenMail;
    this.onReset = onReset;
    this.windowId = "terminal-main";
    this.cwd = "/";
    this.history = [];
    this.historyIndex = -1;
  }

  open() {
    const existing = this.wm.windows.get(this.windowId);
    if (existing) {
      this.wm.restoreWindow(this.windowId);
      this.wm.focusWindow(this.windowId);
      existing.el.querySelector(".terminal-input")?.focus();
      return;
    }

    const layerW = this.wm.layerEl.clientWidth || 1024;
    const width = Math.min(680, Math.max(340, layerW - 90));
    const x = Math.max(20, Math.round((layerW - width) / 2) + 20);

    const rec = this.wm.registerWindow({
      id: this.windowId,
      appId: "terminal",
      title: "Terminal — bash — 80×24",
      icon: "./assets/icons/terminal.svg",
      width,
      height: 430,
      x,
      y: 74,
      toolbarHTML: `<span style="font-size:11.5px;color:#3d4450;">Read-Only Portfolio Shell</span><button type="button" class="aqua-btn" data-term-clear>Clear</button>`,
      bodyHTML: `
        <div class="terminal-screen" tabindex="0">
          <div class="terminal-output" aria-live="polite"></div>
          <form class="terminal-prompt-line" autocomplete="off">
            <span class="terminal-prompt-label">kallol@leopard:<span class="terminal-cwd">/</span>$</span>
            <input type="text" class="terminal-input" aria-label="Terminal command input" spellcheck="false" />
          </form>
        </div>
      `,
      statusHTML: `<span>Read-only VFS shell</span><span>Type "help" for commands</span>`
    });

    this.#bindEvents(rec.el);
    this.#printBanner(rec.el);
    rec.el.querySelector(".terminal-input")?.focus();
  }

  #bindEvents(winEl) {
    const screen = winEl.querySelector(".terminal-screen");
    const form = winEl.querySelector(".terminal-prompt-line");
    const input = winEl.querySelector(".terminal-input");
    const clearBtn = winEl.querySelector("[data-term-clear]");

    screen.addEventListener("click", () => input.focus());
    clearBtn?.addEventListener("click", () => {
      winEl.querySelector(".terminal-output").innerHTML = "";
      input.focus();
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (this.history.length === 0) return;
        if (this.historyIndex < this.history.length - 1) {
          this.historyIndex += 1;
        }
        input.value = this.history[this.history.length - 1 - this.historyIndex] || "";
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (this.historyIndex > 0) {
          this.historyIndex -= 1;
          input.value = this.history[this.history.length - 1 - this.historyIndex] || "";
        } else {
          this.historyIndex = -1;
          input.value = "";
        }
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      input.value = "";
      this.historyIndex = -1;
      if (raw) {
        this.history.push(raw);
      }
      this.#execute(winEl, raw);
    });
  }

  #printBanner(winEl) {
    this.#appendLine(winEl, "Mac OS X Leopard 10.5.8 — Hashibur Reza Kallol Archive Shell");
    this.#appendLine(winEl, 'Type "help" to list available read-only commands.\n');
  }

  #appendLine(winEl, text, cls = "") {
    const out = winEl.querySelector(".terminal-output");
    const div = document.createElement("div");
    div.className = `terminal-line ${cls}`.trim();
    div.textContent = text;
    out.appendChild(div);
    const screen = winEl.querySelector(".terminal-screen");
    screen.scrollTop = screen.scrollHeight;
  }

  #resolvePath(arg) {
    if (!arg || arg === "~") return "/";
    if (arg === ".") return this.cwd;
    if (arg === "..") {
      if (this.cwd === "/") return "/";
      const idx = this.cwd.lastIndexOf("/");
      return idx <= 0 ? "/" : this.cwd.slice(0, idx);
    }
    if (arg.startsWith("/")) return arg.replace(/\/+$/, "") || "/";
    return this.cwd === "/" ? `/${arg}` : `${this.cwd}/${arg}`;
  }

  #execute(winEl, raw) {
    this.#appendLine(winEl, `kallol@leopard:${this.cwd}$ ${raw}`, "is-cmd");
    if (!raw) return;

    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ");

    switch (cmd) {
      case "help":
        this.#appendLine(
          winEl,
          [
            "Available commands (read-only):",
            "  help          Show this command list",
            "  ls [path]     List directory contents",
            "  cd <path>     Change working directory (.., /, or folder name)",
            "  pwd           Print current working directory",
            "  cat <file>    Print archival file contents",
            "  open <target> Open a file in Preview or folder in Finder",
            "  awards        Show Bachsas Award & Jury Chairman highlights",
            "  contact       Show contact email & open Mail",
            "  reset         Reset all custom VFS & Trash changes to defaults",
            "  clear         Clear terminal output"
          ].join("\n")
        );
        break;

      case "pwd":
        this.#appendLine(winEl, this.cwd);
        break;

      case "ls": {
        const targetPath = arg ? this.#resolvePath(arg) : this.cwd;
        const node = getNodeByPath(targetPath);
        if (!node) {
          this.#appendLine(winEl, `ls: ${arg}: No such file or directory`, "is-err");
          break;
        }
        if (node.type === "file") {
          this.#appendLine(winEl, node.name);
          break;
        }
        const items = listDirectory(targetPath);
        const formatted = items
          .map((item) => (item.type === "folder" ? `${item.name}/` : item.name))
          .join("   ");
        this.#appendLine(winEl, formatted || "(empty)");
        break;
      }

      case "cd": {
        const targetPath = this.#resolvePath(arg || "/");
        const node = getNodeByPath(targetPath);
        if (!node || node.type !== "folder") {
          this.#appendLine(winEl, `cd: ${arg}: No such directory`, "is-err");
          break;
        }
        this.cwd = node.path;
        const cwdEl = winEl.querySelector(".terminal-cwd");
        if (cwdEl) cwdEl.textContent = this.cwd;
        break;
      }

      case "cat": {
        if (!arg) {
          this.#appendLine(winEl, "usage: cat <file>", "is-err");
          break;
        }
        const targetPath = this.#resolvePath(arg);
        const node = getNodeByPath(targetPath);
        if (!node || node.type !== "file") {
          this.#appendLine(winEl, `cat: ${arg}: No such file`, "is-err");
          break;
        }
        const lines = [
          `# ${node.name} (${node.year || "Archive"})`,
          `Role: ${node.role || "—"}`,
          `Status: ${node.status || "—"}`,
          "",
          ...(node.paragraphs || []),
          ...(node.stanzas ? ["", "--- Lyrics / Stanzas ---", ...node.stanzas] : []),
          ...(node.highlights ? ["", ...node.highlights.map((h) => `* ${h}`)] : [])
        ];
        this.#appendLine(winEl, lines.join("\n"));
        break;
      }

      case "open": {
        if (!arg) {
          this.#appendLine(winEl, "usage: open <file-or-folder>", "is-err");
          break;
        }
        const targetPath = this.#resolvePath(arg);
        const node = getNodeByPath(targetPath);
        if (!node) {
          this.#appendLine(winEl, `open: ${arg}: Not found`, "is-err");
          break;
        }
        if (node.type === "folder") {
          this.onOpenFolder?.(node.path);
          this.#appendLine(winEl, `Opened ${node.path} in Finder.`);
        } else {
          this.onOpenFile?.(node);
          this.#appendLine(winEl, `Opened ${node.name} in Preview.`);
        }
        break;
      }

      case "awards": {
        const awardsNode = getNodeByPath("/Media-and-Leadership/Jury-and-Awards.txt");
        const docNode = getNodeByPath("/About/Doctorates-and-Education.txt");
        this.#appendLine(
          winEl,
          [
            "Honors & Recognition:",
            ...(awardsNode?.highlights || []).map((h) => `  • ${h}`),
            ...(docNode?.highlights || []).slice(2).map((h) => `  • ${h}`)
          ].join("\n")
        );
        break;
      }

      case "contact":
        this.#appendLine(winEl, `Direct Email: ${CONTACT_EMAIL}\nOpening Mail…`);
        this.onOpenMail?.();
        break;

      case "reset":
        resetVfs();
        this.cwd = "/";
        {
          const cwdEl = winEl.querySelector(".terminal-cwd");
          if (cwdEl) cwdEl.textContent = "/";
        }
        this.onReset?.();
        this.#appendLine(winEl, "Reset complete: all VFS & Trash changes restored to defaults.");
        break;

      case "clear":
        winEl.querySelector(".terminal-output").innerHTML = "";
        break;

      default:
        this.#appendLine(winEl, `bash: ${cmd}: command not found (try "help")`, "is-err");
    }
  }
}
