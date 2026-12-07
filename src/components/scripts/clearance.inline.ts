// Clearance — the user popover. Any [data-gs-clearance] button (the ringed user icon in the
// home masthead, the user icon in the notes frame's rail) opens a small card beside it: no
// page overlay, closed by Esc, a second click or a click elsewhere. An API key presented
// here stays in this browser's localStorage; the card shows whether one is on file, and a
// `gs-clearance` event tells other scripts when that changes. Wired per page on `nav`.
// Its rows are plain divs: the site styles bare <header> and <footer> (the footer plugin
// gives every footer a 4rem bottom margin), and none of that belongs in here.

export {};

const KEY = "gs-clearance-key";
const ISSUED = "gs-clearance-issued";

const read = (name: string) => {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
};
const write = (name: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(name);
    else localStorage.setItem(name, value);
    return true;
  } catch {
    return false;
  }
};

const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// The empty card's bars, measured off the drawing: [x, width] across a 304 × 26 field.
const BLANK_BARS: [number, number][] = [
  [0, 2],
  [6, 2],
  [11, 8],
  [23, 2],
  [29, 7],
  [43, 5],
  [51, 5],
  [60, 5],
  [69, 7],
  [80, 7],
  [92, 7],
  [103, 7],
  [117, 5],
  [126, 5],
  [135, 2],
  [140, 8],
  [152, 7],
  [163, 5],
  [175, 7],
  [189, 5],
  [198, 2],
  [204, 7],
  [218, 2],
  [224, 7],
  [235, 3],
  [244, 7],
  [258, 5],
  [267, 2],
  [272, 5],
  [284, 2],
  [290, 2],
  [295, 3],
  [301, 3],
];
const BAR_WIDTHS = [2, 2, 2, 3, 5, 5, 7, 7, 8];
const BAR_GAPS = [3, 4, 4, 5, 6, 7];

/** The card's bars: the drawing's own when no key is on file, else drawn from the key. */
const bars = (key: string | null) => {
  let list = BLANK_BARS;
  if (key) {
    let s = hash(key) || 1;
    const rand = () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
    const pick = (from: number[]) => from[Math.floor(rand() * from.length)]!;
    list = [];
    for (let x = 0; x < 300;) {
      const w = Math.min(pick(BAR_WIDTHS), 304 - x);
      list.push([x, w]);
      x += w + pick(BAR_GAPS);
    }
  }
  const rects = list.map(([x, w]) => `<rect x="${x}" y="0" width="${w}" height="26"/>`).join("");
  return `<svg viewBox="0 0 304 26" preserveAspectRatio="none" fill="currentColor" aria-hidden="true" focusable="false">${rects}</svg>`;
};

const mask = (key: string) => (key.length > 10 ? `${key.slice(0, 4)}…${key.slice(-4)}` : "•••••••");

const TEMPLATE = `
  <div class="gs-clr-head">
    <h2 class="gs-clr-title" id="gs-clr-title">Clearance</h2>
    <span class="gs-clr-k">Local</span>
  </div>
  <p class="gs-clr-lede">Present an API key for additional access. Your key is stored in this browser's local storage.</p>
  <div class="gs-clr-card">
    <svg class="gs-clr-orbit" viewBox="0 0 220 220" aria-hidden="true" focusable="false"><circle cx="110" cy="110" r="54" fill="none" stroke="currentColor" stroke-dasharray="2 4"/></svg>
    <div class="gs-clr-row">
      <span class="gs-clr-k">Graph Society · Access</span>
      <span class="gs-clr-k gs-clr-state"><i class="gs-clr-dot"></i><span data-clr-state></span></span>
    </div>
    <p class="gs-clr-status" data-clr-status></p>
    <div class="gs-clr-bars" data-clr-bars></div>
    <div class="gs-clr-row">
      <span class="gs-clr-k" data-clr-id></span>
      <span class="gs-clr-k" data-clr-issued></span>
    </div>
  </div>
  <form class="gs-clr-form" novalidate>
    <label class="gs-clr-k" for="gs-clr-input">API key</label>
    <div class="gs-clr-field">
      <input id="gs-clr-input" type="password" placeholder="gs_live_…" autocomplete="off" spellcheck="false" autocapitalize="off" />
      <button type="button" class="gs-clr-show" aria-pressed="false">Show</button>
    </div>
    <div class="gs-clr-actions">
      <button type="submit" class="gs-clr-btn is-solid">Present key</button>
      <button type="button" class="gs-clr-btn gs-clr-revoke">Revoke</button>
    </div>
    <p class="gs-clr-msg" role="status" aria-live="polite"></p>
  </form>
`;

{
  let pop: HTMLElement | null = null;
  let anchor: HTMLElement | null = null;

  const $ = <T extends Element = HTMLElement>(sel: string) => pop!.querySelector<T>(sel)!;

  const render = () => {
    if (!pop) return;
    const key = read(KEY);
    const issued = read(ISSUED);
    pop.dataset.state = key ? "on" : "none";
    $("[data-clr-state]").textContent = key ? "On file" : "None";
    $("[data-clr-status]").textContent = key ? "Key on file" : "Access denied";
    $("[data-clr-bars]").innerHTML = bars(key);
    $("[data-clr-id]").textContent = `GS-KEY · ${key ? mask(key) : "———————"}`;
    $("[data-clr-issued]").textContent = `Issued · ${key && issued ? issued : "—"}`;
    $<HTMLButtonElement>(".gs-clr-revoke").disabled = !key;
    $<HTMLInputElement>("#gs-clr-input").placeholder = key ? mask(key) : "gs_live_…";
  };

  const say = (text: string) => {
    if (pop) $(".gs-clr-msg").textContent = text;
  };

  const announce = () =>
    document.dispatchEvent(new CustomEvent("gs-clearance", { detail: { present: !!read(KEY) } }));

  /** Below the button when it fits (the home masthead), else beside it (the rail). */
  const place = () => {
    if (!pop || !anchor) return;
    const r = anchor.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const gap = 16;
    const pad = 8;
    let left: number;
    let top: number;
    if (r.bottom + gap + h <= window.innerHeight - pad) {
      left = r.right - w + 4;
      top = r.bottom + gap;
      pop.dataset.side = "below";
    } else {
      left = r.right + gap;
      top = r.bottom - h;
      pop.dataset.side = "beside";
    }
    left = Math.min(Math.max(pad, left), window.innerWidth - w - pad);
    top = Math.min(Math.max(pad, top), window.innerHeight - h - pad);
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
    // The notch points at the button's centre, kept clear of the rounded corners.
    const beside = pop.dataset.side === "beside";
    const at = beside ? r.top + r.height / 2 - top : r.left + r.width / 2 - left;
    const span = beside ? h : w;
    pop.style.setProperty("--clr-notch", `${Math.round(Math.min(Math.max(at, 18), span - 18))}px`);
  };

  const close = (refocus = false) => {
    if (!pop) return;
    pop.remove();
    pop = null;
    anchor?.setAttribute("aria-expanded", "false");
    if (refocus) anchor?.focus();
    anchor = null;
  };

  const open = (button: HTMLElement) => {
    close();
    anchor = button;
    pop = document.createElement("div");
    pop.className = "gs-clr";
    pop.id = "gs-clearance";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-labelledby", "gs-clr-title");
    pop.innerHTML = TEMPLATE;
    document.body.append(pop);
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-controls", "gs-clearance");

    const input = $<HTMLInputElement>("#gs-clr-input");
    const show = $<HTMLButtonElement>(".gs-clr-show");
    show.addEventListener("click", () => {
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      show.textContent = visible ? "Hide" : "Show";
      show.setAttribute("aria-pressed", String(visible));
      input.focus();
    });
    $("form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const key = input.value.trim();
      if (!key) return say("Enter a key to present.");
      if (/\s/.test(key)) return say("A key has no spaces.");
      const day = new Date().toISOString().slice(0, 10);
      if (!write(KEY, key) || !write(ISSUED, day)) return say("This browser refused to store it.");
      input.value = "";
      say("Key accepted. Clearance on file.");
      render();
      announce();
    });
    $(".gs-clr-revoke").addEventListener("click", () => {
      write(KEY, null);
      write(ISSUED, null);
      say("Key revoked.");
      render();
      announce();
    });

    render();
    place();
    input.focus({ preventScroll: true });
  };

  const onClick = (ev: MouseEvent) => {
    const target = ev.target as Element;
    const button = target.closest<HTMLElement>("[data-gs-clearance]");
    if (button) {
      ev.preventDefault();
      if (pop && anchor === button) close();
      else open(button);
      return;
    }
    if (pop && !pop.contains(target)) close();
  };
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === "Escape" && pop) {
      ev.preventDefault();
      close(true);
    }
  };

  // Wired per page; leaving it closes the popover and takes the listeners down.
  document.addEventListener("nav", () => {
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    document.addEventListener("scroll", place, true);
    window.addCleanup?.(() => {
      close();
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      document.removeEventListener("scroll", place, true);
    });
  });
}
