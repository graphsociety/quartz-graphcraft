import wordstackRaw from "../assets/wordstack.svg";
import { wordstackPaths } from "../util/svg";

// Each section: its label, and the path it lives at.
const navItems = [{ label: "Links", path: "links" }];
// The landing page's own index: its sections, then the pages behind it.
const landingNav = [
  { label: "Programme", href: "#programme" },
  { label: "Apparatus", href: "#apparatus" },
  { label: "About", href: "/about" },
  { label: "Chat", href: "/chat" },
];
const ledger = ["Strange systems department", "Fig 1.1—1.3", "Do not let the network escape"];

const [graphPath, societyPath] = wordstackPaths(wordstackRaw);

/** The ∮-like glyph from the construction plate's `#gs-mark` definition, at header scale. */
export const Glyph = () => (
  <svg class="gs-glyph" viewBox="5 2.5 50 80" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="3.1">
      <path d="M26.03 20.36A22 22 0 0 0 24.53 63.31" />
      <path d="M33.97 63.64A22 22 0 0 0 52 42H30" />
      <path d="M44 9C40 2.5 32 4 31 14L29 70C28 80 20 81.5 16 75" />
    </g>
    <g fill="currentColor">
      <circle cx="44" cy="9" r="4.4" />
      <circle cx="16" cy="75" r="4.4" />
      <circle cx="30" cy="42" r="5.2" />
    </g>
  </svg>
);

/** GRAPH and SOCIETY from the wordstack, set on one line (SOCIETY shifted up and right). */
export const Wordline = () => (
  <svg class="gs-wordline" viewBox="401 198.6 875.2 83.8" aria-hidden="true" focusable="false">
    <path d={graphPath} />
    <path d={societyPath} transform="translate(408.35 -98.69)" />
  </svg>
);

export const Arrow = () => (
  <svg class="gs-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M3.5 12.5l9-9M5 3.5h7.5V11" fill="none" stroke="currentColor" stroke-width="1.5" />
  </svg>
);

const ThemeToggle = () => (
  <button
    type="button"
    class="gs-theme-toggle"
    data-gs-theme-toggle
    aria-label="Dark mode"
    aria-pressed="false"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <mask id="gs-theme-mask">
        <rect width="24" height="24" fill="#fff" />
        <circle class="gs-theme-cutout" cx="12" cy="12" r="7.5" fill="#000" />
      </mask>
      <circle class="gs-theme-core" cx="12" cy="12" r="8.5" mask="url(#gs-theme-mask)" />
      <g class="gs-theme-rays">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line x1="12" y1="1.75" x2="12" y2="3.75" transform={`rotate(${deg} 12 12)`} />
        ))}
      </g>
    </svg>
  </button>
);

/** Opens the Clearance popover (scripts/clearance.inline.ts). */
export const UserButton = () => (
  <button
    type="button"
    class="gs-user"
    data-gs-clearance
    aria-label="Clearance"
    aria-haspopup="dialog"
    aria-expanded="false"
    title="Clearance"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5.5 19.5c.9-3.5 3.5-5.4 6.5-5.4s5.6 1.9 6.5 5.4" />
    </svg>
  </button>
);

const Nav = ({ slug }: { slug: string }) => (
  <nav class="gs-nav" aria-label="Primary">
    {navItems.map(({ label, path }) => (
      <a href={`/${path}`} aria-current={slug.startsWith(path) ? "page" : undefined}>
        {label}
      </a>
    ))}
  </nav>
);

/** Site masthead shared by the landing page and archive views. */
export const Masthead = ({ slug = "", landing = false }: { slug?: string; landing?: boolean }) => (
  <>
    <a class="gs-skip" href="#main">
      Skip to content
    </a>
    {landing ? (
      <header class="gs-masthead gs-landing-bar">
        {/* No brand here: the frontispiece right under the bar carries the mark and name. */}
        <nav class="gs-nav" aria-label="Primary">
          {landingNav.map(({ label, href }) => (
            <a href={href}>{label}</a>
          ))}
        </nav>
        <p class="gs-motto">Strange systems for strange times.</p>
        <ThemeToggle />
      </header>
    ) : (
      <header class="gs-masthead">
        <div class="gs-masthead-bar">
          <a class="gs-brand" href="/" aria-label="Graph Society — home">
            <Glyph />
            <Wordline />
          </a>
          <Nav slug={slug} />
          <ThemeToggle />
          <UserButton />
        </div>
        <div class="gs-ledger">
          {ledger.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </header>
    )}
  </>
);
