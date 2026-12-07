// Changelog notice glyphs, drawn as hairline drafting plates on a 32-unit sheet. Animated
// purely in CSS (styles/changelog.scss); each rests on a still frame when motion is reduced.

/** Website source code: a wireframe globe whose three meridians turn about its axis. */
export const GLOBE_ICON = `<svg class="gs-icon gs-icon-globe" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <path class="gs-icon-axis" d="M16 2.5v2M16 27.5v2"/>
  <circle class="gs-icon-rim" cx="16" cy="16" r="11"/>
  <path class="gs-icon-lat" d="M5 16h22M6.47 10.5h19.06M6.47 21.5h19.06"/>
  <ellipse class="gs-icon-meridian" cx="16" cy="16" rx="11" ry="11"/>
  <ellipse class="gs-icon-meridian" cx="16" cy="16" rx="11" ry="11"/>
  <ellipse class="gs-icon-meridian" cx="16" cy="16" rx="11" ry="11"/>
  <circle class="gs-icon-node" cx="16" cy="5" r="0.9"/>
  <circle class="gs-icon-node" cx="16" cy="27" r="0.9"/>
</svg>`;

/**
 * Website plugins: a plug on its cable, seating into a hatched wall socket. On contact a
 * spark throws off the joint and a pulse of current runs down the cable.
 */
export const PLUG_ICON = `<svg class="gs-icon gs-icon-plug" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <path class="gs-icon-wall-face" d="M25 5v22"/>
  <path class="gs-icon-hatch" d="M25 10l5-5M25 16l5-5M25 22l5-5M25 28l5-5"/>
  <g class="gs-icon-plug-body">
    <path class="gs-icon-cable" d="M-8 27C0 27 1 16 7 16"/>
    <path class="gs-icon-current" d="M-8 27C0 27 1 16 7 16" pathLength="100"/>
    <path class="gs-icon-grip" d="M7 14.5h2M7 17.5h2"/>
    <rect x="9" y="9.5" width="8" height="13" rx="1.6"/>
    <path class="gs-icon-grip" d="M11.6 12.5v7M14.4 12.5v7"/>
    <path class="gs-icon-prong" d="M17 13h4.5M17 19h4.5"/>
  </g>
  <path class="gs-icon-spark" d="M23 10.2l-.9-2.2M21 11.4l-2-1M23 21.8l-.9 2.2M21 20.6l-2 1"/>
</svg>`;
