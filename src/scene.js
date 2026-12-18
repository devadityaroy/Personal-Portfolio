import { timeline, ease } from './timeline.js'
import { studio } from './studio.js'
import * as T from 'three'
import { makeComputer } from './model.js'

export async function mount(reduced, chime) {
  const hero = document.querySelector('#hero-stage')
  const stage = hero
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const screen = renderer.domElement
  screen.className = 'world'
  screen.setAttribute('aria-hidden', 'true')
  const canvas = hero
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'button')
  canvas.setAttribute(
    'aria-label',
    'Drag to rotate. Stroke the top of the computer or press P to pet it. Press Enter to play.',
  )
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(25, 1, 0.1, 60)
  camera.position.z = 17.85
  const buddy = makeComputer()
  const { root, keys } = buddy
  const direct = studio(scene, buddy, chime, wake, camera)
  scene.add(new T.HemisphereLight(0xfff7ec, 0xff661c, 1.33))
  function light(color, intensity, x, y, z) {
    const source = new T.DirectionalLight(color, intensity)
    source.position.set(x, y, z)
    scene.add(source)
  }
  light(0xfff5e9, 2.18, -4, 6, 5)
  light(0xffe6c9, 2.44, 2, 4, -5)
  light(0xff9e67, 0.57, 5, 0, 2)
  // Compile variants before their first scroll reveal. Three can submit
  // compilation asynchronously on platforms with parallel shader support.
  // WebKit can defer pipeline construction until a material's first draw.
  // Warm every rig in a one-pixel buffer before attaching the live canvas.
  renderer.setSize(1, 1, false)
  await renderer.compileAsync(scene, camera)
  renderer.render(scene, camera)
  scene.matrixWorldAutoUpdate = false
  const gallery = document.querySelector('.gallery')
  const firstPhoto = gallery.lastElementChild
  firstPhoto
    .decode()
    .then(() => {
      const preload = () => {
        if (gallery.lastElementChild === firstPhoto)
          buddy.paint.prepare(firstPhoto, renderer)
      }
      if (window.requestIdleCallback)
        window.requestIdleCallback(preload, { timeout: 1200 })
      else setTimeout(preload, 300)
    })
    .catch(() => {})
  const clock = new T.Clock()
  let down,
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
    const w = document.documentElement.clientWidth,
      h = innerHeight
    const dpr = Math.min(2, devicePixelRatio, Math.sqrt(2900000 / (w * h)))
    if (
      screen.width !== Math.floor(w * dpr) ||
      screen.height !== Math.floor(h * dpr)
    )
      renderer.setDrawingBufferSize(w, h, dpr)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    wake()
  }
  // Slow idle animation while keeping the input and scrolling loop responsive.
  let activeUntil = performance.now() + 2200,
    lastDraw = -Infinity
  function activate() {
    activeUntil = performance.now() + 1250
    wake()
  }
  for (const ev of ['pointermove', 'pointerdown', 'keydown', 'click', 'scroll'])
    window.addEventListener(ev, activate, { passive: true })
  function wake() {
    if (!nextFrame && !document.hidden) nextFrame = requestAnimationFrame(frame)
  }
  let mood = 'smile',
    until = 0,
    lastInput = 0,
    lastPet = -3,
    poke = 0,
    stroke = 0,
    lastMove = 0,
    prevX = 0,
    prevY = 0,
    hold
  const hint = document.querySelector('#hint-text')
  const moods = {
    love: 'Heart eyes!',
    dizzy: 'Too many spins!',
    happy: 'That tickles!',
    sleep: 'Tap to wake',
    surprise: 'Oh, hi!',
    heart: 'Hello!',
    wink: 'Wink!',
  }
  function feel(name, seconds) {
    mood = name
    until = timer + seconds
    lastInput = timer
    wake()
  }
  function pet() {
    if (timer - lastPet > 0.9) {
      reaction = timer
      chime([659, 831, 988, 1318], 0.5)
      if (!reduced.matches)
        for (let i = 0; i < 4; i++) {
          const heart = document.createElement('i')
          heart.className = 'pixel-heart'
          heart.style.left = 36 + i * 10 + '%'
          heart.style.top = 22 + Math.sin(i) * 4 + '%'
          hero.append(heart)
          heart.animate(
            [
              { opacity: 0, transform: 'scale(.35)' },
              { opacity: 1, offset: 0.21 },
              {
                opacity: 0,
                transform:
                  'translate(' +
                  (i - 1.5) * 3 +
                  'vw,-11vh) scale(1.22) rotate(' +
                  (i - 1.5) * 10 +
                  'deg)',
              },
            ],
            { duration: 1250, delay: i * 115, fill: 'both' },
          ).onfinish = () => heart.remove()
        }
    }
    lastPet = timer
    feel('love', 2.15)
  }
  // The same character can still be stroked on the disk and book poses.
  for (const [id, xPos, yPos] of [
    ['disk', 0.3, 0.35],
    ['books', 0.48, 0.28],
  ]) {
    let previous,
      distance = 0
    const el = document.getElementById(id)
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      const b = el.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width,
        y = (e.clientY - b.top) / b.height
      if (Math.hypot(x - xPos, y - yPos) > 0.205) {
        previous = null
        distance = 0
        return
      }
      if (previous && timer - previous.time < 0.22)
        distance += Math.abs(previous.x - x)
      previous = { time: timer, x }
      if (distance > 0.18) {
        feel('love', 1.75)
        distance = 0
      }
    })
  }
  document
    .getElementById('disk')
    .addEventListener('click', () => feel('wink', 0.87))
  document
    .getElementById('books')
    .addEventListener('click', () => feel('happy', 0.79))
  function respond() {
    const choices = ['heart', 'happy', 'wink', 'surprise']
    feel(
      timer - lastInput > 19 ? 'surprise' : choices[poke++ % choices.length],
      1.5,
    )
    reaction = timer
    chime([659, 784, 988, 1318], 0.36)
    wake()
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    down = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY }
    const bounds = canvas.getBoundingClientRect()
    down.head = (e.clientY - bounds.top) / bounds.height < 0.34
    down.origin = dx
    down.turns = 0
    hold = setTimeout(() => {
      if (down && !down.moved) {
        down.pet = true
        pet()
      }
    }, 440)
    velocity = 0
    wake()
  }
  window.addEventListener('pointermove', (e) => {
    if (down && canvas.hasPointerCapture(e.pointerId)) {
      const delta = e.clientX - down.x
      if (Math.hypot(e.clientX - down.startX, e.clientY - down.startY) > 5)
        down.moved = true
      if (down.moved) clearTimeout(hold)
      if (Math.abs(delta) > 1) {
        if (down.direction && Math.sign(delta) !== down.direction) down.turns++
        down.direction = Math.sign(delta)
      }
      if (
        down.pet ||
        (down.head &&
          down.moved &&
          Math.abs(e.clientX - down.startX) < stage.offsetWidth * 0.22) ||
        (down.turns > 0 && Math.abs(dx - down.origin) < 1.35)
      ) {
        down.pet = true
        velocity = 0
        dx = down.origin
        down.x = e.clientX
        down.y = e.clientY
        pet()
        return
      }
      lastInput = timer
      velocity = clamp((delta * 6) / stage.offsetWidth, -0.45, 0.45)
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
      // Avoid a layout read for the opening model on later chapters.
      if (scrollY > innerHeight) return
      const b = canvas.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width,
        y = (e.clientY - b.top) / b.height
      if (x > 0.24 && x < 0.78 && y > 0.1 && y < 0.6) {
        if (timer - lastInput > 19) feel('surprise', 1)
        lastInput = timer
        if (timer - lastMove < 0.28)
          stroke += Math.min(0.07, Math.hypot(x - prevX, y - prevY))
        else stroke = 0
        lastMove = timer
        prevX = x
        prevY = y
        if (stroke > (y < 0.34 ? 0.12 : 0.26)) {
          pet()
          stroke = 0
        }
      }
    }
    wake()
  })
  canvas.onlostpointercapture = canvas.onpointercancel = () => {
    down = null
    clearTimeout(hold)
  }
  canvas.onpointerup = (e) => {
    if (!down) return
    clearTimeout(hold)
    if (down.pet) pet()
    else if (!down.moved) hit(e)
    else if (Math.abs(dx - down.origin) > 1.8 || Math.abs(velocity) > 0.23) {
      feel('dizzy', 3.6)
      chime([587, 493, 392, 277])
      lastDrag = timer - 1.15
    }
    down = null
    if (mood !== 'dizzy') lastDrag = timer
  }
  // Type on the physical keyboard or tap an individual keycap.
  function type(key) {
    lastInput = timer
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
    if (hero.getBoundingClientRect().bottom < innerHeight * 0.35) return
    if (e.target === canvas && e.key.toLowerCase() === 'p') {
      pet()
      return
    }
    if (/^[a-z]$/i.test(e.key))
      type(keys.find((k) => k.name === e.key.toUpperCase()))
  })
  const ray = new T.Raycaster()
  function hit(e) {
    const rect = screen.getBoundingClientRect()
    const cursor = new T.Vector2(
      (2 * (e.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (e.clientY - rect.top)) / rect.height,
    )
    ray.setFromCamera(cursor, camera)
    const hit = ray.intersectObject(root, true)[0]
    const key =
      hit && keys[hit.object.geometry.attributes.keyId?.getX(hit.face.a)]
    if (keys.includes(key) && key.name.length === 1) type(key)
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
  document.body.prepend(screen)
  const tick = timeline(reduced, wake)
  onResize()
  window.addEventListener('resize', onResize)
  for (const ev of ['scroll', 'pageshow', 'visibilitychange'])
    window.addEventListener(ev, wake, { passive: true })
  document.addEventListener('visibilitychange', wake)
  let contextLost = false
  screen.addEventListener('webglcontextlost', () => {
    contextLost = true
    document.body.classList.remove('live')
  })
  screen.addEventListener('webglcontextrestored', () => {
    contextLost = false
    activate()
  })
  function frame(now) {
    nextFrame = null
    if (document.hidden || contextLost) return
    const shot = tick(now)
    if (now > activeUntil && now - lastDraw < 32 && !reduced.matches) {
      wake()
      return
    }
    lastDraw = now
    const dt = Math.min(0.05, clock.getDelta())
    timer += dt
    const motion = !reduced.matches
    if (shot.p > 0.25) lastInput = timer
    const napping = motion && (timer - lastInput) % 29 > 21
    const emotion = timer < until ? mood : napping ? 'sleep' : 'smile'
    if (hero.dataset.mood !== emotion) {
      hero.dataset.mood = emotion
      hint.textContent = moods[emotion] || 'Drag to rotate · Pet me'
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
    const scroll = ease(0, 0.33, shot.p)
    const lean = motion
      ? emotion === 'love'
        ? 0.07 * Math.sin(t * 6)
        : emotion === 'dizzy'
          ? 0.11 * Math.sin(t * 9)
          : emotion === 'sleep'
            ? -0.09
            : 0
      : 0
    const pulse = timer - reaction
    const bounce =
      motion && pulse < 0.92 ? Math.sin(pulse * 12) * Math.exp(-pulse * 4) : 0
    root.rotation.set(
      pitch * (1 - scroll) +
        (motion ? lookY * 0.047 : 0) -
        intro * 0.21 * (1 - scroll),
      ((yaw % (2 * pi)) - intro * 0.78) * (1 - scroll) +
        (motion ? lookX * (0.11 - 0.055 * scroll) : 0),
      Math.sin(t * 0.96) * 0.018 + bounce * 0.09 + lean,
      'YXZ',
    )
    root.position.set(
      -0.04,
      0.16 + Math.sin(t * 1.48) * 0.057 - intro * 0.4 + bounce * 0.29,
      0,
    )
    const spinning = Math.min(
      1,
      Math.abs(pitch) * 1.9 + Math.abs(Math.sin(yaw)),
    )
    root.scale.setScalar(
      1.01 * (1 - (1 - scroll) * (intro * 0.2 + spinning * 0.14)),
    )

    keys.forEach((key, i) => {
      const elapsed =
        key === typedKey && timer - typedAt < 0.3
          ? timer - typedAt
          : pulse - i * 0.011
      buddy.pressKey(
        i,
        motion && elapsed > 0 && elapsed < 0.23
          ? 0.074 * Math.sin((elapsed * pi) / 0.23)
          : 0,
      )
    })
    const blinking = motion && (t % 4.25 > 4.09 || t % 10 > 9.8)
    const face =
      emotion !== 'smile'
        ? emotion
        : blinking
          ? 'blink'
          : motion && t % 13 > 12.58
            ? 'wink'
            : 'smile'
    direct(
      shot,
      t,
      dt,
      lookX,
      lookY,
      motion,
      timer - typedAt < 0.68 ? typedKey.name : face,
      now,
    )
    // Three normally updates hidden subtrees too, including both keyboards.
    for (const child of scene.children)
      if (child.visible) child.updateMatrixWorld()
    renderer.render(scene, camera)
    if (!document.body.classList.contains('live'))
      document.body.classList.add('live')
    if (
      motion ||
      now < activeUntil ||
      timer < until ||
      pulse < 1.5 ||
      timer - typedAt < 0.72
    )
      wake()
  }
  const pi = Math.PI
  wake()
}
