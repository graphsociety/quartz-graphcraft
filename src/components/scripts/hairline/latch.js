/**
 * Latch: an inquiry a guest may not open. Its sheet lies in a shallow tray; the first rows,
 * its title, show; a lid with a keyhole covers the rest. On draw-in the rows rule themselves
 * and the lid settles. Pointed at, the lid lifts a little and drops back: it is latched, and
 * the keyhole takes the bright edge. Nothing else moves.
 */
import { HL } from "./kernel.js"

const { Cam, circ, disposer, extremes, fit, mk, poly, pointer, prism, proj, facing, register, ringAt, rings, seg, tdone, tset, tval, tween, unproj } = HL

// The tray (SW × SH, TT deep) and its R rows; each row's title and rule end, never uniform.
const SW = 140, SH = 104, TT = 4, R = 6, RY0 = 16, RG = 14, PAD = 14
const TITLE = [34, 22, 30, 18, 27, 24], END = [118, 96, 124, 104, 86, 112]
// The lid: from LY0 down the tray, its rest height LZ, LT thick; the keyhole at its middle.
const LY0 = 40, LZ = 7, LT = 3, KX = SW / 2, KY = (LY0 + SH - 4) / 2, KR = 4.2

const rowY = (i) => RY0 + i * RG
const shift = (ring, x, y) => ring.map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }))

export function mount({ stage, svg, read }) {
  const bag = disposer()
  const C = Cam(45, 0.5, 1.87)
  fit(C, [[0, 0, 0], [SW, 0, 0], [0, SH, 0], [SW, SH, 0], [0, LY0, LZ + 20], [SW, SH, LZ + 20]], 200, 160)
  const P = proj(C), front = facing(C)
  const g = mk("g", {}, svg)

  // the tray
  const [outer, inner] = rings(0, 0, SW, SH, 6, 1.4)
  const tray = prism(P, front, outer, inner, 0, TT)
  mk("path", { d: tray.sil, class: "sil" }, g)
  mk("path", { d: tray.crease, class: "nf lo" }, g)

  // the rows on the sheet: the first two (the title) ruled bright, the rest dim
  const rows = []
  for (let i = 0; i < R; i++) {
    const title = mk("path", { class: i < 2 ? "nf" : "nf lo" }, g)
    const rule = mk("path", { class: "nf lo" }, g)
    rows.push({ y: rowY(i), title, rule, grow: tween(0), last: -1 })
  }

  // the guides from the lid down to the tray, then the lid and its keyhole
  const drops = mk("path", { class: "nf dash" }, g)
  const lidSil = mk("path", { class: "sil" }, g), lidCr = mk("path", { class: "nf lo" }, g)
  const hole = mk("path", { class: "nf lo" }, g), slot = mk("path", { class: "nf lo" }, g)
  const [lidRing, lidInner] = rings(4, LY0, SW - 4, SH - 4, 5, 1.2)
  const keyRing = shift(circ(KR, 32), KX, KY)
  const [slotRing] = rings(KX - 1.6, KY + KR - 0.6, KX + 1.6, KY + KR + 7, 1.4, 0.5)

  const lift = tween(16)
  let last = ""

  function draw(now) {
    rows.forEach((r, i) => {
      const k = tval(r.grow, now)
      if (Math.abs(k - r.last) < 1e-3) return
      r.last = k
      const tx = PAD + TITLE[i] * Math.min(1, k * 1.6)
      const ex = PAD + (END[i] - PAD) * k
      r.title.setAttribute("d", k > 0 ? seg(P(PAD, r.y, TT), P(tx, r.y, TT)) : "")
      r.rule.setAttribute("d", ex > tx + 2 ? seg(P(tx + 3, r.y, TT), P(ex, r.y, TT)) : "")
    })
    const z = LZ + tval(lift, now)
    const key = z.toFixed(2)
    if (key === last) return
    last = key
    const lid = prism(P, front, lidRing, lidInner, z, z + LT)
    lidSil.setAttribute("d", lid.sil)
    lidCr.setAttribute("d", lid.crease)
    hole.setAttribute("d", poly(ringAt(P, keyRing, z + LT)))
    slot.setAttribute("d", poly(ringAt(P, slotRing, z + LT)))
    const [l, rt] = extremes(P, lidRing)
    drops.setAttribute("d", seg(P(l.u, l.v, z), P(l.u, l.v, TT)) + seg(P(rt.u, rt.v, z), P(rt.u, rt.v, TT)))
  }

  const B = register(stage, (_dt, now) => {
    draw(now)
    return !tdone(lift, now) || rows.some((r) => !tdone(r.grow, now))
  })
  bag.add(B.unregister)

  // the drawing in: rows rule out top to bottom, the lid settles over them
  {
    const now = performance.now()
    rows.forEach((r, i) => tset(r.grow, 1, now, 80 + i * 60))
    tset(lift, 0, now, 260)
    B.wake()
  }

  // pointed at, the lid tries to lift and drops back; the keyhole lights while pointed at
  let tries = 0
  bag.add(pointer(stage, {
    move: ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, LZ + LT)
      const over = wx > 0 && wx < SW && wy > LY0 - 6 && wy < SH
      if (!over) return leave()
      if (hole.classList.contains("hi")) return
      hole.classList.replace("lo", "hi")
      slot.classList.replace("lo", "hi")
      read.textContent = "latched"
      const now = performance.now(), n = ++tries
      tset(lift, 3, now, 0)
      setTimeout(() => {
        if (n === tries) {
          tset(lift, 0, performance.now(), 0)
          B.wake()
        }
      }, 180)
      B.wake()
    },
    leave,
  }))
  function leave() {
    if (!hole.classList.contains("hi")) return
    hole.classList.replace("hi", "lo")
    slot.classList.replace("hi", "lo")
    read.textContent = "sealed"
  }

  read.textContent = "sealed"
  bag.add(() => svg.replaceChildren())
  return { destroy: bag.dispose }
}
