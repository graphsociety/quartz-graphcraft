import { createRequire } from 'module';
import { readFileSync } from 'fs';

createRequire(import.meta.url);

// src/assets/logo.svg
var logo_default = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 1 54 82" width="540" height="820">\n  <g fill="none" stroke="currentColor" stroke-width="4.5">\n    <path d="M26.03 20.36A22 22 0 0 0 24.53 63.31" />\n    <path d="M33.97 63.64A22 22 0 0 0 52 42H30" />\n    <path d="M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75" />\n  </g>\n  <g fill="currentColor">\n    <circle cx="44" cy="9" r="4.4" />\n    <circle cx="16" cy="75" r="4.4" />\n    <circle cx="30" cy="42" r="5.228" />\n  </g>\n</svg>';

// src/assets/wordstack.svg
var wordstack_default = '<svg width="1765.5" height="685.97" version="1.1" viewBox="0 0 467.12 181.5" xml:space="preserve" xmlns="http://www.w3.org/2000/svg"><g transform="translate(-400.64 -199.16)"><g stroke-width="33.499" aria-label="GRAPHSOCIETY"><path d="m469.44 239.13v31.011q-12.634 11.715-27.68 11.715-8.1548 0-15.391-3.216-7.2359-3.3308-12.634-8.8439-5.3982-5.6279-8.6142-13.094-3.1011-7.5805-3.1011-16.08 0-8.4993 3.1011-16.08 3.216-7.5805 8.4993-13.208 5.3982-5.6279 12.519-8.8439 7.1211-3.3308 15.046-3.3308 7.6954 0 14.587 2.7565 7.0062 2.7566 11.256 7.0062l-4.2497 7.2359q-9.1885-8.8439-21.019-8.8439-6.4319 0-12.06 2.6417-5.6279 2.5268-9.8776 7.0062-4.1348 4.4794-6.5468 10.567-2.412 5.9725-2.412 12.749 0 6.8914 2.412 12.979 2.412 6.0874 6.5468 10.682 4.2497 4.4794 9.7628 7.1211 5.5131 2.6417 11.715 2.6417 5.5131 0 10.911-1.9526 5.3982-2.0674 8.6142-5.2834v-19.066h-18.147v-8.2696zm16.769 41.578v-80.399h31.126q5.7428 0 10.682 1.8377 4.9388 1.8377 8.4994 5.1685 3.6754 3.216 5.7428 7.6954 2.0674 4.3645 2.0674 9.533 0 5.0537-2.0674 9.533-2.0674 4.3645-5.7428 7.6954-3.5605 3.216-8.4994 5.0537-4.824 1.8377-10.567 1.8377h-2.5268l28.369 32.045h-11.486l-28.369-32.045h-8.6142v32.045zm8.6142-72.359v32.275h22.512q3.7902 0 7.1211-1.2634 3.4457-1.2634 5.8576-3.4457 2.5268-2.1823 3.9051-5.0537 1.4931-2.9862 1.4931-6.3171 0-3.4457-1.3783-6.4319-1.3783-2.9863-3.9051-5.1685-2.412-2.1823-5.7428-3.3308-3.3308-1.2634-7.3508-1.2634zm95.79 2.7565-14.816 37.443h29.633zm4.824-10.796 31.815 80.399h-9.0736l-9.533-24.12h-36.065l-9.533 24.12h-9.0736l31.815-80.399zm53.408 40.314h22.397q3.6754 0 7.0062-1.2634 3.3308-1.3783 5.8577-3.5605 2.5268-2.2971 4.02-5.1685 1.4931-2.9862 1.4931-6.2022 0-3.4457-1.3783-6.4319-1.3783-2.9862-3.9051-5.0537-2.412-2.1823-5.8576-3.4457-3.3308-1.2634-7.2359-1.2634h-22.397zm-8.6142-40.429h31.011q5.7428 0 10.682 1.8377 4.9388 1.8377 8.4993 5.1685 3.6754 3.216 5.7428 7.6954 2.0674 4.3645 2.0674 9.533 0 4.9388-2.1823 9.3033-2.1823 4.3645-5.8576 7.6954-3.6754 3.3308-8.6142 5.2834-4.824 1.9526-10.337 1.9526h-22.397v32.045h-8.6142zm124.16 32.275v-32.275h8.6142v80.514h-8.6142v-40.2h-41.693v40.2h-8.6142v-80.514h8.6142v32.275z"/><path d="m407.77 358.95q0.80399 2.7566 2.8714 5.1685 2.0674 2.412 4.9388 4.1348 2.9862 1.7228 6.5468 2.7565 3.6754 0.91885 7.5805 0.91885 4.2497 0 7.8102-1.1486 3.5605-1.2634 6.0874-3.3308 2.6417-2.0674 4.1348-4.9388 1.4931-2.8714 1.4931-6.2022 0-5.7428-4.7091-9.1885-4.5942-3.5605-15.276-5.8576-27.565-5.8577-27.565-22.512 0-4.5942 1.9526-8.3845 2.0674-3.9051 5.628-6.6616 3.5605-2.7566 8.4993-4.2497 4.9388-1.608 10.911-1.608 5.0537 0 9.4182 1.1486 4.4794 1.0337 8.0399 3.1011 3.5605 2.0674 5.9725 5.0537 2.5268 2.8714 3.6754 6.5468l-7.0062 3.216q-1.4931-4.7091-7.1211-7.6954-5.628-2.9862-13.208-2.9862-8.2696 0-13.323 3.4457-5.0537 3.3308-5.0537 8.8439 0 5.1685 5.1685 8.9588 5.2834 3.6754 16.424 6.0874 13.553 2.9862 19.87 8.3845 6.3171 5.2834 6.3171 13.898 0 5.1685-2.1823 9.7628-2.1823 4.4794-6.0874 7.8102-3.7902 3.216-9.0736 5.1685-5.1685 1.8377-11.141 1.8377-4.9388 0-9.533-1.2634-4.5942-1.3783-8.3845-3.7902t-6.6616-5.7428q-2.7565-3.3308-4.1348-7.4656zm130.48-19.755q0-6.8914-2.412-12.864-2.412-6.0874-6.5468-10.567-4.1348-4.4794-9.7628-7.1211-5.6279-2.6417-12.06-2.6417-6.4319 0-12.06 2.6417-5.6279 2.6417-9.7628 7.1211-4.1348 4.4794-6.5468 10.567-2.412 5.9725-2.412 12.864t2.412 12.979q2.412 5.9725 6.6616 10.452 4.2497 4.4794 9.8776 7.1211 5.628 2.6417 11.945 2.6417 6.4319 0 11.945-2.6417 5.628-2.6417 9.7628-7.1211 4.1348-4.4794 6.5468-10.452 2.412-6.0874 2.412-12.979zm-70.292 0.11486q0-8.6142 3.1011-16.195t8.4993-13.094q5.3982-5.628 12.634-8.8439 7.2359-3.3308 15.391-3.3308 8.1548 0 15.276 3.216 7.2359 3.216 12.519 8.8439 5.3982 5.6279 8.4994 13.208 3.1011 7.4656 3.1011 16.08t-3.1011 16.195q-3.1011 7.4656-8.4994 13.094-5.2834 5.6279-12.519 8.8439-7.1211 3.216-15.276 3.216-8.1548 0-15.391-3.216-7.2359-3.216-12.634-8.729-5.3982-5.628-8.4993-13.094-3.1011-7.5805-3.1011-16.195zm157.12 29.977q-4.7091 5.1685-12.175 8.2696-7.4656 3.1011-15.391 3.1011-7.9251 0-15.046-3.216-7.0062-3.3308-12.404-8.9588-5.2834-5.6279-8.4993-13.094-3.1011-7.5805-3.1011-16.08 0-8.4994 3.1011-16.08 3.216-7.5805 8.4993-13.208 5.3982-5.628 12.519-8.8439 7.1211-3.3308 15.161-3.3308 7.9251 0 15.161 3.216 7.3508 3.1011 12.175 8.3845l-5.7428 5.7428q-4.2497-4.3645-9.7628-6.6616-5.3982-2.412-11.486-2.412-6.4319 0-12.06 2.6417-5.628 2.5268-9.8776 7.0062-4.2497 4.4794-6.6616 10.567-2.412 5.9725-2.412 12.864t2.412 12.979q2.5268 5.9725 6.6616 10.567 4.2497 4.4794 9.8776 7.1211 5.7428 2.5268 12.06 2.5268 6.0874 0 11.486-2.2971 5.5131-2.2971 9.6479-6.6616zm24.464-70.292v80.399h-8.6142v-80.399zm20.559 80.399v-80.399h54.097v8.0399h-45.483v24.12h39.97v8.0399h-39.97v32.16h45.483v8.0399zm123.81-72.359h-25.728v72.359h-8.6142v-72.359h-25.728v-8.0399h60.07zm7.6954-8.0399h9.9925l22.971 37.213 23.201-37.213h9.9925l-28.944 46.402 0.11486 33.997h-8.6142l-0.11486-33.997z"/></g></g></svg>\n';

// src/util/svg.ts
var stripSize = (svg, attrs) => svg.replace(
  /<svg\b([^>]*)>/,
  (_2, rest) => `<svg${rest.replace(/\s(width|height)="[^"]*"/g, "")} ${attrs}>`
);
function inlineWordstack(raw) {
  return stripSize(
    raw,
    'class="gs-wordstack-svg" fill="currentColor" aria-hidden="true" focusable="false"'
  );
}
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
inlineWordstack(wordstack_default);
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
                "aria-label": isChat ? "Close sidebar" : "Toggle explorer",
                "aria-pressed": "true",
                title: isChat ? "Close sidebar" : "Explorer",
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
              "aria-label": isChat ? "Open sidebar" : "Open explorer",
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