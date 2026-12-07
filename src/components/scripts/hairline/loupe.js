/**
 * Loupe: a ruled index sheet with a reading glass over it, after @lucasmarkes/hairline.
 * `idle` (nothing typed): rows rule themselves in from the glass's row; the pointer moves the
 * glass on a spring and the row beneath takes the bright edge. `empty` (no results): the glass
 * reads every row, finds nothing, and its reticle turns a quarter into a null.
 */
import { HL } from "./kernel.js"

const {
  Cam, circ, clamp, disposer, extremes, facing, fit, lerp, mk, place, pointer, poly, prism,
  proj, rad, register, ringAt, rings, seg, spring, stepS, tdone, tset, tval, tween, unproj,
} = HL

// The sheet (SW × SH, ST thick, R rows); each row's title length and rule end, never uniform.
const SW = 140, SH = 104, ST = 3, R = 6, RY0 = 20, RG = 13, PAD = 16
const TITLE = [30, 22, 38, 18, 27, 24], END = [116, 92, 124, 104, 82, 110]
// The glass: lens radius, rim, height, handle; its rest over row 2, off-centre; ms per row read.
const LR = 17, RIM = 2.4, LZ = 24, HL_LEN = 28, HL_W = 7, REST = [92, RY0 + RG + 2], ROW_MS = 380

const rowY = (i) => RY0 + i * RG
const shift = (ring, x, y) => ring.map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }))
/** A ring laid along angle phi (radians) from (x, y): rotates samples and their normals. */
const turn = (ring, x, y, phi) => {
  const c = Math.cos(phi), s = Math.sin(phi)
  return ring.map((q) => ({
    u: x + q.u * c - q.v * s, v: y + q.u * s + q.v * c,
    nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c,
  }))
}

export function mount({ stage, svg, read }, value, mode = "idle") {
  const bag = disposer()
  let stag = value

  const C = Cam(45, 0.5, 1.72)
  fit(C, [[0, 0, 0], [SW, 0, 0], [0, SH, 0], [SW, SH, 0], [SW, 0, LZ + 18], [0, 0, LZ + 18],
    [SW + LR + HL_LEN - 10, SH - 12, LZ], [SW - 18, SH - 12, LZ]], 200, 160)
  const P = proj(C), front = facing(C)

  const g = mk("g", {}, svg)

  // the sheet: a thin plate, so its silhouette and one crease
  const [outer, inner] = rings(0, 0, SW, SH, 5, 1.4)
  const sheet = prism(P, front, outer, inner, 0, ST)
  mk("path", { d: sheet.sil, class: "sil" }, g)
  mk("path", { d: sheet.crease, class: "nf lo" }, g)

  // the rows: a tab mark, a title stroke and the rest of the rule, plus an end dot
  const rows = []
  for (let i = 0; i < R; i++) {
    const y = rowY(i)
    const tab = mk("path", { class: "nf lo" }, g), title = mk("path", { class: "nf" }, g), rule = mk("path", { class: "nf lo" }, g)
    const end = mk("circle", { r: 1.1, class: "dot off" }, g)
    const [tr] = rings(PAD - 9, y - 2.6, PAD - 4, y + 2.6, 1.2, 0.6)
    tab.setAttribute("d", poly(ringAt(P, tr, ST)))
    rows.push({ y, title, rule, end, grow: tween(0), last: -1 })
  }

  // the guides from the glass down to the sheet, and the dot where it looks
  const drops = mk("path", { class: "nf dash" }, g)
  const spot = mk("circle", { r: 1.3, class: "dot m" }, g)

  // the glass: lens rim (a thin ring, unfilled: it is glass), reticle, handle
  const lensSil = mk("path", { class: "nf hi" }, g), lensIn = mk("path", { class: "nf lo" }, g)
  const reticle = mk("path", { class: "nf lo" }, g), hSil = mk("path", { class: "sil" }, g)
  const hCr = mk("path", { class: "nf lo" }, g), ferrule = mk("path", { class: "nf lo" }, g)

  const ring0 = circ(LR, 48), hole0 = circ(LR - RIM, 48)
  const [hRing, hInner] = rings(0, -HL_W / 2, HL_LEN, HL_W / 2, HL_W / 2, 1)
  const PHI = rad(25) // the handle runs down and right on screen, as a glass is held

  const lx = spring(REST[0]), ly = spring(REST[1])
  const lift = tween(16), twist = tween(0)

  let act = -1, held = false, last = ""
  const startRow = Math.round((REST[1] - RY0) / RG)
  const sweep = { on: mode === "empty", t0: Infinity, row: -1, done: false }
  /** Ends the reading: every row has been seen, and the reticle turns to a null. */
  function finish(now) {
    sweep.on = false
    sweep.done = true
    tset(twist, -90, now, 0)
    reticle.classList.remove("lo")
    rows.forEach((r) => r.end.classList.replace("off", "m"))
  }

  function draw(now) {
    const x = lx.x, y = ly.x, z = LZ + tval(lift, now), th = tval(twist, now)
    const key = [x, y, z, th].map((n) => n.toFixed(2)).join()
    rows.forEach((r, i) => {
      const k = tval(r.grow, now)
      if (Math.abs(k - r.last) < 1e-3) return
      r.last = k
      const tx = PAD + TITLE[i] * clamp(k * 1.6, 0, 1)
      const ex = lerp(PAD, END[i], k)
      r.title.setAttribute("d", k > 0 ? seg(P(PAD, r.y, ST), P(tx, r.y, ST)) : "")
      r.rule.setAttribute("d", ex > tx + 2 ? seg(P(tx + 3, r.y, ST), P(ex, r.y, ST)) : "")
      place(r.end, P(END[i] + 6, r.y, ST))
      r.end.setAttribute("visibility", k > 0.98 ? "visible" : "hidden")
    })
    if (key === last) return
    last = key

    const ring = shift(ring0, x, y), hole = shift(hole0, x, y)
    const lens = prism(P, front, ring, hole, z, z + 2)
    lensSil.setAttribute("d", lens.sil)
    lensIn.setAttribute("d", poly(ringAt(P, hole, z + 2)))
    const a = rad(th), rr = LR - RIM - 1
    reticle.setAttribute("d", seg(P(x - rr * Math.cos(a), y - rr * Math.sin(a), z + 2), P(x + rr * Math.cos(a), y + rr * Math.sin(a), z + 2)))

    const [l, rt] = extremes(P, ring)
    drops.setAttribute("d", seg(P(l.u, l.v, z), P(l.u, l.v, ST)) + seg(P(rt.u, rt.v, z), P(rt.u, rt.v, ST)))
    place(spot, P(x, y, ST))

    const hx = x + (LR + 0.5) * Math.cos(PHI), hy = y + (LR + 0.5) * Math.sin(PHI)
    const h = prism(P, front, turn(hRing, hx, hy, PHI), turn(hInner, hx, hy, PHI), z, z + HL_W * 0.6)
    hSil.setAttribute("d", h.sil)
    hCr.setAttribute("d", h.crease)
    const fx = hx + 6 * Math.cos(PHI), fy = hy + 6 * Math.sin(PHI), nx = -Math.sin(PHI) * (HL_W / 2 - 0.6), ny = Math.cos(PHI) * (HL_W / 2 - 0.6)
    ferrule.setAttribute("d", seg(P(fx - nx, fy - ny, z + HL_W * 0.6), P(fx + nx, fy + ny, z + HL_W * 0.6)))
  }

  /** Gives the bright edge to row i (-1 gives it back to the glass) and names it. */
  function choose(i, label) {
    if (i === act && !label) return
    act = i
    rows.forEach((r, k) => r.title.classList.toggle("hi", k === i))
    lensSil.classList.toggle("hi", i < 0)
    read.textContent = label ?? (i < 0 ? "rest" : `row ${i + 1}`)
  }

  const B = register(stage, (dt, now) => {
    if (sweep.on && now >= sweep.t0) {
      const s = (now - sweep.t0) / ROW_MS, i = Math.floor(s)
      if (i >= R) {
        finish(now)
        lx.t = REST[0]
        ly.t = REST[1]
        choose(-1, "0 found")
      } else {
        const f = s - i, x0 = PAD + 6, x1 = END[i] - 8
        lx.t = i % 2 ? lerp(x1, x0, f) : lerp(x0, x1, f)
        ly.t = rowY(i)
        if (i !== sweep.row) {
          if (sweep.row >= 0) rows[sweep.row].end.classList.replace("off", "m")
          sweep.row = i
          choose(i, `row ${i + 1}·0`)
        }
      }
    }
    let moving = sweep.on
    if (stepS(lx, dt)) moving = true
    if (stepS(ly, dt)) moving = true
    draw(now)
    if (!tdone(lift, now) || !tdone(twist, now)) moving = true
    rows.forEach((r) => { if (!tdone(r.grow, now)) moving = true })
    return moving
  })
  bag.add(B.unregister)

  // the drawing in: rows rule themselves out from the glass's row, the glass lowers
  {
    const now = performance.now()
    rows.forEach((r, i) => tset(r.grow, 1, now, 80 + Math.abs(i - startRow) * stag))
    tset(lift, 0, now, 120)
    sweep.t0 = now + 80 + R * stag + 420
    B.wake()
  }

  // the pointer, on the sheet's top plane, which never moves (rule 01)
  bag.add(pointer(stage, {
    move: ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, ST)
      if (wx < -10 || wx > SW + 10 || wy < -10 || wy > SH + 10) return leave()
      held = true
      if (sweep.on) finish(performance.now())
      lx.t = clamp(wx, 18, SW - 18)
      ly.t = clamp(wy, 12, SH - 12)
      const i = Math.round((ly.t - RY0) / RG)
      choose(i >= 0 && i < R && Math.abs(ly.t - rowY(i)) < RG / 2 ? i : -1)
      B.wake()
    },
    leave,
  }))
  function leave() {
    if (!held) return
    held = false
    lx.t = REST[0]
    ly.t = REST[1]
    if (sweep.done) choose(-1, "0 found")
    else if (!sweep.on) choose(-1)
    B.wake()
  }

  read.textContent = mode === "empty" ? "reading" : "rest"
  bag.add(() => svg.replaceChildren())
  return { set: (v) => { stag = v }, destroy: bag.dispose }
}

