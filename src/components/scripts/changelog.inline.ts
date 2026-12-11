/* eslint-disable no-restricted-syntax -- `nav` is wired once for the site's life; the rest are on elements the page replaces */
// `view: git` — fills the changelog mount from the paged JSON in static/changelog/. One page
// is drawn at a time, newest first; a day cut across two pages carries on in one section.
// Everything from the JSON goes in as text, never markup.

import { GLOBE_ICON, PLUG_ICON } from "./notice-icons";

type Notice = "source" | "plugins";
type Item =
  | {
      type: "content";
      day: string;
      hash: string;
      subject: string | null;
      commitUrl?: string;
      files: { status: string; title: string; href: string; editUrl?: string }[];
      unlisted: number;
      notices: Notice[];
    }
  | { type: "notice"; day: string; notices: Notice[] };
type Index = { total: number; pages: string[]; generatedAt: string };
type Page = { page: number; pageCount: number; items: Item[] };

const NOTICE: Record<Notice, { text: string; tag: string; icon: string }> = {
  source: { text: "Website source code updated.", tag: "REV / SRC", icon: GLOBE_ICON },
  plugins: { text: "Website plugins updated.", tag: "REV / PLG", icon: PLUG_ICON },
};
const CHEVRON_ICON = `<svg class="gs-clog-chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg>`;
const STATUS: Record<string, string> = {
  added: "Added",
  modified: "Edited",
  renamed: "Moved",
  deleted: "Removed",
};

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

// Notes take the frame's own `internal` link style; commit and edit links stay plain.
const link = (href: string, className: string, text: string, external = false) => {
  const a = el("a", className, text);
  a.href = href;
  if (external) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  } else {
    a.classList.add("internal");
  }
  return a;
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const dayHeading = (day: string) => {
  const date = new Date(`${day}T12:00:00`);
  const h = el("h2", "gs-clog-date");
  const time = el(
    "time",
    "",
    date.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }),
  );
  time.dateTime = day;
  h.append(
    time,
    el("span", "gs-clog-weekday", date.toLocaleDateString("en-US", { weekday: "long" })),
  );
  return h;
};

function drawNotices(notices: Notice[], phase: () => number) {
  return notices.map((n) => {
    const { text, tag, icon } = NOTICE[n];
    const q = el("blockquote", "gs-clog-notice");
    q.dataset.notice = n;
    q.style.setProperty("--gs-phase", String(phase()));
    const plate = el("span", "gs-clog-plate");
    plate.setAttribute("aria-hidden", "true");
    plate.innerHTML = icon;
    const leader = el("span", "gs-clog-leader");
    const label = el("span", "gs-clog-tag", tag);
    leader.setAttribute("aria-hidden", "true");
    label.setAttribute("aria-hidden", "true");
    q.append(plate, el("p", "", text), leader, label);
    return q;
  });
}

function drawItem(item: Item, root: URL, phase: () => number) {
  const li = el("li", `gs-clog-entry gs-clog-${item.type}`);
  if (item.type === "notice") {
    li.append(...drawNotices(item.notices, phase));
    return li;
  }

  const head = el("p", "gs-clog-subject");
  const short = item.hash.slice(0, 7);
  const subject = el("span", "gs-clog-subject-text", item.subject ?? "Unlisted files updated.");
  head.append(
    item.commitUrl
      ? link(item.commitUrl, "gs-clog-hash", short, true)
      : el("code", "gs-clog-hash", short),
    subject,
  );
  li.append(head);

  // What the revision touched sits in a fold under its subject, closed until asked for.
  const body = el("div", "gs-clog-body");
  const inner = el("div", "gs-clog-body-inner");
  body.append(inner);

  if (item.files.length) {
    const ul = el("ul", "gs-clog-files");
    for (const file of item.files) {
      const row = el("li");
      const status = el("span", "gs-clog-status", STATUS[file.status] ?? file.status);
      status.dataset.status = file.status;
      // The span keeps the link inline, so its underline follows a title across wrapped lines.
      const name = el("span", "gs-clog-name");
      name.append(link(new URL(file.href, root).href, "gs-clog-note", file.title));
      row.append(status, name);
      if (file.editUrl) {
        const edit = link(file.editUrl, "gs-clog-edit", "Edit", true);
        edit.setAttribute("aria-label", `Edit ${file.title} at its source`);
        row.append(edit);
      }
      ul.append(row);
    }
    inner.append(ul);
  }
  if (item.subject && item.unlisted) {
    inner.append(el("p", "gs-clog-unlisted", `+ ${plural(item.unlisted, "unlisted file")}`));
  }
  inner.append(...drawNotices(item.notices, phase));
  if (!inner.childElementCount) return li;

  // The subject itself is the toggle, so the whole row past the hash opens the fold.
  const toggle = el("button", "gs-clog-toggle");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  body.id = `gs-clog-${item.hash}`;
  toggle.setAttribute("aria-controls", body.id);
  toggle.insertAdjacentHTML("beforeend", CHEVRON_ICON);
  subject.replaceWith(toggle);
  toggle.prepend(subject);
  body.inert = true;
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    body.inert = !open;
  });
  li.append(body);
  return li;
}

async function start(mount: HTMLElement) {
  const indexUrl = new URL(mount.dataset.gsChangelog!, window.location.href);
  const siteRoot = new URL("../../", indexUrl);
  const status = mount.querySelector<HTMLElement>(".gs-clog-status");

  let phase = 0;
  const nextPhase = () => phase++;
  const fetchJson = async <T>(url: URL): Promise<T> => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res.json() as Promise<T>;
  };

  let index: Index;
  try {
    index = await fetchJson<Index>(indexUrl);
  } catch {
    if (status) status.textContent = "The changelog couldn't be read.";
    return;
  }
  if (!mount.isConnected) return;

  const key = el("div", "gs-clog-key");
  const legend = (n: Notice, label: string) => {
    const span = el("span", "gs-clog-legend");
    const plate = el("span", "gs-clog-plate");
    plate.innerHTML = NOTICE[n].icon;
    plate.setAttribute("aria-hidden", "true");
    span.append(plate, el("span", "", label));
    return span;
  };
  key.append(
    el("span", "gs-clog-count", plural(index.total, "revision")),
    legend("source", "Source"),
    legend("plugins", "Plugins"),
  );

  const timeline = el("div", "gs-clog-timeline");
  const more = el("button", "gs-clog-more");
  more.type = "button";
  status?.remove();
  mount.append(key, timeline);

  let lastDay = "";
  let list: HTMLOListElement | null = null;
  let next = 0;

  const load = async () => {
    const name = index.pages[next];
    if (!name) return;
    more.disabled = true;
    more.textContent = "Loading…";
    let page: Page;
    try {
      page = await fetchJson<Page>(new URL(name, indexUrl));
    } catch {
      more.disabled = false;
      more.textContent = "Couldn't load — try again";
      return;
    }
    if (!mount.isConnected) return;
    next++;

    for (const item of page.items) {
      if (item.day !== lastDay || !list) {
        lastDay = item.day;
        const section = el("section", "gs-clog-day");
        list = el("ol", "gs-clog-list");
        section.append(dayHeading(item.day), list);
        timeline.append(section);
      }
      list.append(drawItem(item, siteRoot, nextPhase));
    }

    if (next < index.pages.length) {
      more.disabled = false;
      more.textContent = `Earlier changes · page ${next + 1} of ${index.pages.length}`;
      mount.append(more);
    } else {
      more.remove();
      if (index.total === 0) timeline.append(el("p", "gs-clog-unlisted", "No history yet."));
    }
  };

  more.addEventListener("click", () => void load());
  await load();
}

document.addEventListener("nav", () => {
  const mount = document.querySelector<HTMLElement>("[data-gs-changelog]");
  if (!mount || mount.dataset.gsReady) return;
  mount.dataset.gsReady = "true";
  void start(mount);
});
