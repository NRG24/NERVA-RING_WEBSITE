/* ------------------------------------------------------------------
   The signal, as the edge between the white page and the black one.

   A few minutes of skin conductance, solid, the full width of the window:
   calm under the headline, then a burst of responses in the open space
   beside it. Modeled rather than recorded, and the page says so.

   It fills in from the left as the page is scrolled, and goes back if the
   page does. It never runs on its own, because nothing here is live.
   ------------------------------------------------------------------ */

import { useEffect, useRef } from 'react'

const W = 1000
const H = 100
const N = 900           // points along the record

/* seeded, so every visit draws the same record */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const bump = (x: number, at: number, width: number) => Math.exp(-(((x - at) / width) ** 2))

/* What makes a record look like skin conductance and not like a wave:
   each response rises in a second or two and falls over several, they come
   closer together and larger when the wearer is aroused, and the resting
   level climbs under them and takes longer to settle than they do.
   `arousal` runs 0 to 1 along the record and places the burst. */
function record(seed: number, seconds: number, arousal: (x: number) => number) {
  const r = rng(seed)
  const responses: { at: number; size: number; rise: number; fall: number }[] = []
  let at = 2
  while (at < seconds) {
    const a = arousal(at / seconds)
    responses.push({ at, size: (0.155 + r() * r() * 0.93) * a, rise: 0.75 + r() * 0.6, fall: 3.2 + r() * 4.5 })
    at += (3 + r() * 11) * (1.25 - 0.75 * Math.min(1, a))
  }
  const dt = seconds / N
  let level = 0
  const ys = Array.from({ length: N + 1 }, (_, i) => {
    const t = i * dt
    const pull = arousal(i / N) * 0.3
    level += ((pull - level) * dt) / (pull > level ? 9 : 26)
    let y = 0.07 + level + 0.004 * Math.sin(t / 9)
    for (const s of responses) {
      const u = t - s.at
      if (u > 0) y += s.size * (1 - Math.exp(-((u / s.rise) ** 2))) * Math.exp(-u / s.fall)
    }
    return y
  })
  const top = Math.max(...ys)
  return ys.map((y) => (y / top) * 0.97)
}

const WIDE = record(11, 240, (x) => 0.1 + 0.9 * bump(x, 0.7, 0.115) + 0.35 * bump(x, 0.93, 0.06))
const NARROW = record(11, 110, (x) => 0.12 + 0.9 * bump(x, 0.6, 0.17) + 0.3 * bump(x, 0.95, 0.07))

/* `p` is how much of the record has arrived. Its leading edge is a short
   slope, not a cliff. */
function outline(ys: number[], p: number) {
  const EDGE = 0.07
  let d = `M0 ${H}`
  for (let i = 0; i <= N; i++) {
    const k = Math.min(1, Math.max(0, (p * (1 + EDGE) - i / N) / EDGE))
    const y = H - ys[i] * k * k * (3 - 2 * k) * H
    d += `L${((i / N) * W).toFixed(1)} ${y.toFixed(2)}`
  }
  return `${d}L${W} ${H}Z`
}

const WIDE_D = outline(WIDE, 1)
const NARROW_D = outline(NARROW, 1)

export function SkinSignal() {
  const ref = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [wide, narrow] = svg.querySelectorAll('path')
    let now = -1
    let raf = 0
    let last = 0

    /* Starts as the record comes up into view and is complete once all of
       it is on screen, or once the section is under the nav on a screen
       too short for that. */
    const target = () => {
      const { top, height } = svg.getBoundingClientRect()
      const section = svg.parentElement!.getBoundingClientRect().top
      const vh = window.innerHeight
      const to = Math.max(top - section + 84, vh - height - 90)
      const from = Math.max(to + 160, vh - height * 0.3)
      return Math.min(1, Math.max(0, (from - top) / (from - to)))
    }
    const draw = (time: number) => {
      const goal = target()
      if (now < 0) now = goal
      now += (goal - now) * (1 - Math.exp(-Math.min(50, time - last) / 140))
      if (Math.abs(goal - now) < 0.0015) now = goal
      last = time
      wide.setAttribute('d', outline(WIDE, now))
      narrow.setAttribute('d', outline(NARROW, now))
      raf = now === goal ? 0 : requestAnimationFrame(draw)
    }
    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(draw)
    }
    wake()
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [])

  return (
    <svg
      ref={ref}
      className="signal__trace"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="An illustration of skin conductance over a few minutes: a calm, slowly drifting level, then a burst of sharp rises that each fall away more slowly."
    >
      <path className="signal__wide" d={WIDE_D} />
      <path className="signal__narrow" d={NARROW_D} />
    </svg>
  )
}
