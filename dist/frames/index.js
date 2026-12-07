import { createRequire } from 'module';
import { readFileSync } from 'fs';

createRequire(import.meta.url);

// src/assets/logo.svg
var logo_default = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 1 54 82" width="540" height="820">\n  <g fill="none" stroke="currentColor" stroke-width="4.5">\n    <path d="M26.03 20.36A22 22 0 0 0 24.53 63.31" />\n    <path d="M33.97 63.64A22 22 0 0 0 52 42H30" />\n    <path d="M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75" />\n  </g>\n  <g fill="currentColor">\n    <circle cx="44" cy="9" r="4.4" />\n    <circle cx="16" cy="75" r="4.4" />\n    <circle cx="30" cy="42" r="5.228" />\n  </g>\n</svg>';
var l;
l = { __e: function(n2, l2, u3, t2) {
  for (var i2, r2, o2; l2 = l2.__; ) if ((i2 = l2.__c) && !i2.__) try {
    if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n2)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n2, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
  } catch (l3) {
    n2 = l3;
  }
  throw n2;
} }, "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);

// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var f2 = 0;
function u2(e2, t2, n2, o2, i2, u3) {
  t2 || (t2 = {});
  var a2, c2, p2 = t2;
  if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
  var l2 = { type: e2, props: p2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i2, __self: u3 };
  if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
  return l.vnode && l.vnode(l2), l2;
}

// src/components/SheetFooter.tsx
var CODE39 = {
  "0": "000110100",
  "1": "100100001",
  "2": "001100001",
  "3": "101100000",
  "4": "000110001",
  "5": "100110000",
  "6": "001110000",
  "7": "000100101",
  "8": "100100100",
  "9": "001100100",
  G: "000001101",
  S: "001000110",
  "-": "010000101",
  "*": "010010100"
};
var WIDE = 3;
function code39(text) {
  const bars2 = [];
  let x2 = 0;
  for (const ch of `*${text}*`) {
    [...CODE39[ch]].forEach((bit, k) => {
      const w2 = bit === "1" ? WIDE : 1;
      if (k % 2 === 0) bars2.push([x2, w2]);
      x2 += w2;
    });
    x2 += 1;
  }
  return { bars: bars2, width: x2 - 1 };
}
var SHEET = "GS-0001";
var { bars, width } = code39(SHEET);
var Barcode = () => /* @__PURE__ */ u2(
  "svg",
  {
    class: "gs-barcode",
    viewBox: `0 0 ${width} 32`,
    preserveAspectRatio: "none",
    style: `--gs-barcode-units: ${width}`,
    role: "img",
    "aria-label": `Barcode: ${SHEET}`,
    children: bars.map(([x2, w2]) => /* @__PURE__ */ u2("rect", { x: x2, width: w2, height: 32 }))
  }
);

// src/frames/GraphSocietyFrame.tsx
var Header = ({ children }) => children.length > 0 ? /* @__PURE__ */ u2("header", { children }) : null;
var endsWith = (s2, suffix) => s2 === suffix || s2.endsWith("/" + suffix);
var simplifySlug = (slug) => {
  const trimmed = endsWith(slug, "index") ? slug.slice(0, -"index".length) : slug;
  const res = trimmed.startsWith("/") ? trimmed.slice(1) : trimmed;
  return res.length === 0 ? "/" : res;
};
var slots = (components) => components;
var pathToRoot = (slug) => slug.split("/").filter((x2) => x2 !== "").slice(0, -1).map(() => "..").join("/") || ".";
var withoutFrontmatter = (source) => source.replace(/^\uFEFF?---[\t ]*\r?\n(?:[^\n]*\n)*?(?:---|\.\.\.)[\t ]*(?:\r?\n|$)/, "");
var HIDEABLE = /* @__PURE__ */ new Set(["title", "breadcrumb", "created", "updated", "readtime", "description"]);
function hiddenParts(value) {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[\s,]+/) : [];
  const parts = list.map((v2) => String(v2).trim().toLowerCase()).filter((v2) => HIDEABLE.has(v2));
  return parts.length ? [...new Set(parts)].join(" ") : void 0;
}
var SPRITE = `
<clipPath id="gsn-clip" clipPathUnits="userSpaceOnUse"><rect x="-10" y="-1.2" width="700" height="61.2"/></clipPath>
<g id="gsn-m-g" fill="none" stroke="currentColor"><path d="M26.03 20.36A22 22 0 0 0 24.53 63.31"/><path d="M33.97 63.64A22 22 0 0 0 52 42H30"/></g>
<g id="gsn-m-s"><path d="M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75" fill="none" stroke="currentColor"/><circle cx="44" cy="9" r="4.4" fill="currentColor"/><circle cx="16" cy="75" r="4.4" fill="currentColor"/></g>
<g id="gsn-mark" stroke-width="4.5"><use href="#gsn-m-g"/><use href="#gsn-m-s"/><circle cx="30" cy="42" r="5.2" fill="currentColor"/></g>
<g id="gsn-graph" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#gsn-clip)">
  <path d="M51.07 12.32A27.5 27.5 0 1 0 57.5 30H32"/>
  <path transform="translate(76 0)" d="M2.5 60V2.5H26A14.75 14.75 0 0 1 26 32H2.5M22 32L42 60"/>
  <path transform="translate(128 0)" d="M2 62L24 6L46 62M10.6 40H37.4"/>
  <path transform="translate(186 0)" d="M2.5 60V2.5H24A15.25 15.25 0 0 1 24 33H2.5"/>
  <path transform="translate(238 0)" d="M2.5 0V60M42.5 0V60M2.5 30H42.5"/>
</g>
<g id="gsn-society" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#gsn-clip)">
  <path transform="translate(322 0)" d="M26.75 10.72A12.5 12.5 0 1 0 8.09 25.42L21.91 34.58A12.5 12.5 0 1 1 3.25 49.28"/>
  <circle transform="translate(365 0)" cx="30" cy="30" r="27.5"/>
  <path transform="translate(437 0)" d="M51.07 12.32A27.5 27.5 0 1 0 51.07 47.68"/>
  <path transform="translate(505 0)" d="M2.5 0V60"/>
  <path transform="translate(524 0)" d="M40 2.5H2.5V57.5H40M2.5 30H36"/>
  <path transform="translate(576 0)" d="M0 2.5H44M22 2.5V60"/>
  <path transform="translate(624 0)" d="M-1 -6L22 31L45 -6M22 31V60"/>
</g>
<g id="gsn-lock-stacked">
  <use href="#gsn-mark" stroke-width="3.1" transform="translate(-11.02 -8.63) scale(1.917)"/>
  <g transform="translate(122 0)"><use href="#gsn-graph"/><use href="#gsn-society" transform="translate(-322 84)"/></g>
</g>`;
var FONTS = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,600&family=DM+Sans:ital,wght@0,400;0,500;1,400;1,500&display=swap";
var ICONS = {
  copy: `<path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>`,
  // Tabler file-search.
  search: `<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M12 21h-5a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v4.5"/><path d="M14 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0"/><path d="M18.5 19.5l2.5 2.5"/>`,
  graph: `<path d="M3 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M14 15a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M9 17l5 -1.5"/><path d="M6.5 8.5l7.81 5.37"/><path d="M7 7l8 -1"/>`,
  skills: `<path d="M6 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 4a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M16 20a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M11 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M21 12a2 2 0 1 0 -4 0a2 2 0 0 0 4 0"/><path d="M5.058 18.306l2.88 -4.606"/><path d="M10.061 10.303l2.877 -4.604"/><path d="M10.065 13.705l2.876 4.6"/><path d="M15.063 5.7l2.881 4.61"/>`,
  // Tabler layout-sidebar-left-collapse / -expand: the Explorer toggle shows the one it would do.
  sideCollapse: `<path d="M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12"/><path d="M9 4v16"/><path d="M15 10l-2 2l2 2"/>`,
  sideExpand: `<path d="M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12"/><path d="M9 4v16"/><path d="M14 10l2 2l-2 2"/>`,
  theme: `<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/>`,
  // Tabler book.
  reader: `<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6l0 13"/><path d="M12 6l0 13"/><path d="M21 6l0 13"/>`,
  // Kept in step with TAG_ICON in components/scripts/graphsociety.inline.ts, which redraws the tabs.
  tag: `<path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.4 1.4 0 0 1 0 2l-6.1 6.1a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/>`,
  // Kept in step with FOLDER_ICON in components/scripts/graphsociety.inline.ts.
  folder: `<path d="M5 19l2.757 -7.351a1 1 0 0 1 .936 -.649h12.307a1 1 0 0 1 .986 1.164l-.996 5.211a2 2 0 0 1 -1.964 1.625h-14.026a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v2"/>`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
  // Kept in step with LINKS_ICON in components/scripts/graphsociety.inline.ts (Tabler link).
  links: `<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>`,
  // Tabler messages: opens Chat.
  chat: `<path d="M21 14l-3 -3h-7a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1h9a1 1 0 0 1 1 1v10"/><path d="M14 15v2a1 1 0 0 1 -1 1h-7l-3 3v-10a1 1 0 0 1 1 -1h2"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18"/>`
};
var Icon = ({ name }) => /* @__PURE__ */ u2(
  "svg",
  {
    class: "gsn-i",
    viewBox: "0 0 24 24",
    "aria-hidden": "true",
    dangerouslySetInnerHTML: { __html: ICONS[name] }
  }
);
var GraphSocietyFrame = {
  name: "graphsociety",
  render(props) {
    const { componentData } = props;
    const header = slots(props.header);
    const beforeBody = slots(props.beforeBody);
    const afterBody = slots(props.afterBody);
    const left = slots(props.left);
    const right = slots(props.right);
    const footer = slots(props.footer);
    const Content = props.pageBody;
    const { cfg, fileData, allFiles } = componentData;
    const slug = fileData.slug;
    const simple = simplifySlug(slug);
    const root = pathToRoot(slug);
    const isChat = slug === "chat";
    const title = fileData.frontmatter?.title ?? simple;
    const copyMarkdown = fileData.frontmatter?.copy === true && fileData.filePath ? withoutFrontmatter(readFileSync(fileData.filePath, "utf8")) : void 0;
    const words = fileData.text ? fileData.text.trim().split(/\s+/u).filter(Boolean).length : 0;
    const backlinks = allFiles.filter((f3) => f3.links?.includes(simple)).length;
    const outgoing = new Set(fileData.links ?? []).size;
    const path = `${cfg.baseUrl ?? ""}/${simple === "/" ? "" : simple}`;
    const slugsWithView = (view) => allFiles.filter((f3) => f3.frontmatter?.view === view && f3.slug).map((f3) => f3.slug);
    const construction = slugsWithView("construction");
    const changelogs = slugsWithView("git");
    return /* @__PURE__ */ u2(
      "div",
      {
        class: "gsn-app",
        id: "gsn-app",
        "data-gsn-construction": JSON.stringify(construction),
        "data-gsn-git": JSON.stringify(changelogs),
        "data-gsn-skills-fullscreen": JSON.stringify(slugsWithView("skills-fullscreen")),
        "data-gsn-links": JSON.stringify(slugsWithView("links")),
        "data-gsn-apron": process.env.APRON_URL || void 0,
        "data-gsn-comms-page": isChat ? "" : void 0,
        children: [
          /* @__PURE__ */ u2("link", { rel: "stylesheet", href: FONTS }),
          /* @__PURE__ */ u2("svg", { class: "gsn-sprite", width: "0", height: "0", "aria-hidden": "true", children: /* @__PURE__ */ u2("defs", { dangerouslySetInnerHTML: { __html: SPRITE } }) }),
          /* @__PURE__ */ u2("nav", { class: "gsn-rail", "aria-label": "Main", children: [
            isChat ? /* @__PURE__ */ u2(
              "a",
              {
                class: "gsn-rail-home",
                href: root,
                "aria-label": `${cfg.pageTitle} home`,
                title: `${cfg.pageTitle} home`,
                dangerouslySetInnerHTML: { __html: logo_default }
              }
            ) : /* @__PURE__ */ u2(
              "button",
              {
                class: "gsn-r",
                "data-gsn-action": "reader",
                "aria-label": "Reader mode",
                "aria-pressed": "false",
                title: "Reader mode",
                children: /* @__PURE__ */ u2(Icon, { name: "reader" })
              }
            ),
            !isChat && /* @__PURE__ */ u2(
              "button",
              {
                class: "gsn-r",
                "data-gsn-action": "search",
                "aria-label": "Search notes",
                "aria-keyshortcuts": "Meta+K Control+K",
                title: "Search - Shortcut \u2318+K",
                children: [
                  /* @__PURE__ */ u2(Icon, { name: "search" }),
                  /* @__PURE__ */ u2("span", { class: "gsn-kbd", "aria-hidden": "true", children: "\u2318K" })
                ]
              }
            ),
            !isChat && /* @__PURE__ */ u2(
              "button",
              {
                class: "gsn-r",
                "data-gsn-action": "graph",
                "aria-label": "Open global graph",
                title: "Global graph - Shortcut G",
                children: /* @__PURE__ */ u2(Icon, { name: "graph" })
              }
            ),
            /* @__PURE__ */ u2(
              "button",
              {
                class: "gsn-r",
                "data-gsn-action": "side",
                "aria-label": "Toggle explorer",
                "aria-pressed": "true",
                title: "Explorer",
                children: [
                  /* @__PURE__ */ u2("span", { class: "gsn-side-open", children: /* @__PURE__ */ u2(Icon, { name: "sideCollapse" }) }),
                  /* @__PURE__ */ u2("span", { class: "gsn-side-closed", children: /* @__PURE__ */ u2(Icon, { name: "sideExpand" }) })
                ]
              }
            ),
            /* @__PURE__ */ u2(
              "button",
              {
                class: "gsn-r",
                "data-gsn-action": "comms",
                "aria-label": "Chat",
                "aria-pressed": "false",
                "aria-controls": "gsn-comms",
                title: "Chat",
                children: /* @__PURE__ */ u2("svg", { class: "gsn-i", viewBox: "0 0 24 24", "aria-hidden": "true", children: /* @__PURE__ */ u2(
                  "path",
                  {
                    "data-gsn-comms-icon": true,
                    "data-chat": "M21 14 C20 13 19 12 18 11 C15.667 11 13.333 11 11 11 C10.448 11 10 10.552 10 10 C10 8 10 6 10 4 C10 3.448 10.448 3 11 3 C14 3 17 3 20 3 C20.552 3 21 3.448 21 4 C21 7.333 21 10.667 21 14 M14 15 C14 15.667 14 16.333 14 17 C14 17.552 13.552 18 13 18 C10.667 18 8.333 18 6 18 C5 19 4 20 3 21 C3 17.667 3 14.333 3 11 C3 10.448 3.448 10 4 10 C4.667 10 5.333 10 6 10",
                    "data-back": "M21 12 C19 12 17 12 15 12 C13 12 11 12 9 12 C7.333 12 5.667 12 4 12 C4 12 4 12 4 12 C5.667 12 7.333 12 9 12 C11.333 12 13.667 12 16 12 C17.667 12 19.333 12 21 12 C21 12 21 12 21 12 M11 19 C10.667 18.667 10.333 18.333 10 18 C9.667 17.667 9.333 17.333 9 17 C8 16 7 15 6 14 C5.333 13.333 4.667 12.667 4 12 C5 11 6 10 7 9 C7.333 8.667 7.667 8.333 8 8 C9 7 10 6 11 5",
                    d: "M21 14 C20 13 19 12 18 11 C15.667 11 13.333 11 11 11 C10.448 11 10 10.552 10 10 C10 8 10 6 10 4 C10 3.448 10.448 3 11 3 C14 3 17 3 20 3 C20.552 3 21 3.448 21 4 C21 7.333 21 10.667 21 14 M14 15 C14 15.667 14 16.333 14 17 C14 17.552 13.552 18 13 18 C10.667 18 8.333 18 6 18 C5 19 4 20 3 21 C3 17.667 3 14.333 3 11 C3 10.448 3.448 10 4 10 C4.667 10 5.333 10 6 10"
                  }
                ) })
              }
            ),
            /* @__PURE__ */ u2("div", { class: "gsn-sp" }),
            /* @__PURE__ */ u2(
              "button",
              {
                class: "gsn-r",
                "data-gsn-action": "theme",
                "aria-label": "Toggle light or dark",
                title: "Theme",
                children: /* @__PURE__ */ u2(Icon, { name: "theme" })
              }
            )
          ] }),
          /* @__PURE__ */ u2("div", { class: "gsn-side", children: [
            /* @__PURE__ */ u2("header", { class: "gsn-side-head", children: [
              /* @__PURE__ */ u2("a", { href: root, "aria-label": cfg.pageTitle, children: /* @__PURE__ */ u2("svg", { viewBox: "-2 -4 474 152", role: "img", "aria-label": "Graph Society", children: /* @__PURE__ */ u2("use", { href: "#gsn-lock-stacked" }) }) }),
              /* @__PURE__ */ u2("p", { title: "The order and connection of ideas ~ Spinoza", children: "Ordo et connexio idearum" }),
              /* @__PURE__ */ u2("div", { class: "gsn-comms-server" })
            ] }),
            /* @__PURE__ */ u2("div", { class: "gsn-side-scroll", children: [
              /* @__PURE__ */ u2("div", { class: "gsn-comms-side" }),
              left.map((BodyComponent) => /* @__PURE__ */ u2(BodyComponent, { ...componentData }))
            ] }),
            /* @__PURE__ */ u2("div", { class: "gsn-comms-me" })
          ] }),
          /* @__PURE__ */ u2(
            "div",
            {
              class: "gsn-side-resize",
              role: "separator",
              "aria-orientation": "vertical",
              "aria-label": "Resize explorer",
              "aria-valuemin": 200,
              "aria-valuemax": 560,
              tabindex: 0,
              title: "Drag to resize \xB7 drag closed to collapse \xB7 double-click to reset"
            }
          ),
          /* @__PURE__ */ u2(
            "button",
            {
              class: "gsn-burger",
              "data-gsn-action": "side",
              "aria-label": "Open explorer",
              "aria-expanded": "false",
              children: [
                /* @__PURE__ */ u2(Icon, { name: "menu" }),
                /* @__PURE__ */ u2(Icon, { name: "close" })
              ]
            }
          ),
          /* @__PURE__ */ u2("div", { class: "gsn-work", children: [
            /* @__PURE__ */ u2("div", { class: "gsn-tabs", role: "tablist", children: /* @__PURE__ */ u2("div", { class: "gsn-tab on", role: "presentation", children: /* @__PURE__ */ u2("button", { class: "gsn-t", role: "tab", "aria-selected": "true", children: [
              (slug === "tags" || slug.startsWith("tags/")) && /* @__PURE__ */ u2(Icon, { name: "tag" }),
              fileData.frontmatter?.view === "skills-fullscreen" && /* @__PURE__ */ u2(Icon, { name: "skills" }),
              fileData.frontmatter?.view === "links" && /* @__PURE__ */ u2(Icon, { name: "links" }),
              slug.endsWith("/index") && !slug.startsWith("tags/") && !["git", "skills-fullscreen", "links"].includes(
                fileData.frontmatter?.view
              ) && /* @__PURE__ */ u2(Icon, { name: "folder" }),
              /* @__PURE__ */ u2("span", { children: title })
            ] }) }) }),
            /* @__PURE__ */ u2("div", { class: "gsn-stage", children: [
              slug === "chat" && /* @__PURE__ */ u2("div", { class: "gsn-comms-boot", role: "status", "aria-label": "Opening Chat", children: [
                /* @__PURE__ */ u2("svg", { class: "gsn-comms-boot-mark", viewBox: "-4 -2 68 88", "aria-hidden": "true", children: /* @__PURE__ */ u2("use", { href: "#gsn-mark" }) }),
                /* @__PURE__ */ u2("span", { class: "gsn-comms-boot-dots", "aria-hidden": "true", children: [
                  /* @__PURE__ */ u2("i", {}),
                  /* @__PURE__ */ u2("i", {}),
                  /* @__PURE__ */ u2("i", {})
                ] })
              ] }),
              /* @__PURE__ */ u2("div", { class: "gsn-scroll", children: /* @__PURE__ */ u2("div", { class: "gsn-note center", "data-hide": hiddenParts(fileData.frontmatter?.hide), children: [
                copyMarkdown !== void 0 && /* @__PURE__ */ u2("div", { class: "gsn-copy-actions", children: [
                  /* @__PURE__ */ u2(
                    "button",
                    {
                      type: "button",
                      class: "gsn-copy",
                      "aria-label": "Copy article as Markdown",
                      title: "Copy article as Markdown",
                      children: [
                        /* @__PURE__ */ u2(Icon, { name: "copy" }),
                        /* @__PURE__ */ u2("span", { class: "gsn-copy-label", "aria-hidden": "true" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ u2("span", { class: "gsn-copy-status", role: "status", "aria-live": "polite" }),
                  /* @__PURE__ */ u2(
                    "script",
                    {
                      type: "application/json",
                      "data-gsn-copy-source": true,
                      dangerouslySetInnerHTML: {
                        __html: JSON.stringify(copyMarkdown).replace(/</g, "\\u003c")
                      }
                    }
                  )
                ] }),
                /* @__PURE__ */ u2("div", { class: "page-header", children: [
                  /* @__PURE__ */ u2(Header, { children: header.map((HeaderComponent) => /* @__PURE__ */ u2(HeaderComponent, { ...componentData })) }),
                  /* @__PURE__ */ u2("div", { class: "popover-hint", children: [
                    beforeBody.map((BodyComponent) => /* @__PURE__ */ u2(BodyComponent, { ...componentData })),
                    typeof fileData.frontmatter?.description === "string" && fileData.frontmatter.description.trim() && // The page's own summary. It is last here, but the stylesheet sets it
                    // straight under the title (_note.scss), above the dates and tags.
                    /* @__PURE__ */ u2("p", { class: "gsn-lede", children: fileData.frontmatter.description.trim() })
                  ] })
                ] }),
                /* @__PURE__ */ u2(Content, { ...componentData }),
                /* @__PURE__ */ u2("div", { class: "page-footer", children: afterBody.map((BodyComponent) => /* @__PURE__ */ u2(BodyComponent, { ...componentData })) }),
                fileData.frontmatter?.view !== "skills-fullscreen" && /* @__PURE__ */ u2("div", { class: "gsn-colophon", children: [
                  footer.map((FooterComponent) => /* @__PURE__ */ u2(FooterComponent, { ...componentData })),
                  /* @__PURE__ */ u2(Barcode, {}),
                  /* @__PURE__ */ u2("p", { class: "gsn-sheet-id", children: [
                    SHEET,
                    " \xB7 ",
                    /* @__PURE__ */ u2("a", { href: "/", children: "graphsociety.org" })
                  ] })
                ] })
              ] }) }),
              /* @__PURE__ */ u2("section", { class: "gsn-comms", id: "gsn-comms", "aria-label": "Chat", hidden: true }),
              right.length > 0 && /* @__PURE__ */ u2("aside", { class: "gsn-aside", children: right.map((BodyComponent) => /* @__PURE__ */ u2(BodyComponent, { ...componentData })) })
            ] })
          ] }),
          /* @__PURE__ */ u2("footer", { class: "gsn-status", children: [
            /* @__PURE__ */ u2("span", { children: path }),
            /* @__PURE__ */ u2("span", { class: "gsn-status-r", children: [
              /* @__PURE__ */ u2("span", { children: [
                words,
                " words"
              ] }),
              /* @__PURE__ */ u2("span", { children: [
                backlinks,
                " backlinks"
              ] }),
              /* @__PURE__ */ u2("span", { children: [
                outgoing,
                " outgoing"
              ] }),
              /* @__PURE__ */ u2("span", { children: [
                allFiles.length,
                " notes"
              ] })
            ] })
          ] })
        ]
      }
    );
  }
};

export { GraphSocietyFrame };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map