const LANG_KEY = "skimcs_code_lang_v1";
const LANG_ORDER = [
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
  { id: "python", label: "Python" },
];

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function getPreferredLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && LANG_ORDER.some((l) => l.id === saved)) return saved;
  } catch {}
  return "cpp";
}

export function setPreferredLang(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
}

/**
 * Renders either a multi-language code block ({ cpp, java, python })
 * with C++ as the default selected language, or a plain single-snippet block.
 */
export function renderCodeBlock(codeOrMap, blockId = "code-blk") {
  if (typeof codeOrMap === "string") {
    return `
      <div class="read-code-wrap" data-code-block="${blockId}">
        <div class="code-toolbar single">
          <span class="code-lang-static">CODE</span>
          <button class="copy-code-btn" data-copy-btn>Copy</button>
        </div>
        <pre class="read-code" data-code-pre>${escapeHtml(codeOrMap)}</pre>
      </div>
    `;
  }

  const available = LANG_ORDER.filter((l) => typeof codeOrMap[l.id] === "string" && codeOrMap[l.id].trim().length > 0);
  const pref = getPreferredLang();
  const activeLang = available.some((l) => l.id === pref) ? pref : (available[0]?.id || "cpp");
  const initialCode = codeOrMap[activeLang] || "";

  return `
    <div class="read-code-wrap" data-code-block="${blockId}" data-active-lang="${activeLang}">
      <div class="code-toolbar">
        <div class="code-lang-tabs" role="tablist" aria-label="Code language">
          ${available
            .map(
              (l) => `
            <button
              type="button"
              role="tab"
              aria-selected="${l.id === activeLang ? "true" : "false"}"
              class="code-lang-btn ${l.id === activeLang ? "active" : ""}"
              data-lang="${l.id}"
            >${l.label}</button>`
            )
            .join("")}
        </div>
        <button type="button" class="copy-code-btn" data-copy-btn>Copy</button>
      </div>
      <pre class="read-code" data-code-pre>${escapeHtml(initialCode)}</pre>
    </div>
  `;
}

/**
 * Binds language switching (with localStorage persistence) and Copy buttons
 * for a rendered code block inside `container`.
 */
export function bindCodeBlock(container, codeOrMap, blockId = "code-blk") {
  if (!container) return;
  const wrap = container.querySelector(`[data-code-block="${blockId}"]`);
  if (!wrap) return;

  const pre = wrap.querySelector("[data-code-pre]");
  const copyBtn = wrap.querySelector("[data-copy-btn]");

  const getCurrentCode = () => {
    if (typeof codeOrMap === "string") return codeOrMap;
    const lang = wrap.dataset.activeLang || "cpp";
    return codeOrMap[lang] || "";
  };

  if (typeof codeOrMap === "object" && codeOrMap !== null) {
    const buttons = wrap.querySelectorAll(".code-lang-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.dataset.lang;
        if (!lang || !codeOrMap[lang]) return;
        wrap.dataset.activeLang = lang;
        setPreferredLang(lang);
        buttons.forEach((b) => {
          const isAct = b.dataset.lang === lang;
          b.classList.toggle("active", isAct);
          b.setAttribute("aria-selected", isAct ? "true" : "false");
        });
        if (pre) pre.textContent = codeOrMap[lang];
      });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(getCurrentCode());
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1400);
    });
  }
}
