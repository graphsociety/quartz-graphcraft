import type { QuartzComponent, QuartzComponentProps } from "@quartz-community/types";
import wordstackRaw from "../assets/wordstack.svg";
import { inlineWordstack } from "../util/svg";
import HairlineFigures, { FeedPlate, ReadoutPlate, ReservoirPlate } from "./HairlineFigure";
import { Glyph, Masthead } from "./Masthead";
import { SheetFooter, sheetFooterStyle } from "./SheetFooter";
import { SpecimenFigure } from "./SpecimenFigure";
import mastheadStyle from "./styles/masthead.scss";
import style from "./styles/home.scss";
// @ts-expect-error inline script is bundled as text
import themeScript from "./scripts/theme.inline.ts";
// @ts-expect-error inline script is bundled as text
import poemScript from "./scripts/poem.inline.ts";
// @ts-expect-error inline script is bundled as text
import programmeScript from "./scripts/programme.inline.ts";
// @ts-expect-error inline script is bundled as text
import benchScript from "./scripts/bench.inline.ts";
// @ts-expect-error inline script is bundled as text
import vennScript from "./scripts/venn.inline.ts";
// @ts-expect-error inline script is bundled as text
import sendScript from "./scripts/send.inline.ts";
import { ARROW, toD } from "./scripts/send-shapes";

// The landing page, set as a research document: a frontispiece (Fig. 0), the definition the name
// stands for, the programme with the evidence each line has, the bench, and how to write.
// Monochrome throughout; the one colour on the page marks a signal in transit.

const wordstack = inlineWordstack(wordstackRaw);

/** The kinds of claim, weakest first. A line of inquiry sits at the strongest it has earned. */
const ladder = ["Speculation", "Hypothesis", "Simulation", "Observation", "Demonstration"] as const;

// Each line of inquiry: what it asks, how far it has got (an index into `ladder`), and what
// would move it on.
const programme = [
  {
    id: "R-01",
    title: "Physical reservoirs",
    question:
      "Can a self-assembled network of silver nanoparticles in a conductive polymer gel serve as the fixed, nonlinear reservoir of a reservoir computer?",
    stage: 1,
    next: "Bench measurements of fading memory and nonlinearity.",
  },
  {
    id: "R-02",
    title: "Growth as programming",
    question:
      "Can fields applied during growth steer the network's topology, so that its architecture becomes an experimental variable rather than an accident?",
    stage: 0,
    next: "A growth model that predicts something checkable.",
  },
  {
    id: "R-03",
    title: "Substrate models",
    question:
      "What do memristive graph models predict about a reservoir's memory capacity before anything is grown?",
    stage: 1,
    next: "Simulations with stated parameters and published code.",
  },
  {
    id: "R-04",
    title: "Minimal readout",
    question:
      "How few channels, and how little training, does a physical reservoir need before its output is useful?",
    stage: 0,
    next: "A task, a baseline, and a number to beat.",
  },
];

/** P ∩ U ∩ A: three discs, the territory where all three overlap hatched. */
const Venn = () => (
  <svg
    class="gs-venn"
    viewBox="14 6 212 182"
    role="img"
    aria-label="Venn diagram of the physically possible, the unexplored and the conceptually absurd; their common intersection is shaded."
    focusable="false"
  >
    <defs>
      <pattern
        id="gs-venn-hatch"
        width="4"
        height="4"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <path d="M0 0V4" />
      </pattern>
      <clipPath id="gs-venn-p">
        <circle cx="92" cy="74" r="56" />
      </clipPath>
      <clipPath id="gs-venn-u">
        <circle cx="148" cy="74" r="56" />
      </clipPath>
    </defs>
    <g clip-path="url(#gs-venn-p)">
      <g clip-path="url(#gs-venn-u)">
        <circle class="gs-venn-core" cx="120" cy="122" r="56" />
      </g>
    </g>
    {/* pathLength 1: the first scroll to the band draws each ring in turn (venn.inline.ts). */}
    <circle class="gs-venn-ring" data-set="p" cx="92" cy="74" r="56" />
    <circle class="gs-venn-ring" data-set="u" cx="148" cy="74" r="56" />
    <circle class="gs-venn-ring" data-set="a" cx="120" cy="122" r="56" />
    <text data-set="p" x="22" y="34">
      P
    </text>
    <text data-set="u" x="210" y="34">
      U
    </text>
    <text data-set="a" x="186" y="178">
      A
    </text>
  </svg>
);

/** One line's place on the ladder: rungs it has reached are inked; the next is drawn open. */
const Rungs = ({ stage }: { stage: number }) => (
  <span class="gs-rungs" role="img" aria-label={`Evidence: ${ladder[stage]}`}>
    {ladder.map((_, i) => (
      <i class={i <= stage ? "is-reached" : i === stage + 1 ? "is-next" : undefined} />
    ))}
  </span>
);

/** A column in elevation: the micrograph for its shaft, drawn capital and base. */
const Column = ({ class: cls }: { class?: string }) => (
  <span class={`gs-strip${cls ? ` ${cls}` : ""}`} aria-hidden="true">
    <svg class="gs-strip-cap" viewBox="0 0 72 36">
      <rect x="0.5" y="0.5" width="71" height="6" />
      <path d="M2 6.5v2h68v-2" />
      <path d="M4 8.5c0 5 2 9 7 9.5M68 8.5c0 5-2 9-7 9.5" />
      <path d="M13 9.5h46" />
      <circle cx="10" cy="15" r="5.5" />
      <circle cx="10" cy="15" r="3" />
      <circle cx="10" cy="15" r="0.9" />
      <circle cx="62" cy="15" r="5.5" />
      <circle cx="62" cy="15" r="3" />
      <circle cx="62" cy="15" r="0.9" />
      <path d="M15.5 16c6 6.5 35 6.5 41 0" />
      <path d="M22 13.5c1.5 3.5 4.5 3.5 6 0M33 13.5c1.5 3.5 4.5 3.5 6 0M44 13.5c1.5 3.5 4.5 3.5 6 0" />
      <rect x="8.5" y="24.5" width="55" height="3" rx="1.5" />
      <path d="M10 27.5v8.5M62 27.5v8.5M10 31.5h52" />
    </svg>
    <span class="gs-strip-shaft" />
    <svg class="gs-strip-base" viewBox="0 0 72 32">
      <path d="M10 0v3.5M62 0v3.5M8.5 3.5h55" />
      <rect x="6.5" y="3.5" width="59" height="5" rx="2.5" />
      <path d="M8.5 8.5c2.5 1.5 2.5 3.5 0 5M63.5 8.5c-2.5 1.5-2.5 3.5 0 5M10 11h52" />
      <rect x="3.5" y="13.5" width="65" height="6" rx="3" />
      <rect x="0.5" y="19.5" width="71" height="12" />
      <path d="M12 22v7M24 22v7M36 22v7M48 22v7M60 22v7" />
    </svg>
  </span>
);

type HomeFrontmatter = { intro?: string; description?: string; title?: string };

const HomeHero: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const frontmatter = fileData.frontmatter as HomeFrontmatter | undefined;
  const headline =
    frontmatter?.title ??
    "Novelty, nanotech, and nonsense: the three stages of speculative engineering.";
  const lede = frontmatter?.description ?? frontmatter?.intro;

  return (
    <div class="gs-home">
      <Masthead landing />
      <main id="main" class="gs-doc">
        {/* ── Frontispiece ─────────────────────────────────────────────── */}
        <section class="gs-front" aria-labelledby="gs-front-title">
          <div class="gs-front-copy">
            <h1 class="gs-lockup">
              <span class="gs-sr">Graph Society</span>
              <Glyph />
              <span class="gs-wordstack" dangerouslySetInnerHTML={{ __html: wordstack }} />
            </h1>
            <p class="gs-headline" id="gs-front-title">
              {headline}
            </p>
            {lede && <p class="gs-lede">{lede}</p>}
            <nav class="gs-front-links" aria-label="Start here">
              <a href="#programme">
                The programme{" "}
                <span class="gs-arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
              <a href="/now">
                Current work{" "}
                <span class="gs-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </nav>
          </div>

          <figure class="gs-frontis">
            <SpecimenFigure labelledBy="gs-frontis-cap" />
            <figcaption id="gs-frontis-cap">
              <span class="gs-fig-no">Fig. 0</span>
              <span>
                A self-assembling nanoparticle network grown
                <br />
                from a gel reservoir. Not to scale.
              </span>
            </figcaption>
          </figure>
          <Column />
        </section>

        {/* ── Definition ───────────────────────────────────────────────── */}
        {/* Three cells ruled like the bench's plates, each tagged at its top corners. */}
        <section class="gs-define" aria-label="Definition">
          <div class="gs-define-set">
            <span class="gs-plate-tag gs-plate-tl">Def 0</span>
            <span class="gs-plate-tag gs-plate-tr">Set</span>
            <p
              class="gs-formula"
              aria-label="Graph Society is the set of x such that x is in P, U and A"
            >
              <span aria-hidden="true">
                <Glyph />
                <span class="gs-formula-eq">=</span>
                <span class="gs-formula-brace">{"{"}</span>
                <i>x</i>
                <span class="gs-formula-bar" />
                <i>x</i>&nbsp;∈&nbsp;
                <span class="gs-formula-cap">
                  <i>P</i>&nbsp;∩&nbsp;<i>U</i>&nbsp;∩&nbsp;<i>A</i>
                </span>
                <span class="gs-formula-brace">{"}"}</span>
              </span>
            </p>
            <dl class="gs-legend">
              <div data-set="p">
                <dt>P</dt>
                <dd>physically possible</dd>
              </div>
              <div data-set="u">
                <dt>U</dt>
                <dd>unexplored</dd>
              </div>
              <div data-set="a">
                <dt>A</dt>
                <dd>conceptually absurd</dd>
              </div>
            </dl>
          </div>
          <div class="gs-define-fig">
            <span class="gs-plate-tag gs-plate-tl">Fig 0.1</span>
            <span class="gs-plate-tag gs-plate-tr">P ∩ U ∩ A</span>
            <Venn />
          </div>
          <div class="gs-define-verse">
            <span class="gs-plate-tag gs-plate-tl">Epigraph</span>
            <span class="gs-plate-tag gs-plate-tr">Book II</span>
            <button
              type="button"
              class="gs-poem"
              lang="la"
              aria-label="Lines after Lucretius, De rerum natura. Translate to English"
              title="Translate to English"
            >
              <span class="gs-poem-verse">
                <span class="gs-poem-line" data-english="Nothing changes without combination.">
                  Nec quicquam commutari sine conciliatu.
                </span>
              </span>
              <span class="gs-poem-verse">
                <span
                  class="gs-poem-line"
                  data-english="It joins one thing to another and produces."
                >
                  Inde aliis aliud coniungit et efficit.
                </span>
              </span>
              <span class="gs-poem-verse">
                <span
                  class="gs-poem-line"
                  data-english="Thus motion ascends from first principles."
                >
                  Sic a principiis ascendit motus.
                </span>
              </span>
              <span class="gs-poem-verse">
                <span class="gs-poem-line" data-english="Sensation from non-sentient things.">
                  Ex non sensibus sensus.
                </span>
              </span>
              {/* Paraphrased, not quoted: "sic a principiis ascendit motus" is II.137; the rest
                gathers book II's atoms, their combinations, and sense from the senseless. */}
              <span class="gs-poem-cite">
                After Lucretius, <cite>De rerum natura</cite> II
              </span>
              <span class="gs-poem-hint" aria-hidden="true">
                Select to translate
              </span>
            </button>
          </div>
        </section>

        {/* ── Premise ──────────────────────────────────────────────────── */}
        <section class="gs-statement" aria-label="Premise">
          <p class="gs-section-no">Premise</p>
          <p class="gs-statement-text">
            We study matter that computes: networks of particles that assemble themselves, conduct,
            and remember.{" "}
            <span>
              The working bet is that some engineering problems are easier to grow than to design.
              The bet may be wrong. We test it in public, slowly.
            </span>
          </p>
        </section>

        {/* ── Programme ────────────────────────────────────────────────── */}
        <section class="gs-section" id="programme" aria-labelledby="gs-programme-title">
          <header class="gs-section-head">
            <p class="gs-section-no">§ 1 · Programme</p>
            <h2 id="gs-programme-title">Every computation has a physics.</h2>
            <div class="gs-section-body">
              <p>
                Conventional computers keep the physics of their materials quiet, so engineers can
                design the logic elsewhere. We study the reverse: nanoparticle networks, gels, and
                self-assembled films whose own dynamics do the computing. We train only a readout.
                Otherwise we try not to interfere.
              </p>
              <p>
                Little of this is established. Each line of inquiry below shows the strongest
                evidence it has so far. Sometimes that evidence is only an argument. Each line also
                names the result that would advance it.
              </p>
            </div>
          </header>

          <div class="gs-ladder-key" aria-hidden="true">
            <span />
            <span />
            <ol>
              {ladder.map((rung, i) => (
                <li>
                  <span>{rung}</span>
                  <b>{i}</b>
                </li>
              ))}
            </ol>
          </div>
          <ol class="gs-programme">
            {programme.map(({ id, title, question, stage, next }) => (
              <li>
                <span class="gs-programme-id">{id}</span>
                <div class="gs-programme-text">
                  <h3>{title}</h3>
                  <p>{question}</p>
                  <p class="gs-programme-next">
                    <span>Next</span> {next}
                  </p>
                </div>
                <div class="gs-programme-stage">
                  <Rungs stage={stage} />
                  <span class="gs-programme-rung">{ladder[stage]}</span>
                </div>
              </li>
            ))}
          </ol>
          <p class="gs-note">
            A line moves up one rung only when its work is published here with its method.
          </p>
        </section>

        {/* ── Apparatus ────────────────────────────────────────────────── */}
        <section class="gs-section" id="apparatus" aria-label="Apparatus">
          <div class="gs-bench">
            <div class="gs-bench-fig">
              <FeedPlate />
              <p class="gs-caption">
                <b>Feed.</b> Six input lines converge on a 6 × 6 microelectrode array. Point at the
                array to send a signal across it.
              </p>
            </div>
            <span class="gs-bench-arrow" aria-hidden="true" />
            <div class="gs-bench-fig">
              <ReservoirPlate />
              <p class="gs-caption">
                <b>Reservoir.</b> Silver nanoparticles suspended in polymer gel over five electrode
                pads. Point at a pad: filaments grow until one route conducts.
              </p>
            </div>
            <span class="gs-bench-arrow" aria-hidden="true" />
            <div class="gs-bench-fig">
              <ReadoutPlate />
              <p class="gs-caption">
                <b>Readout.</b> Pulses leave the gel along six wires into separate channels. Only
                this layer is trained.
              </p>
            </div>
          </div>
          <p class="gs-note">Illustrative schematics, not simulated.</p>
        </section>

        {/* ── Correspondence ───────────────────────────────────────────── */}
        <section class="gs-section gs-letters" aria-labelledby="gs-letters-title">
          <header class="gs-section-head">
            <h2 id="gs-letters-title">Research in public.</h2>
          </header>
          {/* A portico: two of the frontispiece's columns carry a roof whose pediment is the same
              micrograph laid on its side; read, verify and write stand between them. */}
          <div class="gs-portico">
            <div class="gs-portico-roof" aria-hidden="true">
              <span class="gs-portico-tympanum" />
              <svg class="gs-portico-pediment" viewBox="0 0 1000 100" preserveAspectRatio="none">
                <path d="M0 100L500 0L1000 100Z" />
                <path d="M36 100L500 9L964 100" />
              </svg>
              <span class="gs-portico-beam" />
            </div>
            <Column class="gs-portico-col gs-portico-col-l" />
            <div class="gs-columns">
              <div>
                <h3>Read</h3>
                <p>
                  Working notes and the current log are published as they are written, unfinished
                  ones included. Some of it will prove wrong, and that part stays published too.
                </p>
                <p class="gs-links">
                  <a href="/now">
                    Now{" "}
                    <span class="gs-arrow" aria-hidden="true">
                      →
                    </span>
                  </a>
                </p>
              </div>
              <div>
                <h3>Verify</h3>
                <p>
                  Code, figures, and apparatus notes are open, so any result here can be checked
                  against its method. A claim that cannot be reproduced from what is published
                  counts as speculation.
                </p>
                <p class="gs-links">
                  <a href="https://github.com/graphsociety">
                    GitHub{" "}
                    <span class="gs-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                  <a href="/feed.xml">
                    RSS{" "}
                    <span class="gs-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </p>
              </div>
              <div>
                <h3>Write</h3>
                <p>
                  Researchers, laboratories, and funders in unconventional physical learning systems
                  are welcome to write. Send questions, objections, or requests to collaborate.
                </p>
                <p class="gs-links">
                  <a href="mailto:graphsociety@proton.me">
                    Email{" "}
                    <span class="gs-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </p>
              </div>
            </div>
            <Column class="gs-portico-col" />
          </div>
          <div class="gs-write">
            <a href="mailto:graphsociety@proton.me">
              Write to Graph Society{" "}
              <svg
                class="gs-write-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                {ARROW.map((stroke) => (
                  <path d={toD(stroke)} />
                ))}
              </svg>
            </a>
            <p class="gs-write-who">
              Researchers · Laboratories · Funders · Field builders · Writers
            </p>
            <hr class="gs-write-rule" />
            <p class="gs-write-note">
              Unsolicited greetings are accepted and logged.
              <br />
              Correspondence need not have a purpose.
            </p>
          </div>
        </section>
      </main>
      <SheetFooter />
    </div>
  );
};

HomeHero.css = [mastheadStyle, style, HairlineFigures.css, sheetFooterStyle].join("\n");
HomeHero.beforeDOMLoaded = themeScript;
HomeHero.afterDOMLoaded = [
  HairlineFigures.afterDOMLoaded,
  poemScript,
  programmeScript,
  benchScript,
  vennScript,
  sendScript,
].flat() as string[];

export default HomeHero;
