import style from "./styles/footer.scss";
import wordstackRaw from "../assets/wordstack.svg";
import { inlineWordstack } from "../util/svg";
import { Glyph } from "./Masthead";

// The drawing sheet's title block: a sheet barcode and number on the left, the
// institution's logo and stamp on the right, each a mark over a line of mono caps.

const wordstack = inlineWordstack(wordstackRaw);

// Code 39, bar/space/bar/… for the characters the sheet number uses; 1 is a wide element.
const CODE39: Record<string, string> = {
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
  "*": "010010100",
};
const WIDE = 3;

/** The bars of `text` in Code 39, as [x, width] in narrow units, and the total width. */
function code39(text: string) {
  const bars: [number, number][] = [];
  let x = 0;
  for (const ch of `*${text}*`) {
    [...CODE39[ch]].forEach((bit, k) => {
      const w = bit === "1" ? WIDE : 1;
      if (k % 2 === 0) bars.push([x, w]);
      x += w;
    });
    x += 1; // the narrow gap between characters
  }
  return { bars, width: x - 1 };
}

export const SHEET = "GS-0001";
const { bars, width } = code39(SHEET);

export const Barcode = () => (
  <svg
    class="gs-barcode"
    viewBox={`0 0 ${width} 32`}
    preserveAspectRatio="none"
    style={`--gs-barcode-units: ${width}`}
    role="img"
    aria-label={`Barcode: ${SHEET}`}
  >
    {bars.map(([x, w]) => (
      <rect x={x} width={w} height={32} />
    ))}
  </svg>
);

export const SheetFooter = () => (
  <footer class="gs-sheet-footer">
    <div class="gs-sheet-footer-inner">
      <a class="gs-back-top" href="#top">
        Back to top <span aria-hidden="true">↑</span>
      </a>
      <div class="gs-sheet-id">
        <Barcode />
        <p>{SHEET} · graphsociety.org</p>
      </div>
      <div class="gs-sheet-mark">
        <a class="gs-sheet-lockup" href="/" aria-label="Graph Society home">
          <Glyph />
          <span class="gs-wordstack" dangerouslySetInnerHTML={{ __html: wordstack }} />
        </a>
        <p class="gs-sheet-stamp">
          <span>Do not scale drawing</span>
          <span>Experimental systems lab</span>
          <span>Change the graph, change the world</span>
        </p>
      </div>
    </div>
  </footer>
);

export const sheetFooterStyle = style;
