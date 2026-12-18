import * as T from 'three'
import { makeComputer } from './model.js'

export function mount(reduced, chime) {
  const hero = document.querySelector('#hero-stage')
  const about = document.querySelector('#about-stage')
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const canvas = renderer.domElement
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'button')
  canvas.setAttribute(
    'aria-label',
    'Rotate the computer with the arrow keys or drag. Press Enter for a surprise.',
  )
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(25, 1, 0.1, 60)
  camera.position.z = 17.85
  const { root, monitor, paint, accessories, keys } = makeComputer()
  scene.add(root)
  scene.add(new T.HemisphereLight(0xfff7ec, 0xff661c, 1.33))
  function light(color, intensity, x, y, z) {
    const source = new T.DirectionalLight(color, intensity)
    source.position.set(x, y, z)
    scene.add(source)
  }
  light(0xfff5e9, 2.18, -4, 6, 5)
  light(0xffe6c9, 2.44, 2, 4, -5)
  light(0xff9e67, 0.57, 5, 0, 2)
  const clock = new T.Clock()
  let stage,
    down,
    dx = 0,
    dy = 0,
    velocity = 0,
    yaw = 0,
    pitch = 0,
    lookX = 0,
    lookY = 0
  let pointerX = 0,
    pointerY = 0,
    typedAt = -2,
    typedKey,
    reaction = -5,
    timer = 0,
    lastDrag = -4,
    nextFrame
  const clamp = T.MathUtils.clamp
  function onResize() {
    if (!stage) return
    const size = stage.offsetWidth
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, 1700 / size))
    renderer.setSize(size, size, false)
    wake()
  }
  function wake() {
    if (!nextFrame && !document.hidden) nextFrame = requestAnimationFrame(frame)
  }
  function respond() {
    reaction = timer
    chime([659, 784, 988, 1318], 0.36)
    wake()
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    down = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY }
    velocity = 0
    wake()
  }
  window.addEventListener('pointermove', (e) => {
    if (down && canvas.hasPointerCapture(e.pointerId)) {
      velocity = ((e.clientX - down.x) * 6) / stage.offsetWidth
      dx += velocity
      dy = clamp(
        dy + ((e.clientY - down.y) * 3) / stage.offsetWidth,
        -0.78,
        0.8,
      )
      down.x = e.clientX
      down.y = e.clientY
      lastDrag = timer
    } else if (e.pointerType === 'mouse') {
      pointerX = (e.clientX / innerWidth) * 2 - 1
      pointerY = (e.clientY / innerHeight) * 2 - 1
    }
    wake()
  })
  canvas.onlostpointercapture = canvas.onpointercancel = () => {
    down = null
  }
  canvas.onpointerup = (e) => {
    if (!down) return
    if (Math.hypot(e.clientX - down.startX, e.clientY - down.startY) < 6) hit(e)
    down = null
    lastDrag = timer
  }
  // Type on the physical keyboard or tap an individual keycap.
  function type(key) {
    typedAt = timer
    typedKey = key
    chime([330 * 2 ** ((key.name.charCodeAt(0) % 12) / 12)], 0.22)
    wake()
  }
  window.addEventListener('keydown', (e) => {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat ||
      document.querySelector('dialog[open]')
    )
      return
    if (
      stage !== hero ||
      hero.getBoundingClientRect().bottom < innerHeight * 0.35
    )
      return
    if (/^[a-z]$/i.test(e.key))
      type(keys.find((k) => k.name === e.key.toUpperCase()))
  })
  const ray = new T.Raycaster()
  function hit(e) {
    const rect = canvas.getBoundingClientRect()
    const cursor = new T.Vector2(
      (2 * (e.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (e.clientY - rect.top)) / rect.height,
    )
    ray.setFromCamera(cursor, camera)
    const hit = ray.intersectObject(root, true)[0]
    const key = hit?.object.parent
    if (stage === hero && keys.includes(key) && key.name.length === 1) type(key)
    else respond()
  }
  canvas.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      respond()
      return
    }
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    if (e.key === 'ArrowLeft') dx -= 0.42
    if (e.key === 'ArrowRight') dx += 0.42
    if (e.key === 'ArrowUp') dy -= 0.23
    if (e.key === 'ArrowDown') dy += 0.23
    dy = clamp(dy, -0.8, 0.8)
    lastDrag = timer
    wake()
  }
  const resize = new ResizeObserver(onResize)
  resize.observe(hero)
  resize.observe(about)
  for (const ev of ['scroll', 'resize', 'pageshow', 'visibilitychange'])
    window.addEventListener(ev, wake, { passive: true })
  reduced.addEventListener('change', wake)
  canvas.addEventListener('webglcontextlost', () => {
    canvas.style.visibility = 'hidden'
    stage.querySelector('img').style.opacity = 1
  })
  canvas.addEventListener('webglcontextrestored', () => {
    canvas.style.visibility = ''
    stage.querySelector('img').style.opacity = ''
    wake()
  })

  function frame() {
    nextFrame = null
    const dt = Math.min(0.05, clock.getDelta())
    timer += dt
    const a = hero.getBoundingClientRect(),
      b = about.getBoundingClientRect()
    const bottom =
      a.bottom < 0 || (b.top < innerHeight && b.top < innerHeight - a.bottom)
    const bounds = bottom ? b : a
    if (bounds.bottom < 0 || bounds.top > innerHeight) return
    const target = bottom ? about : hero,
      motion = !reduced.matches
    if (target !== stage) {
      stage = target
      stage.append(canvas)
      dx = dy = yaw = pitch = velocity = 0
      down = null
      onResize()
    }
    if (!down && motion) {
      dx += velocity * dt * 35
      velocity *= Math.exp(-dt * 6)
      if (timer - lastDrag > 1.6) {
        dx = T.MathUtils.damp(
          dx,
          Math.round(dx / (2 * Math.PI)) * 2 * Math.PI,
          3.4,
          dt,
        )
        dy = T.MathUtils.damp(dy, 0, 3.4, dt)
      }
    }
    yaw = motion ? T.MathUtils.damp(yaw, dx, 15, dt) : dx
    pitch = motion ? T.MathUtils.damp(pitch, dy, 15, dt) : dy
    lookX = T.MathUtils.damp(lookX, pointerX, 5.8, dt)
    lookY = T.MathUtils.damp(lookY, pointerY, 5.8, dt)
    const t = motion ? timer : 0
    const intro = motion ? Math.pow(Math.max(0, 1 - t / 1.35), 4) : 0
    const scroll = motion
      ? bottom
        ? clamp((bounds.top + bounds.height * 0.5) / innerHeight - 0.48, 0, 1)
        : clamp(-a.top / a.height, 0, 1)
      : 0
    const pulse = timer - reaction
    const bounce =
      motion && pulse < 0.92 ? Math.sin(pulse * 12) * Math.exp(-pulse * 4) : 0
    root.rotation.set(
      pitch + (motion ? lookY * 0.053 : 0) - intro * 0.21,
      yaw +
        (motion ? lookX * 0.11 : 0) -
        intro * 0.78 +
        (bottom ? 1.3 : -1.85) * scroll,
      Math.sin(t * 0.96) * 0.018 + bounce * 0.09,
      'YXZ',
    )
    root.position.set(
      bottom ? -0.19 : -0.04,
      (bottom ? -0.54 : 0.16) +
        Math.sin(t * 1.48) * 0.057 -
        intro * 0.4 +
        bounce * 0.29,
      0,
    )
    const spinning = Math.min(
      1,
      Math.abs(pitch) * 1.9 + Math.abs(Math.sin(yaw)),
    )
    root.scale.setScalar(
      (bottom ? 1.41 : 1.01) *
        (1 - intro * 0.2 - scroll * 0.18 - spinning * 0.14),
    )
    monitor.rotation.set(
      bottom ? -0.065 : 0.255,
      bottom ? 0.54 : -0.59,
      bottom ? 0.085 : -0.135,
      'ZXY',
    )
    accessories.visible = !bottom
    if (!bottom)
      keys.forEach((key, i) => {
        const elapsed =
          key === typedKey && timer - typedAt < 0.3
            ? timer - typedAt
            : pulse - i * 0.011
        key.position.y =
          0.13 -
          (motion && elapsed > 0 && elapsed < 0.23
            ? 0.074 * Math.sin((elapsed * pi) / 0.23)
            : 0)
      })
    const blinking = motion && (t % 4.25 > 4.09 || t % 10 > 9.8)
    const face = bottom
      ? pulse < 1.45
        ? 'smile'
        : 'heart'
      : pulse < 1.32
        ? 'heart'
        : blinking
          ? 'blink'
          : motion && t % 13 > 12.58
            ? 'wink'
            : 'smile'
    paint(
      !bottom && timer - typedAt < 0.68 ? typedKey.name : face,
      motion ? Math.round(lookX * 35) : 0,
      motion ? Math.round(lookY * 27) : 0,
      Math.round(-Math.sin(root.rotation.y) * 70),
    )
    stage.firstElementChild.style.opacity = String(
      0.83 + 0.14 * Math.sin(t * 1.48) - scroll * 0.64,
    )
    renderer.render(scene, camera)
    if (motion || pulse < 1.5 || timer - typedAt < 0.72) wake()
  }
  const pi = Math.PI
  wake()
}
