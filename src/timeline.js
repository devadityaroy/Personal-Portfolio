import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

export const mix = (a, b, f) => a + (b - a) * f
export function ease(a, b, v) {
  const u = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
// Interpolate a shot between scroll marks, in either direction.
export function sample(at, marks) {
  let i = 1
  while (i < marks.length - 1 && at > marks[i][0]) i++
  const a = marks[i - 1],
    b = marks[i]
  const f = ease(a[0], b[0], at)
  return a.slice(1).map((v, k) => mix(v, b[k + 1], f))
}

const colors = [
  [255, 93, 28, 255, 105, 39],
  [255, 201, 159, 255, 228, 192],
  [26, 12, 9, 133, 55, 20],
  [142, 200, 236, 193, 230, 248],
  [249, 220, 184, 255, 237, 211],
  [255, 93, 28, 255, 124, 53],
]
export function timeline(reduced, wake) {
  const sections = Array.from(document.querySelectorAll('main>section'))
  const labels = sections.map((s) =>
    s.querySelector('.intro,.about-copy,.chapter-copy'),
  )
  const targets = sections.map((s) =>
    s.querySelector('.stage,.object,.gallery'),
  )
  const links = Array.from(document.querySelectorAll('#links a'))
  const header = document.querySelector('header')
  const base = document.querySelector('.base')
  const light = document.querySelector('.light')
  // Only the broad wash of light changes here. Keep the text and 3D canvas
  // at their original resolution without re-rasterizing a full-page gradient.
  const wash = document.createElement('canvas')
  wash.width = 320
  wash.height = 180
  const ctx = wash.getContext('2d', { alpha: false })
  light.append(wash)
  let lastWash = ''
  const shadow = document.querySelector('.ground')
  const phone = matchMedia('(max-aspect-ratio:1/1)')
  const page = document.documentElement
  let anchors, rects, w, h, lenis, last
  function measure() {
    w = page.clientWidth
    h = innerHeight
    anchors = sections.map((s, i) =>
      i === 0
        ? 0
        : Math.max(s.offsetTop, s.offsetTop + (s.offsetHeight - h) * 0.5),
    )
    anchors[5] = page.scrollHeight - h
    // Clear translations together, then do one layout read for all targets.
    for (const el of targets) el.style.translate = 'none'
    const y = scrollY
    rects = targets.map((el, i) => {
      const a = el.getBoundingClientRect()
      return [
        a.left + a.width * 0.5,
        a.top + y + a.height * 0.5 - anchors[i],
        a.width,
      ]
    })
    last = undefined
    wake()
  }
  function configure() {
    lenis?.destroy()
    lenis = reduced.matches
      ? null
      : new Lenis({
          lerp: 0.125,
          autoRaf: false,
          prevent: () => !!document.querySelector('dialog[open]'),
        })
    measure()
  }
  configure()
  const observer = new ResizeObserver(measure)
  sections.forEach((s) => observer.observe(s))
  observer.observe(labels[4])
  reduced.addEventListener('change', configure)
  window.addEventListener('resize', measure)
  document.fonts.ready.then(measure)
  function jump(index, instant = false) {
    const top = anchors[index]
    if (lenis)
      lenis.scrollTo(top, {
        immediate: instant,
        duration: Math.min(1.85, 0.66 + (Math.abs(top - scrollY) / h) * 0.26),
        easing: (u) => u * u * (3 - 2 * u),
      })
    else window.scrollTo(0, top)
    wake()
  }
  function route() {
    const i = sections.findIndex((s) => location.hash === '#' + s.id)
    if (i >= 0) jump(i, true)
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      const i = sections.findIndex((s) => a.hash === '#' + s.id)
      a.blur()
      if (location.hash !== a.hash) history.pushState(null, '', a.hash)
      jump(i)
    }),
  )
  // Keyboard users can tab between controls without stopping in a transition.
  document.addEventListener('focusin', (event) => {
    if (!event.target.matches(':focus-visible') || !last) return
    const index = sections.indexOf(event.target.closest('section'))
    if (index >= 0 && Math.abs(last.p - index) > 0.23) jump(index, true)
  })
  // Keep the gallery in view when a browser centers the focused button.
  document.querySelector('.controls').addEventListener('click', () => {
    if (last && Math.abs(last.p - 4) > 0.18) jump(4)
  })
  window.addEventListener('hashchange', route)
  if (location.hash) document.fonts.ready.then(route)
  return function tick(now) {
    lenis?.raf(now)
    const y = Math.min(anchors[5], Math.max(0, scrollY))
    if (last?.y === y) return last
    let i = 0
    while (i < 4 && y > anchors[i + 1]) i++
    const d = anchors[i + 1] - anchors[i]
    const fraction = (y - anchors[i]) / d
    const p = i + fraction,
      small = phone.matches
    // Allow room to read and interact before accelerating into each move.
    const progress = reduced.matches
      ? Math.round(p)
      : small
        ? p
        : i + mix(fraction, ease(0.115, 0.885, fraction), 0.69)
    const fade = ease(0.14, 0.86, progress - i)
    let [x, cy, size] = rects[i].map((v, j) => mix(v, rects[i + 1][j], fade))
    if (!small) {
      x -= w * 0.197 * Math.sin(Math.PI * ease(4.14, 4.94, progress)) ** 2
    }
    // Phone copy sits under the model. Track the actual hit target at each
    // end, then bring the prop through the middle of the empty stage.
    const offset = reduced.matches
      ? anchors[progress] - y
      : small
        ? mix(-fraction * d, (1 - fraction) * d, ease(0.215, 0.699, fraction))
        : 0
    const centerY = cy + offset
    const hues = colors[i].map((c, j) =>
      Math.round(mix(c, colors[i + 1][j], fade)),
    )
    const center = x / w
    const paintKey = hues.join(',') + ':' + center.toFixed(4)
    if (lastWash !== paintKey) {
      lastWash = paintKey
      const rx = Math.max(center, 1 - center) * Math.SQRT2 * 0.65
      const ry = 0.56 * Math.SQRT2 * 0.65
      ctx.setTransform(
        rx * wash.width,
        0,
        0,
        ry * wash.height,
        center * wash.width,
        0.44 * wash.height,
      )
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      gradient.addColorStop(0, 'rgb(' + hues.slice(3) + ')')
      gradient.addColorStop(1, 'rgb(' + hues.slice(0, 3) + ')')
      ctx.fillStyle = gradient
      ctx.fillRect(-4, -4, 8, 8)
    }
    header.style.color =
      hues[0] + hues[1] * 1.75 + hues[2] * 0.3 < 390 ? '#fff1da' : ''
    header.classList.toggle('folded', p > 0.19)
    header.classList.toggle('zoom', progress > 3.37 && progress < 3.75)
    const nearest = Math.round(p)
    if (!small && !reduced.matches) {
      targets.forEach((target, k) => {
        if (last && k !== nearest && k !== last.nearest) return
        const offset = k === nearest ? y - anchors[k] : 0
        target.style.translate = '0 ' + offset + 'px'
        target.style.pointerEvents =
          Math.abs(progress - k) < 0.28 ? 'auto' : 'none'
      })
    } else
      targets.forEach((el) => {
        el.style.pointerEvents = 'auto'
      })
    if (nearest !== last?.nearest) {
      links.forEach((link, k) => {
        if (k + 1 === nearest) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      })
    }
    labels.forEach((el, k) => {
      if (last && Math.abs(k - progress) > 1 && Math.abs(k - last.p) > 1) return
      const rel = (anchors[k] - y) / h
      const travel = Math.abs(k - progress)
      const amt = small
        ? rel < 0
          ? ease(0.39, 0.25, -rel)
          : ease(0.33, 0.1, rel)
        : ease(0.409, 0.198, travel)
      el.style.opacity = reduced.matches ? '1' : amt
      const shift =
        travel < 0.6
          ? -rel * h + Math.sign(rel) * h * 0.32 * ease(0.05, 0.56, travel)
          : 0
      el.style.transform =
        small || reduced.matches ? 'none' : 'translate3d(0,' + shift + 'px,0)'
      el.style.pointerEvents =
        (reduced.matches || amt > 0.1) && k !== 0 ? 'auto' : 'none'
    })
    base.style.opacity = 1 - ease(0, 0.17, p)
    base.style.pointerEvents = p > 0.17 ? 'none' : ''
    const [sx, sy, sw, opacity] = sample(progress, [
      [0, -0.07, 0.394, 0.76, 0.85],
      [0.36, 0, 0.42, 0.56, 0.38],
      [1, 0, 0.45, 0.87, 0.63],
      [2, 0, 0.45, 0.65, 0.32],
      [3, 0, 0.45, 0.81, 0.49],
      [3.56, 0, 0.59, 0.68, 0],
      [4, 0, 0.455, 0.77, 0.6],
      [5, 0, 0.406, 0.73, 0.74],
    ])

    shadow.style.opacity = opacity
    shadow.style.transform =
      'translate3d(' +
      (x + size * (sx - sw / 2)) +
      'px,' +
      (centerY + size * (sy - 0.049)) +
      'px,0) scale(' +
      (size * sw) / 800 +
      ',' +
      (size * 0.098) / 100 +
      ')'
    return (last = {
      y,
      p: progress,
      x,
      cy: centerY,
      size,
      w,
      h,
      small,
      nearest,
    })
  }
}
