// `view: git` — the repository's vital signs, drawn in the frame's right aside from
// static/changelog/stats.json. A strip of tabs (scrolled sideways when it overflows) picks one
// reading at a time; each chart redraws to the panel's width. Everything from the JSON goes in
// as text, never markup.

type StatDay = {
  day: string;
  commits: number;
  add: number;
  del: number;
  loc: number;
  files: number;
  dirs: number;
  langs: number[];
};
type Ref = { title: string; href: string; folder: string };
type Stats = {
  generatedAt: string;
  firstCommit: string | null;
  lastCommit: string | null;
  commits: number;
  languages: string[];
  days: StatDay[];
  churn: (Ref & { add: number; del: number })[];
  edits: (Ref & { count: number })[];
  articles: (Ref & { created: string; modified: string })[];
};

type Ctx = { stats: Stats; root: URL; width: number; tip: Tip };
type Tab = { id: string; label: string; draw: (ctx: Ctx) => Node[] };

const SVG_NS = "http://www.w3.org/2000/svg";
const DAY_MS = 86_400_000;
const STORE_KEY = "gs-cstats-tab";
const RAMP = ["var(--cs-l0)", "var(--cs-l1)", "var(--cs-l2)", "var(--cs-l3)", "var(--cs-l4)"];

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

const svg = <K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] => {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
};

const num = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${num.format(Math.abs(n))}`;
const plural = (n: number, word: string) => `${num.format(n)} ${word}${n === 1 ? "" : "s"}`;

const dayDate = (day: string) => new Date(`${day}T12:00:00`);
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const shortDay = (day: string) =>
  dayDate(day).toLocaleDateString("en-US", { month: "short", day: "2-digit" });
const longDay = (day: string) =>
  dayDate(day).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
const daysBetween = (a: string, b: string) =>
  Math.round((dayDate(b).getTime() - dayDate(a).getTime()) / DAY_MS);

/** A span of time in the largest unit that reads well. */
function span(ms: number): { value: string; unit: string } {
  const hours = ms / 3_600_000;
  if (hours < 48) return { value: String(Math.max(1, Math.round(hours))), unit: "hours" };
  const days = hours / 24;
  if (days < 60) return { value: String(Math.round(days)), unit: "days" };
  if (days < 730) return { value: (days / 30.44).toFixed(1).replace(/\.0$/, ""), unit: "months" };
  return { value: (days / 365.25).toFixed(1).replace(/\.0$/, ""), unit: "years" };
}

const noteLink = (root: URL, href: string, className: string) => {
  const a = el("a", className);
  a.href = new URL(href, root).href;
  return a;
};

// ── Tooltip ───────────────────────────────────────────────────────────────────

type Tip = {
  show: (anchor: { x: number; y: number }, title: string, rows: [string, string][]) => void;
  hide: () => void;
};

function makeTip(host: HTMLElement): { node: HTMLElement; tip: Tip } {
  const node = el("div", "gs-cstats-tip");
  node.setAttribute("aria-hidden", "true");
  const tip: Tip = {
    show(anchor, title, rows) {
      node.replaceChildren(el("p", "gs-cstats-tip-title", title));
      for (const [k, v] of rows) {
        const row = el("p", "gs-cstats-tip-row");
        row.append(el("span", "", k), el("span", "gs-cstats-tip-v", v));
        node.append(row);
      }
      node.classList.add("is-on");
      const box = host.getBoundingClientRect();
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      const x = Math.min(Math.max(anchor.x - box.left - w / 2, 4), box.width - w - 4);
      const above = anchor.y - box.top - h - 12;
      node.style.transform = `translate(${x}px, ${above < 0 ? anchor.y - box.top + 16 : above}px)`;
    },
    hide() {
      node.classList.remove("is-on");
    },
  };
  return { node, tip };
}

/** Hover and keyboard focus both raise the tooltip over an HTML mark. */
function hoverable(node: HTMLElement, tip: Tip, title: string, rows: [string, string][]) {
  const show = () => {
    const r = node.getBoundingClientRect();
    tip.show({ x: r.left + r.width / 2, y: r.top }, title, rows);
  };
  node.addEventListener("pointerenter", show);
  node.addEventListener("focus", show);
  node.addEventListener("pointerleave", tip.hide);
  node.addEventListener("blur", tip.hide);
}

// ── Shared pieces ─────────────────────────────────────────────────────────────

function reading(value: string, unit: string, caption: string) {
  const box = el("div", "gs-cstats-reading");
  const line = el("p", "gs-cstats-hero");
  line.append(el("span", "gs-cstats-hero-v", value), el("span", "gs-cstats-hero-u", unit));
  box.append(line, el("p", "gs-cstats-caption", caption));
  return box;
}

function rampKey(low: string, high: string) {
  const key = el("div", "gs-cstats-ramp");
  key.setAttribute("aria-hidden", "true");
  key.append(el("span", "", low));
  for (const fill of RAMP.slice(1)) {
    const swatch = el("i");
    swatch.style.background = fill;
    key.append(swatch);
  }
  key.append(el("span", "", high));
  return key;
}

/** A visually hidden table, so every chart can also be read as rows. */
function srTable(caption: string, head: string[], rows: (string | number)[][]) {
  // Hidden from a wrapper: a table's caption sits outside its box, so it would escape the clip.
  const wrap = el("div", "gs-cstats-sr");
  const table = el("table");
  table.append(el("caption", "", caption));
  const tr = el("tr");
  for (const h of head) tr.append(el("th", "", h));
  table.append(tr);
  for (const row of rows) {
    const r = el("tr");
    for (const cell of row) r.append(el("td", "", String(cell)));
    table.append(r);
  }
  wrap.append(table);
  return wrap;
}

const empty = (text: string) => [el("p", "gs-cstats-empty", text)];

/** Round ticks covering [min, max], about `count` of them. */
function ticks(min: number, max: number, count = 3): number[] {
  if (min === max) return [min];
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(v || 0);
  return out;
}

// ── Line chart ────────────────────────────────────────────────────────────────

type Point = { day: string; y: number };
type Layer = { points: Point[]; fill?: string; top?: number[]; base?: number[] };

/**
 * A time series on one axis: a 2px line, a crosshair that snaps to the nearest day, and the
 * day's reading in the tooltip. `stack` draws filled bands instead (shares summing to 1).
 */
function timeChart(
  ctx: Ctx,
  opts: {
    series: Point[];
    label: string;
    format: (n: number) => string;
    zero?: boolean;
    stack?: { name: string; fill: string; values: number[] }[];
    percent?: boolean;
    /** More of the day's readings for the tooltip, after the series' own. */
    detail?: (i: number) => [string, string][];
  },
) {
  const { width } = ctx;
  const height = 150;
  const pad = { top: 10, right: 8, bottom: 20, left: 36 };
  const days = opts.series.map((p) => p.day);
  const t0 = dayDate(days[0]!).getTime();
  const t1 = dayDate(days.at(-1)!).getTime();
  const inner = { w: width - pad.left - pad.right, h: height - pad.top - pad.bottom };
  const x = (day: string) =>
    t1 === t0
      ? pad.left + inner.w / 2
      : pad.left + ((dayDate(day).getTime() - t0) / (t1 - t0)) * inner.w;

  const ys = opts.series.map((p) => p.y);
  let lo = opts.percent ? 0 : Math.min(...ys, ...(opts.zero ? [0] : []));
  let hi = opts.percent ? 1 : Math.max(...ys, ...(opts.zero ? [0] : []));
  if (lo === hi) {
    lo = lo === 0 ? 0 : lo * 0.9;
    hi = hi === 0 ? 1 : hi * 1.1;
  }
  const marks = ticks(lo, hi);
  lo = Math.min(lo, marks[0]!);
  hi = Math.max(hi, marks.at(-1)!);
  const y = (v: number) => pad.top + inner.h - ((v - lo) / (hi - lo)) * inner.h;

  const chart = svg("svg", {
    class: "gs-cstats-svg",
    viewBox: `0 0 ${width} ${height}`,
    width,
    height,
    role: "img",
    "aria-label": opts.label,
  });

  for (const v of marks) {
    chart.append(
      svg("line", {
        class: v === 0 && opts.zero ? "gs-cstats-zero" : "gs-cstats-grid",
        x1: pad.left,
        x2: width - pad.right,
        y1: y(v),
        y2: y(v),
      }),
    );
    const t = svg("text", {
      class: "gs-cstats-axis",
      x: pad.left - 6,
      y: y(v) + 3,
      "text-anchor": "end",
    });
    t.textContent = opts.percent ? `${Math.round(v * 100)}%` : compact.format(v);
    chart.append(t);
  }
  const xLabels = days.length > 1 ? [days[0]!, days.at(-1)!] : [days[0]!];
  xLabels.forEach((day, i) => {
    const anchor = xLabels.length === 1 ? "middle" : i === 0 ? "start" : "end";
    const t = svg("text", {
      class: "gs-cstats-axis",
      x: x(day),
      y: height - 4,
      "text-anchor": anchor,
    });
    t.textContent = shortDay(day);
    chart.append(t);
  });

  const path = (pts: [number, number][]) =>
    pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join("");

  if (opts.stack) {
    let base = days.map(() => 0);
    for (const band of opts.stack) {
      const top = band.values.map((v, i) => base[i]! + v);
      const edge = days.map((d, i): [number, number] => [x(d), y(top[i]!)]);
      const floor = days.map((d, i): [number, number] => [x(d), y(base[i]!)]).reverse();
      const shape =
        days.length === 1
          ? `M${x(days[0]!) - 6},${y(top[0]!)}H${x(days[0]!) + 6}V${y(base[0]!)}H${x(days[0]!) - 6}Z`
          : `${path(edge)}L${floor.map(([px, py]) => `${px},${py}`).join("L")}Z`;
      chart.append(svg("path", { class: "gs-cstats-band", d: shape, fill: band.fill }));
      base = top;
    }
  } else {
    const pts = opts.series.map((p): [number, number] => [x(p.day), y(p.y)]);
    if (pts.length > 1) chart.append(svg("path", { class: "gs-cstats-line", d: path(pts) }));
    if (pts.length <= 40) {
      for (const [px, py] of pts)
        chart.append(svg("circle", { class: "gs-cstats-dot", cx: px, cy: py, r: 4 }));
    }
  }

  // Crosshair: snaps to the nearest day under the pointer.
  const cross = svg("line", { class: "gs-cstats-cross", y1: pad.top, y2: pad.top + inner.h });
  const focus = svg("circle", { class: "gs-cstats-focus", r: 4 });
  const hit = svg("rect", {
    class: "gs-cstats-hit",
    x: pad.left - 6,
    y: 0,
    width: inner.w + 12,
    height,
  });
  chart.append(cross, focus, hit);

  const move = (evt: PointerEvent) => {
    const box = chart.getBoundingClientRect();
    const px = ((evt.clientX - box.left) / box.width) * width;
    let i = 0;
    for (let j = 1; j < days.length; j++) {
      if (Math.abs(x(days[j]!) - px) < Math.abs(x(days[i]!) - px)) i = j;
    }
    const day = days[i]!;
    const cx = x(day);
    cross.setAttribute("x1", String(cx));
    cross.setAttribute("x2", String(cx));
    chart.classList.add("is-hover");
    const rows: [string, string][] = opts.stack
      ? opts.stack.map((b) => [b.name, opts.format(b.values[i]!)])
      : [[opts.label, opts.format(opts.series[i]!.y)]];
    rows.push(...(opts.detail?.(i) ?? []));
    if (!opts.stack) {
      focus.setAttribute("cx", String(cx));
      focus.setAttribute("cy", String(y(opts.series[i]!.y)));
    }
    const scale = box.width / width;
    const anchorY = opts.stack ? pad.top : y(opts.series[i]!.y);
    ctx.tip.show({ x: box.left + cx * scale, y: box.top + anchorY * scale }, longDay(day), rows);
  };
  hit.addEventListener("pointermove", move);
  hit.addEventListener("pointerdown", move);
  hit.addEventListener("pointerleave", () => {
    chart.classList.remove("is-hover");
    ctx.tip.hide();
  });

  const table = srTable(
    opts.label,
    ["Day", ...(opts.stack ? opts.stack.map((b) => b.name) : [opts.label])],
    days.map((day, i) => [
      longDay(day),
      ...(opts.stack
        ? opts.stack.map((b) => opts.format(b.values[i]!))
        : [opts.format(opts.series[i]!.y)]),
    ]),
  );
  return [chart, table];
}

// ── Tabs ──────────────────────────────────────────────────────────────────────

/**
 * Commits over time: the last year as a calendar, a week per row (oldest at the top) and a
 * weekday per column, each day shaded by its commit count.
 */
const commitsTab: Tab = {
  id: "commits",
  label: "Commits",
  draw({ stats, tip }) {
    if (!stats.days.length) return empty("No commits yet.");
    const counts = new Map(stats.days.map((d) => [d.day, d.commits]));
    const max = Math.max(...counts.values());
    const last = dayDate(stats.generatedAt.slice(0, 10));
    // 53 weeks: from the Sunday a year back to the Saturday ending this week.
    const start = new Date(last.getTime() - 364 * DAY_MS);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(last);
    end.setDate(end.getDate() + (6 - end.getDay()));

    const cal = el("div", "gs-cstats-cal");
    ["S", "M", "T", "W", "T", "F", "S"].forEach((d, i) => {
      const head = el("span", "gs-cstats-cal-day", d);
      head.setAttribute("aria-hidden", "true");
      head.style.gridColumn = String(i + 2);
      cal.append(head);
    });

    // Row 1 holds the weekday initials, so week n sits on row n + 1.
    let week = 0;
    let lastMonth = -1;
    const labels: { week: number; text: string }[] = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (d.getDay() === 0) week++;
      // A month is named on the row holding its first day.
      if (d.getMonth() !== lastMonth) {
        lastMonth = d.getMonth();
        labels.push({ week, text: d.toLocaleDateString("en-US", { month: "short" }) });
      }
      const key = dayKey(d);
      const n = counts.get(key) ?? 0;
      const cell = el("span", "gs-cstats-cal-cell");
      cell.style.gridRow = String(week + 1);
      cell.style.gridColumn = String(d.getDay() + 2);
      if (d > last) cell.classList.add("is-future");
      else {
        cell.style.background = RAMP[n ? Math.max(1, Math.ceil((n / max) * 4)) : 0]!;
        cell.tabIndex = -1;
        hoverable(cell, tip, longDay(key), [["Commits", num.format(n)]]);
      }
      cal.append(cell);
    }
    // The first, partial month goes unnamed when the next label would crowd it.
    labels.forEach((label, i) => {
      if ((labels[i + 1]?.week ?? Infinity) - label.week < 2) return;
      const m = el("span", "gs-cstats-cal-month", label.text);
      m.setAttribute("aria-hidden", "true");
      m.style.gridRow = String(label.week + 1);
      cal.append(m);
    });
    cal.style.gridTemplateRows = `auto repeat(${week}, var(--cs-row))`;

    const active = stats.days.filter((d) => d.commits).length;
    return [
      reading(num.format(stats.commits), "commits", `on ${plural(active, "active day")}`),
      cal,
      rampKey("Less", "More"),
      srTable(
        "Commits per day",
        ["Day", "Commits"],
        stats.days.map((d) => [longDay(d.day), d.commits]),
      ),
    ];
  },
};

/**
 * Net lines of code: lines added less lines removed, as a running total, so the line ends at
 * the headline figure. Each day's own change is in the tooltip.
 */
const netTab: Tab = {
  id: "net",
  label: "Net LOC",
  draw(ctx) {
    const { stats } = ctx;
    if (!stats.days.length) return empty("No commits yet.");
    let total = 0;
    const series = stats.days.map((d) => ({ day: d.day, y: (total += d.add - d.del) }));
    return [
      reading(signed(total), "lines", "net change, all time"),
      ...timeChart(ctx, {
        series,
        label: "Net lines",
        format: signed,
        zero: true,
        detail: (i) => {
          const d = stats.days[i]!;
          return [
            ["That day", signed(d.add - d.del)],
            ["Added", signed(d.add)],
            ["Removed", signed(-d.del)],
          ];
        },
      }),
    ];
  },
};

/** File churn: the published notes rewritten most, by lines added plus removed. */
const churnTab: Tab = {
  id: "churn",
  label: "Churn",
  draw({ stats, root, tip }) {
    if (!stats.churn.length) return empty("No published notes have changed yet.");
    const max = Math.max(...stats.churn.map((c) => c.add + c.del));
    const list = el("ol", "gs-cstats-bars");
    for (const c of stats.churn) {
      const total = c.add + c.del;
      const row = el("li");
      const a = noteLink(root, c.href, "gs-cstats-bar");
      const head = el("span", "gs-cstats-bar-head");
      const name = el("span", "gs-cstats-bar-name");
      if (c.folder) name.append(el("span", "gs-cstats-dim", `${c.folder} / `));
      name.append(c.title);
      head.append(name, el("span", "gs-cstats-bar-v", num.format(total)));
      const track = el("span", "gs-cstats-bar-track");
      const fill = el("span", "gs-cstats-bar-fill");
      fill.style.width = `${Math.max(1.5, (total / max) * 100)}%`;
      track.append(fill);
      a.append(head, track);
      hoverable(a, tip, c.title, [
        ...(c.folder ? [["Folder", c.folder] as [string, string]] : []),
        ["Added", signed(c.add)],
        ["Removed", signed(-c.del)],
        ["Churn", num.format(total)],
      ]);
      row.append(a);
      list.append(row);
    }
    return [
      el("p", "gs-cstats-caption", "Lines added + removed, per note"),
      list,
      srTable(
        "File churn",
        ["Note", "Added", "Removed"],
        stats.churn.map((c) => [c.title, c.add, c.del]),
      ),
    ];
  },
};

type Rect = { x: number; y: number; w: number; h: number };

/** Squarified treemap: rows laid along the short side, kept as near square as they'll go. */
function squarify(values: number[], box: Rect): Rect[] {
  const total = values.reduce((s, v) => s + v, 0);
  const out: Rect[] = new Array(values.length);
  const area = box.w * box.h;
  let rest = { ...box };
  let i = 0;
  while (i < values.length) {
    const side = Math.min(rest.w, rest.h);
    const row: number[] = [];
    let worst = Infinity;
    let j = i;
    for (; j < values.length; j++) {
      const next = [...row, (values[j]! / total) * area];
      const sum = next.reduce((s, v) => s + v, 0);
      const ratio = Math.max(
        ...next.map((a) =>
          Math.max((side * side * a) / (sum * sum), (sum * sum) / (side * side * a)),
        ),
      );
      if (ratio > worst) break;
      worst = ratio;
      row.push(next.at(-1)!);
    }
    const sum = row.reduce((s, v) => s + v, 0);
    const thick = sum / side;
    let offset = 0;
    row.forEach((a, k) => {
      const len = a / thick;
      out[i + k] =
        rest.w >= rest.h
          ? { x: rest.x, y: rest.y + offset, w: thick, h: len }
          : { x: rest.x + offset, y: rest.y, w: len, h: thick };
      offset += len;
    });
    rest =
      rest.w >= rest.h
        ? { x: rest.x + thick, y: rest.y, w: rest.w - thick, h: rest.h }
        : { x: rest.x, y: rest.y + thick, w: rest.w, h: rest.h - thick };
    i = j;
  }
  return out;
}

/** File modification frequency: a treemap of published notes by commits that touched them. */
const editsTab: Tab = {
  id: "edits",
  label: "Edits",
  draw({ stats, root, width, tip }) {
    if (!stats.edits.length) return empty("No published notes have changed yet.");
    // Every note gets a tile; past a few hundred they'd be specks, so the tail folds into one.
    const LIMIT = 300;
    const shown = stats.edits.slice(0, LIMIT);
    const rest = stats.edits.slice(LIMIT);
    const restCount = rest.reduce((s, e) => s + e.count, 0);
    const values = [...shown.map((e) => e.count), ...(restCount ? [restCount] : [])];
    const height = Math.round(width * 0.8);
    const rects = squarify(values, { x: 0, y: 0, w: width, h: height });
    const max = Math.max(...shown.map((e) => e.count));

    const map = el("div", "gs-cstats-tree");
    map.style.height = `${height}px`;
    rects.forEach((r, i) => {
      const entry = shown[i];
      const tile = entry
        ? noteLink(root, entry.href, "gs-cstats-tile")
        : el("span", "gs-cstats-tile is-rest");
      Object.assign(tile.style, {
        left: `${r.x}px`,
        top: `${r.y}px`,
        width: `${r.w}px`,
        height: `${r.h}px`,
        background: entry ? RAMP[Math.max(1, Math.ceil((entry.count / max) * 4))] : "",
      });
      if (entry) tile.classList.toggle("is-deep", entry.count / max > 0.5);
      const title = entry ? entry.title : `${plural(rest.length, "other note")}`;
      const count = entry ? entry.count : restCount;
      if (r.w > 54 && r.h > 30) {
        tile.classList.add("is-named");
        tile.append(
          el("span", "gs-cstats-tile-name", title),
          el("span", "gs-cstats-tile-v", num.format(count)),
        );
      }
      if (!entry) tile.tabIndex = 0;
      hoverable(tile, tip, title, [
        ["Commits", num.format(count)],
        ...(entry?.folder ? [["Folder", entry.folder] as [string, string]] : []),
      ]);
      map.append(tile);
    });
    return [
      el("p", "gs-cstats-caption", "Commits touching each note"),
      map,
      rampKey("Fewer", "More"),
      srTable(
        "File modification frequency",
        ["Note", "Commits"],
        stats.edits.map((e) => [e.title, e.count]),
      ),
    ];
  },
};

/** Repository age: one reading, with the dates and pace behind it. */
const ageTab: Tab = {
  id: "age",
  label: "Age",
  draw({ stats }) {
    if (!stats.firstCommit || !stats.lastCommit) return empty("No commits yet.");
    const first = new Date(stats.firstCommit);
    const age = span(new Date(stats.generatedAt).getTime() - first.getTime());
    const days = Math.max(
      1,
      daysBetween(stats.firstCommit.slice(0, 10), stats.generatedAt.slice(0, 10)) + 1,
    );
    const tiles = el("div", "gs-cstats-tiles");
    const tile = (k: string, v: string) => {
      const t = el("div", "gs-cstats-tile-k");
      t.append(el("span", "gs-cstats-k", k), el("span", "gs-cstats-v", v));
      tiles.append(t);
    };
    tile("First commit", longDay(stats.firstCommit.slice(0, 10)));
    tile("Last commit", longDay(stats.lastCommit.slice(0, 10)));
    tile("Commits / day", (stats.commits / days).toFixed(1));
    tile("Active days", `${num.format(stats.days.length)} of ${num.format(days)}`);
    return [reading(age.value, age.unit, "since the first commit"), tiles];
  },
};

/** Article file age: every published note as a cell, shaded by how long ago it was added. */
const articlesTab: Tab = {
  id: "articles",
  label: "Article age",
  draw({ stats, root, tip }) {
    if (!stats.articles.length) return empty("No published notes yet.");
    const today = stats.generatedAt.slice(0, 10);
    const ages = stats.articles.map((a) => daysBetween(a.created, today));
    const max = Math.max(...ages, 1);
    const groups = new Map<string, number[]>();
    stats.articles.forEach((a, i) => {
      const key = a.folder || "Root";
      groups.set(key, [...(groups.get(key) ?? []), i]);
    });

    const wrap = el("div", "gs-cstats-ages");
    for (const [folder, idx] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
      const group = el("div", "gs-cstats-age-group");
      const head = el("p", "gs-cstats-age-head");
      head.append(el("span", "", folder), el("span", "gs-cstats-dim", num.format(idx.length)));
      const cells = el("div", "gs-cstats-age-cells");
      for (const i of idx) {
        const a = stats.articles[i]!;
        const age = ages[i]!;
        const cell = noteLink(root, a.href, "gs-cstats-age-cell");
        cell.style.background = RAMP[Math.max(1, Math.ceil((age / max) * 4))]!;
        cell.setAttribute("aria-label", `${a.title}, ${plural(age, "day")} old`);
        hoverable(cell, tip, a.title, [
          ["Added", longDay(a.created)],
          ["Last edit", longDay(a.modified)],
          ["Age", plural(age, "day")],
        ]);
        cells.append(cell);
      }
      group.append(head, cells);
      wrap.append(group);
    }
    const mean = ages.reduce((s, a) => s + a, 0) / ages.length;
    return [
      reading(
        mean < 10 ? mean.toFixed(1) : String(Math.round(mean)),
        "days",
        "mean age of a published note",
      ),
      wrap,
      rampKey("New", "Old"),
    ];
  },
};

type Series = {
  id: string;
  label: string;
  value?: (d: StatDay, i: number, all: StatDay[]) => number;
  format?: (n: number) => string;
};
const SERIES: Series[] = [
  { id: "loc", label: "Lines", value: (d) => d.loc },
  { id: "add", label: "Additions", value: (d) => d.add },
  { id: "del", label: "Deletions", value: (d) => d.del },
  { id: "churn", label: "Churn", value: (d) => d.add + d.del },
  { id: "files", label: "Files", value: (d) => d.files },
  { id: "dirs", label: "Directories", value: (d) => d.dirs },
  { id: "langs", label: "Languages" },
  {
    id: "avg",
    label: "Avg file size",
    value: (d) => (d.files ? d.loc / d.files : 0),
    format: (n) => `${n.toFixed(1)} lines`,
  },
  {
    id: "commits",
    label: "Commits",
    value: (_d, i, all) => all.slice(0, i + 1).reduce((s, d) => s + d.commits, 0),
  },
];
const CAPTION: Record<string, string> = {
  loc: "Tracked lines of code",
  add: "Lines added per day",
  del: "Lines removed per day",
  churn: "Lines added + removed per day",
  files: "Tracked files",
  dirs: "Directories",
  langs: "Share of lines by language",
  avg: "Mean lines per file",
  commits: "Commits, running total",
};
let seriesChoice = "loc";

/** Repository evolution: one series at a time, picked from a row of chips. */
const evolutionTab: Tab = {
  id: "evolution",
  label: "Evolution",
  draw(ctx) {
    const { stats } = ctx;
    if (!stats.days.length) return empty("No commits yet.");
    const chips = el("div", "gs-cstats-chips");
    chips.setAttribute("role", "radiogroup");
    chips.setAttribute("aria-label", "Series");
    const out = el("div", "gs-cstats-series");

    const draw = () => {
      const s = SERIES.find((x) => x.id === seriesChoice) ?? SERIES[0]!;
      for (const chip of chips.children) {
        chip.setAttribute("aria-checked", String((chip as HTMLElement).dataset.id === s.id));
      }
      const nodes: Node[] = [el("p", "gs-cstats-caption", CAPTION[s.id]!)];
      if (s.id === "langs") {
        const shares = stats.days.map((d) => {
          const total = d.langs.reduce((a, b) => a + b, 0) || 1;
          return d.langs.map((n) => n / total);
        });
        const bands = stats.languages.map((name, li) => ({
          name,
          fill: name === "Other" ? "var(--cs-other)" : `var(--cs-c${li + 1})`,
          values: shares.map((row) => row[li]!),
        }));
        nodes.push(
          ...timeChart(ctx, {
            series: stats.days.map((d) => ({ day: d.day, y: 0 })),
            label: "Language share",
            format: (n) => `${(n * 100).toFixed(1)}%`,
            stack: bands,
            percent: true,
          }),
        );
        // The legend carries each language's current share, so no slot leans on colour alone.
        const legend = el("ul", "gs-cstats-legend");
        bands.forEach((b) => {
          const li = el("li");
          const swatch = el("i");
          swatch.style.background = b.fill;
          li.append(
            swatch,
            el("span", "", b.name),
            el("span", "gs-cstats-dim", `${(b.values.at(-1)! * 100).toFixed(1)}%`),
          );
          legend.append(li);
        });
        nodes.push(legend);
      } else {
        const fmt = s.format ?? ((n: number) => num.format(Math.round(n)));
        nodes.push(
          ...timeChart(ctx, {
            series: stats.days.map((d, i, all) => ({ day: d.day, y: s.value!(d, i, all) })),
            label: s.label,
            format: fmt,
            zero: true,
          }),
        );
      }
      out.replaceChildren(...nodes);
    };

    for (const s of SERIES) {
      const chip = el("button", "gs-cstats-chip", s.label);
      chip.type = "button";
      chip.dataset.id = s.id;
      chip.setAttribute("role", "radio");
      chip.addEventListener("click", () => {
        seriesChoice = s.id;
        draw();
      });
      chips.append(chip);
    }
    draw();
    return [chips, out];
  },
};

const TABS: Tab[] = [commitsTab, netTab, churnTab, editsTab, ageTab, articlesTab, evolutionTab];

// ── Panel ─────────────────────────────────────────────────────────────────────

const stored = () => {
  try {
    return localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
};
const store = (id: string) => {
  try {
    localStorage.setItem(STORE_KEY, id);
  } catch {
    // Private windows and blocked storage just forget the tab.
  }
};

async function start(panel: HTMLElement, url: URL) {
  const status = panel.querySelector<HTMLElement>(".gs-cstats-empty");
  let stats: Stats;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    stats = (await res.json()) as Stats;
  } catch {
    if (status) status.textContent = "The stats couldn't be read.";
    return;
  }
  if (!panel.isConnected) return;
  status?.remove();

  const { node: tipNode, tip } = makeTip(panel);
  const strip = el("div", "gs-cstats-strip");
  const tabs = el("div", "gs-cstats-tabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Repository stats");
  const ink = el("span", "gs-cstats-ink");
  ink.setAttribute("aria-hidden", "true");
  const body = el("div", "gs-cstats-body");
  body.setAttribute("role", "tabpanel");
  body.id = "gs-cstats-body";

  // Arrows step the strip a page at a time; they fade out at either end.
  const arrow = (dir: -1 | 1) => {
    const b = el("button", `gs-cstats-arrow gs-cstats-arrow-${dir < 0 ? "prev" : "next"}`);
    b.type = "button";
    b.tabIndex = -1;
    b.setAttribute("aria-hidden", "true");
    b.innerHTML = `<svg viewBox="0 0 16 16"><path d="${dir < 0 ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"}"/></svg>`;
    b.addEventListener("click", () =>
      tabs.scrollBy({ left: dir * tabs.clientWidth * 0.7, behavior: "smooth" }),
    );
    return b;
  };
  const prev = arrow(-1);
  const next = arrow(1);
  const edges = () => {
    const max = tabs.scrollWidth - tabs.clientWidth;
    strip.classList.toggle("at-start", tabs.scrollLeft <= 1);
    strip.classList.toggle("at-end", tabs.scrollLeft >= max - 1);
  };
  tabs.addEventListener("scroll", edges, { passive: true });

  let current = TABS.find((t) => t.id === stored()) ?? TABS[0]!;
  let drawnWidth = 0;
  const buttons = TABS.map((tab) => {
    const b = el("button", "gs-cstats-tab", tab.label);
    b.type = "button";
    b.id = `gs-cstats-tab-${tab.id}`;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", body.id);
    b.addEventListener("click", () => select(tab, true));
    tabs.append(b);
    return b;
  });
  tabs.append(ink);

  // The content box, without the panel's side padding.
  const width = () => {
    const css = getComputedStyle(body);
    const pad = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
    return Math.max(200, Math.floor(body.clientWidth - pad));
  };
  const render = () => {
    tip.hide();
    drawnWidth = width();
    body.replaceChildren(
      ...current.draw({ stats, root: new URL("../../", url), width: drawnWidth, tip }),
    );
  };
  const place = (smooth: boolean) => {
    const b = buttons[TABS.indexOf(current)]!;
    ink.style.width = `${b.offsetWidth}px`;
    ink.style.transform = `translateX(${b.offsetLeft}px)`;
    const left = b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2;
    tabs.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  };
  function select(tab: Tab, focus = false) {
    current = tab;
    store(tab.id);
    buttons.forEach((b, i) => {
      const on = TABS[i] === tab;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    body.setAttribute("aria-labelledby", `gs-cstats-tab-${tab.id}`);
    if (focus) buttons[TABS.indexOf(tab)]!.focus({ preventScroll: true });
    place(focus);
    render();
  }

  tabs.addEventListener("keydown", (evt) => {
    const i = TABS.indexOf(current);
    const to =
      evt.key === "ArrowRight"
        ? (i + 1) % TABS.length
        : evt.key === "ArrowLeft"
          ? (i - 1 + TABS.length) % TABS.length
          : evt.key === "Home"
            ? 0
            : evt.key === "End"
              ? TABS.length - 1
              : -1;
    if (to < 0) return;
    evt.preventDefault();
    select(TABS[to]!, true);
  });

  strip.append(prev, tabs, next);
  panel.append(strip, body, tipNode);
  select(current);
  edges();

  // Redraw to the panel's width; the observer lets go once the page navigates away (the SPA
  // morphs the aside in place, so the panel's node may live on as some other component).
  const resize = new ResizeObserver(() => {
    if (!panel.isConnected || !panel.contains(body)) return resize.disconnect();
    edges();
    place(false);
    if (Math.abs(width() - drawnWidth) > 4) render();
  });
  resize.observe(body);
  document.addEventListener("prenav", () => resize.disconnect(), { once: true });
}

document.addEventListener("nav", () => {
  const mount = document.querySelector<HTMLElement>("[data-gs-changelog-stats]");
  if (!mount) return;
  const aside = document.querySelector<HTMLElement>("#gsn-app .gsn-aside");
  if ((aside ?? mount.parentElement)?.querySelector(".gs-cstats")) return;

  const panel = el("section", "gs-cstats");
  panel.setAttribute("aria-label", "Repository stats");
  panel.append(el("h3", "", "Repository"), el("p", "gs-cstats-empty", "Reading the history…"));
  if (aside) aside.prepend(panel);
  else mount.before(panel);
  void start(panel, new URL(mount.dataset.gsChangelogStats!, window.location.href));
});

// A module to the type checker, so its names stay out of the other inline scripts' scope.
export {};
