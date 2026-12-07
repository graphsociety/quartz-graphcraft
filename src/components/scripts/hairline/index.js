// The site's mount for hairline figures: what the package's bench does for a figure (inject
// the palette, make the svg, hand over the read-out), without the bench's page around it.
import { HL } from "./kernel.js"
import { mount } from "./loupe.js"
import { mount as mountLatchFigure } from "./latch.js"

const LOUPE = "A ruled index sheet under a reading glass: the glass reads the rows for the query."

export function mountLoupe(stage, onRead, mode) {
  HL.inject(document)
  stage.setAttribute("data-hairline", "loupe")
  stage.setAttribute("role", "img")
  stage.setAttribute("aria-label", LOUPE)
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage)
  let text = ""
  const read = {
    get textContent() {
      return text
    },
    set textContent(value) {
      text = value == null ? "" : String(value)
      onRead(text)
    },
  }
  const handle = mount({ stage, svg, read }, 45, mode)
  return () => {
    handle.destroy()
    svg.remove()
  }
}

const LATCH = "A ruled sheet in a tray, its title showing; a latched lid with a keyhole covers the rest."

/** The latch figure: an inquiry a guest may not open. Same mount as the loupe's. */
export function mountLatch(stage, onRead) {
  HL.inject(document)
  stage.setAttribute("data-hairline", "latch")
  stage.setAttribute("role", "img")
  stage.setAttribute("aria-label", LATCH)
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage)
  let text = ""
  const read = {
    get textContent() {
      return text
    },
    set textContent(value) {
      text = value == null ? "" : String(value)
      onRead(text)
    },
  }
  const handle = mountLatchFigure({ stage, svg, read })
  return () => {
    handle.destroy()
    svg.remove()
  }
}
