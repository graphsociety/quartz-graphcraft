/* eslint-disable no-restricted-syntax -- listeners are on elements removed with their dialog */
const defaultReactions = ["👍", "😂", "🎉"];
const rankings = new Map<string, [string, number][]>();

export type EmojiSuggestion = { value: string; shortcode: string; terms?: string[] };

export function emojiQueryAt(text: string, caret: number) {
  const match = /(?:^|[\s([{"']):([a-z0-9_+-]*)$/i.exec(text.slice(0, caret));
  if (!match) return null;
  const suffix = /^[a-z0-9_+-]*:?/i.exec(text.slice(caret))?.[0] ?? "";
  return {
    start: caret - match[1].length - 1,
    end: caret + suffix.length,
    query: match[1].toLowerCase(),
  };
}

export function rankEmojiSuggestions(query: string, suggestions: EmojiSuggestion[]) {
  const ranked = new Map<string, { score: number; suggestion: EmojiSuggestion }>();
  for (const suggestion of suggestions) {
    const code = suggestion.shortcode.toLowerCase();
    const terms = (suggestion.terms ?? []).map((term) => term.toLowerCase());
    const score =
      code === query
        ? 0
        : code.startsWith(query)
          ? 1
          : terms.some((term) => term.startsWith(query))
            ? 2
            : code.includes(query) || terms.some((term) => term.includes(query))
              ? 3
              : Infinity;
    if (score < (ranked.get(suggestion.value)?.score ?? Infinity)) {
      ranked.set(suggestion.value, { score, suggestion });
    }
  }
  return [...ranked.values()]
    .sort((a, b) => a.score - b.score)
    .slice(0, 8)
    .map(({ suggestion }) => suggestion);
}

function reactionRanking(key: string) {
  let ranking = rankings.get(key);
  if (!ranking) {
    ranking = [];
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved)) {
        ranking = saved
          .filter(
            (entry): entry is [string, number] =>
              Array.isArray(entry) &&
              typeof entry[0] === "string" &&
              !!entry[0] &&
              Number.isSafeInteger(entry[1]) &&
              entry[1] > 0,
          )
          .sort((a, b) => b[1] - a[1]);
      }
    } catch {
      // Storage is unavailable or its value unreadable: keep the default.
    }
    rankings.set(key, ranking);
  }
  return ranking;
}

export function frequentReactions(key: string, available: (emoji: string) => boolean) {
  const ranked = reactionRanking(key).map(([emoji]) => emoji);
  return [...new Set([...ranked, ...defaultReactions])].filter(available).slice(0, 3);
}

export function recordReaction(key: string, emoji: string) {
  const counts = new Map(reactionRanking(key));
  counts.set(emoji, (counts.get(emoji) ?? 0) + 1);
  const ranked = [...counts].sort((a, b) => b[1] - a[1]);
  rankings.set(key, ranked);
  try {
    localStorage.setItem(key, JSON.stringify(ranked));
  } catch {
    // Storage is unavailable: the choice lasts only for this visit.
  }
}

// The pinned picker renders its category tabs inside a shadow root.
export function useEmojiCategoryRail(picker: HTMLElement, placeholder?: string) {
  const root = picker.shadowRoot;
  const nav = root?.querySelector<HTMLElement>('.nav[role="tablist"]');
  if (!root || !nav) return false;
  // The library binds the placeholder to its i18n once; setting it after keeps it.
  if (placeholder)
    root.querySelector<HTMLInputElement>("input.search")?.setAttribute("placeholder", placeholder);

  const style = document.createElement("style");
  style.textContent = `
    .picker {
      display: grid;
      grid-template:
        "pad pad" auto
        "search search" auto
        "rail panel" minmax(0, 1fr)
        "rail favorites" auto / 46px minmax(0, 1fr);
    }
    .pad-top { grid-area: pad; }
    .search-row {
      grid-area: search;
      gap: 10px;
      padding: 12px 12px 12px 14px;
      border-bottom: 1px solid var(--border-color);
    }
    /* A magnifier in the field, the field a sunk, rounded well that lights its edge on focus. */
    .search-wrapper { position: relative; }
    .search-wrapper::before {
      content: "";
      position: absolute;
      inset-block: 0;
      inset-inline-start: 11px;
      width: 16px;
      margin-block: auto;
      height: 16px;
      background: var(--input-placeholder-color);
      -webkit-mask: var(--gsn-search-icon) center / contain no-repeat;
      mask: var(--gsn-search-icon) center / contain no-repeat;
      pointer-events: none;
    }
    input.search {
      box-sizing: border-box;
      height: 38px;
      padding: 0 12px 0 35px;
      border: 1px solid var(--border-color);
      border-radius: 8px;
      background: color-mix(in srgb, #000 22%, var(--background));
      line-height: 36px;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    input.search:hover { border-color: color-mix(in srgb, var(--input-font-color) 22%, var(--border-color)); }
    input.search:focus {
      outline: none;
      border-color: color-mix(in srgb, var(--input-font-color) 45%, transparent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--input-font-color) 8%, transparent);
    }
    input.search::-webkit-search-cancel-button { filter: grayscale(1); opacity: 0.6; cursor: pointer; }
    .skintone-button-wrapper { align-self: center; }
    #skintone-button {
      width: 38px;
      height: 38px;
      font-size: 1.5rem;
      border-radius: 8px;
    }
    #skintone-button:hover { background: var(--button-hover-background); }
    .tabpanel, .message { grid-area: panel; }
    .favorites { grid-area: favorites; }
    .indicator-wrapper { display: none; }
    .nav {
      grid-area: rail;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-start;
      overflow-y: auto;
      scrollbar-width: thin;
      padding-block: 6px;
      gap: 2px;
      border-inline-end: 1px solid var(--border-color);
    }
    .nav-button {
      position: relative;
      flex: 0 0 38px;
      min-height: 0;
      margin-inline: 4px;
      border-radius: 6px;
    }
    .nav-button[aria-selected="true"] {
      background: var(--button-active-background);
    }
    .nav-button { --outline-color: var(--gsn-muted); }
  `;
  root.append(style);
  nav.setAttribute("aria-orientation", "vertical");
  nav.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const current = (event.target as HTMLElement).closest('[role="tab"]');
    if (!current) return;
    event.preventDefault();
    const next =
      event.key === "ArrowUp" ? current.previousElementSibling : current.nextElementSibling;
    (next as HTMLElement | null)?.focus();
  });
  return true;
}

type PickerEmoji = { unicode?: string; url?: string; annotation?: string; shortcodes?: string[] };
type PickerWithDatabase = HTMLElement & {
  database?: { getEmojiByUnicodeOrName(unicodeOrName: string): Promise<PickerEmoji | null> };
};

// The footer under the picker, as Discord's: the emoji under the pointer (or keyboard focus),
// large, with its shortcodes. The picker's buttons are ids of "<list>-<unicode or name>".
export function showEmojiShortcodes(picker: PickerWithDatabase, foot: HTMLElement) {
  const root = picker.shadowRoot;
  const glyph = foot.querySelector<HTMLElement>(".gsn-cm-emoji-foot-glyph");
  const code = foot.querySelector<HTMLElement>(".gsn-cm-emoji-foot-code");
  if (!root || !glyph || !code) return;
  let shown = "";
  const show = async (event: Event) => {
    const button = (event.target as Element | null)?.closest?.<HTMLElement>("button.emoji");
    const key = button?.id.slice(button.id.indexOf("-") + 1);
    if (!key || key === shown) return;
    shown = key;
    const emoji = await picker.database?.getEmojiByUnicodeOrName(key).catch(() => null);
    if (shown !== key) return;
    const names = emoji?.shortcodes?.length
      ? emoji.shortcodes.map((c) => `:${c}:`).join(" ")
      : (emoji?.annotation ?? "");
    if (emoji?.url) {
      const img = document.createElement("img");
      img.src = emoji.url;
      img.alt = "";
      img.referrerPolicy = "no-referrer";
      glyph.replaceChildren(img);
    } else glyph.textContent = button?.textContent ?? "";
    code.textContent = names;
    foot.toggleAttribute("data-on", true);
  };
  root.addEventListener("pointerover", show);
  root.addEventListener("focusin", show);
}

// The picker's last category tab, so it reopens where it was left (and across visits).
const TAB_KEY = "gsn-emoji-tab";
let lastTab: string | null = null;
try {
  lastTab = localStorage.getItem(TAB_KEY);
} catch {
  // Storage is unavailable or its value unreadable: keep the default.
}

export function rememberEmojiTab(picker: HTMLElement) {
  const root = picker.shadowRoot;
  if (!root) return;
  let restored = lastTab === null;
  // The tabs render once the emoji data loads, and the server's own tab only once its catalog
  // arrives, so wait for the remembered one; any click of the user's own ends the wait.
  const restore = () => {
    if (restored) return;
    const tab = root.querySelector<HTMLElement>(
      `.nav-button[data-group-id="${CSS.escape(lastTab ?? "")}"]`,
    );
    if (!tab) return;
    restored = true;
    watch.disconnect();
    if (tab.getAttribute("aria-selected") !== "true") tab.click();
  };
  const watch = new MutationObserver(restore);
  if (!restored) {
    watch.observe(root, { childList: true, subtree: true });
    restore();
    setTimeout(() => {
      restored = true;
      watch.disconnect();
    }, 4000);
  }
  root.addEventListener("click", (event) => {
    const tab = (event.target as Element | null)?.closest?.<HTMLElement>(".nav-button");
    if (!tab?.dataset.groupId || !event.isTrusted) return;
    restored = true;
    watch.disconnect();
    lastTab = tab.dataset.groupId;
    try {
      localStorage.setItem(TAB_KEY, lastTab);
    } catch {
      // Storage is unavailable: the choice lasts only for this visit.
    }
  });
}
