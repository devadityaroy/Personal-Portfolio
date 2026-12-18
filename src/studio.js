import * as T from 'three'
import { disk, keySwitch, books, phone } from './objects.js'
import { ease, mix, sample } from './timeline.js'
import { batchParts } from './batch.js'
import { cord } from './cord.js'

// An off-axis projection per rig preserves the composition at any aspect
// ratio. Depth still participates in the same camera and depth buffer.
function place(rig, frame, u, v, scale, depth = 0) {
  rig.visible = scale > 0.001
  if (!rig.visible) return
  const { x, cy, size, w, h } = frame
  const d = 17.85,
    span = 2 * d * Math.tan((12.5 * Math.PI) / 180)
  const X = ((x + u * size - w / 2) * span) / h,
    Y = ((h / 2 - cy - v * size) * span) / h
  const ratio = 1 - depth / d,
    s = ((scale * size) / h) * ratio
  rig.matrixAutoUpdate = false
  rig.matrix.set(
    s,
    0,
    (-X * s) / d,
    X * ratio,
    0,
    s,
    (-Y * s) / d,
    Y * ratio,
    0,
    0,
    s,
    depth,
    0,
    0,
    0,
    1,
  )
  rig.matrixWorldNeedsUpdate = true
}

export function studio(scene, buddy, chime, wake, camera) {
  const { monitor, accessories, keys, root } = buddy
  function rig(child) {
    const r = new T.Group()
    scene.add(r)
    if (child) r.add(child)
    return r
  }
  const computer = rig(root)
  const line = rig()
  const drawCord = cord(line)
  const props = [disk, keySwitch, books, phone].map((build, index) => {
    const wrapper = rig(),
      pivot = new T.Group(),
      model = new T.Group()
    wrapper.add(pivot)
    pivot.add(model)
    const object = build(model)
    batchParts(model)
    const el = document.getElementById(
      ['disk', 'switch', 'books', 'phone'][index],
    )
    el.addEventListener('click', () => {
      object.act()
      if (index < 3)
        chime(
          [
            [349, 523],
            [155, 247],
            [392, 494, 587],
          ][index],
          0.2,
        )
      wake()
    })
    return { wrapper, pivot, object }
  })
  const board = accessories.children[0].clone()
  const keyboard = rig(board)
  const caps = ['A', 'D', 'S', 'R'].map((name, i) => {
    const key = keys.find((k) => k.name === name).clone()
    if (i === 1 || i === 2)
      key.children[0].material = keys[0].children[0].material
    key.children[0].material = key.children[0].material.clone()
    key.position.set(0, 0, 0)
    return { key, group: rig(key), struck: -Infinity }
  })
  // The keycaps are real meshes copied from the opening keyboard. Hit-test
  // their current world positions, even while the user scrolls.
  const ray = new T.Raycaster()
  const switchButton = document.getElementById('switch')
  function strike(i) {
    caps[i].struck = performance.now()
    props[1].object.act()
    chime([[261.63, 329.63, 392, 523.25][i]], 0.44)
    wake()
  }
  switchButton.addEventListener(
    'click',
    (event) => {
      if (!event.detail) return
      ray.setFromCamera(
        new T.Vector2(
          (event.clientX / innerWidth) * 2 - 1,
          1 - (event.clientY / innerHeight) * 2,
        ),
        camera,
      )
      const i = caps.findIndex(
        ({ group }) =>
          group.visible && ray.intersectObject(group, true).length > 0,
      )
      if (i >= 0) {
        event.stopImmediatePropagation()
        strike(i)
      }
    },
    { capture: true },
  )
  window.addEventListener('keydown', (event) => {
    if (
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.repeat ||
      document.querySelector('dialog[open]')
    )
      return
    const i = caps.findIndex(
      ({ key, group }) => group.visible && event.key.toUpperCase() === key.name,
    )
    if (i >= 0) strike(i)
  })
  const gallery = document.querySelector('.gallery')
  let image,
    previous,
    changed = -1,
    ring = -1
  gallery.addEventListener('screenchange', wake)
  document.querySelector('#phone').addEventListener('click', () => {
    ring = performance.now()
  })
  return function direct(frame, t, dt, x, y, motion, face, now) {
    const { p, small } = frame
    const leave = ease(0, 0.45, p)
    const params = { dt, t, x: motion ? x : 0, y: motion ? y : 0, motion }
    const [floppy, button, stack, handset] = props
    const [bx, by, bs, br] = sample(p, [
      [2.23, -0.32, 0.88, 0, -1],
      [2.56, -0.04, 0.41, 0.55, -0.57],
      [2.92, 0, 0.18, 1.06, 0],
      [3.08, 0, 0.18, 1.06, 0],
      [3.6, 0.1, 0.96, 1.35, 0.58],
      [3.75, 0.3, 1.6, 0, 1],
    ])
    place(stack.wrapper, frame, bx, by, bs, -1.9)
    stack.pivot.rotation.z = br
    if (stack.wrapper.visible) stack.object.draw({ ...params, scroll: p - 3 })
    const lift = stack.object.lift
    // Screen direction and size. Between the books and the gallery the
    // camera comes right up to the glass as the first photo scans in.
    const [cx, cy, cs, rx, ry, rz, depth] = sample(p, [
      [0, 0, 0, 1, 0.255, -0.59, -0.135, 0],
      [0.33, 0.015, -0.055, 1.56, 0.135, -0.07, 0.02, 0],
      [0.93, -0.2, -0.143, 0.934, 0.17, 0.44, 0.18, -2.4],
      [1.11, -0.2, -0.143, 0.934, 0.17, 0.44, 0.18, -2.4],
      [1.52, -0.34, -0.31, 0.42, -0.53, 2.5, 0.46, -5],
      [1.73, -0.55, -0.77, 0, -0.32, 3.4, 0.2, -5],
      [2.33, 0.59, -0.66, 0, 0.12, -2.54, -0.46, -4],
      [2.61, 0.138, -0.096, 1.1, -0.15, -0.6, -0.32, 1],
      [2.94, -0.021, -0.195, 0.76, 0.175, 0.38, -0.045, 1],
      [3.1, -0.021, -0.195, 0.76, 0.175, 0.38, -0.045, 1],
      [3.55, 0, 0.055, small ? 2.24 : 3.05, 0, 0, 0, 1],
      [3.94, 0, -0.015, 1.512, 0.095, -0.295, 0.038, 0],
      [4.14, 0, -0.015, 1.512, 0.095, -0.295, 0.038, 0],
      [4.51, -0.15, -0.06, 1.22, -0.13, -1.53, -0.22, -1],
      [4.92, -0.073, -0.01, 1.24, 0.14, -0.46, -0.2, -1],
    ])
    const reading = ease(2.61, 2.92, p) * (1 - ease(3.1, 3.48, p))
    const ringTime = (now - ring) / 1000
    const wiggle =
      ring > 0 && motion && ringTime < 0.75
        ? Math.sin(44 * ringTime) * (0.75 - ringTime) * 0.05
        : 0
    place(computer, frame, cx, cy - 0.06 * reading * lift, cs, depth)
    buddy.socket.visible = p < 0.29 || (p > 3.26 && p < 4.48)
    monitor.position.set(
      0.19 * (1 - leave),
      0.64 * (1 - leave),
      -0.35 * (1 - leave),
    )
    monitor.rotation.set(
      rx + (face === 'sleep' ? 0.1 * (1 - leave) : 0),
      ry,
      rz + wiggle,
      'ZXY',
    )
    root.position.y -= 0.16 * leave
    root.position.x *= 1 - leave
    if (reading) {
      root.position.y = mix(
        root.position.y,
        0.22 + 0.11 * Math.sin(t * 1.57),
        reading,
      )
    }
    const out = ease(0.05, 0.34, p)
    accessories.visible = out < 1
    accessories.position.set(0, -4.35 * out, 1.9 * out)
    accessories.rotation.set(0.69 * out, 0, -0.5 * out)

    // The disk starts at the drive mouth, edge on, then turns label up.
    const [fx, fy, fs, fr, twist] = sample(p, [
      [0.285, 0.047, 0.16, 0, 1.69, -0.38],
      [0.365, 0.054, 0.2, 0.304, 1.58, -0.23],
      [0.54, 0.15, 0.238, 0.61, 0.83, 0],
      [0.92, 0.178, 0.101, 0.766, 0, 0],
      [1.08, 0.178, 0.101, 0.766, 0, 0],
      [1.463, 0.045, 0.015, 1.16, -0.22, -1.84],
      [1.74, -0.65, -0.87, 0.1, -0.41, -3.14],
      [1.9, -1, -1, 0, 0, -3.14],
    ])
    place(floppy.wrapper, frame, fx, fy, fs, 4.1)
    floppy.pivot.rotation.set(fr, twist, fr * 0.19, 'ZXY')
    if (floppy.wrapper.visible)
      floppy.object.draw({ ...params, scroll: Math.max(-0.12, p - 1) })
    // The keyboard sweeps back up behind the disk and releases four keys.
    const [deckX, deckY, deckScale, deckTurn] = sample(p, [
      [1.19, 0.18, 0.91, 0, 0.98],
      [1.494, 0.01, 0.29, 1.52, 0.19],
      [1.77, -0.2, -0.79, 1.11, -0.62],
      [1.9, -0.4, -1.1, 0, -1],
    ])
    place(keyboard, frame, deckX, deckY, deckScale, -5)
    board.position.set(0, 0, 0)
    board.rotation.set(1.08, deckTurn, deckTurn * 0.6, 'ZXY')
    const [kx, ky, ks, spin] = sample(p, [
      [1.24, 0.1, 0.23, 0, -2.75],
      [1.54, 0.115, 0.12, 0.81, -1.46],
      [1.93, 0, 0, 1, 0],
      [2.09, 0, 0, 1, 0],
      [2.48, -0.274, -0.065, 0.808, 1.72],
      [2.72, -0.86, -0.67, 0, 3.6],
    ])
    place(button.wrapper, frame, kx, ky, ks, -5 * ease(2.15, 2.48, p))
    button.pivot.rotation.set(0, spin, 0.24 * spin)
    if (button.wrapper.visible) button.object.draw({ ...params, scroll: p - 2 })
    const flight = ease(1.46, 1.89, p) * (1 - ease(2.13, 2.56, p))
    caps.forEach(({ key, group, struck }, i) => {
      const elapsed = (now - struck) / 1000
      const spring =
        motion && elapsed < 0.78
          ? Math.sin(elapsed * 13) * Math.exp(-elapsed * 5)
          : 0
      key.children[0].material.emissive
        .setRGB(0.8, 0.27, 0.025)
        .multiplyScalar(Math.max(0, 1 - elapsed * 3.2))
      const [u, v, r] = [
        [-0.312, -0.12, 0.38],
        [0.343, -0.07, -0.28],
        [-0.379, 0.316, 0.33],
        [0.296, 0.31, -0.47],
      ][i]
      const orbit = (p - 2) * (i % 2 ? 1.24 : -1.35)
      const jitter = 0.016 * Math.sin(t * 1.5 + i * 2)
      const a = flight * (u * Math.cos(orbit) - v * Math.sin(orbit))
      const b =
        flight * (v * Math.cos(orbit) + u * Math.sin(orbit) + jitter) +
        0.29 * (1 - ease(1.46, 1.8, p))
      place(
        group,
        frame,
        a,
        b - spring * 0.14,
        flight * (i % 2 ? 4 : 3.56) * (1 + spring * 0.42),
        -3,
      )
      key.rotation.set(
        1.13 + jitter * 5 + orbit * 3 + spring,
        r + orbit,
        r + jitter * 4,
        'ZXY',
      )
    })
    const [px, py, ps, pr] = sample(p, [
      [4.24, 0.84, 0.52, 0, -2.6],
      [4.56, 0.26, 0.116, 0.95, -0.98],
      [4.94, 0.192, 0.005, 0.795, 0],
    ])
    place(handset.wrapper, frame, px, py, ps, 3.5)
    handset.pivot.rotation.z = pr
    if (handset.wrapper.visible)
      handset.object.draw({ ...params, scroll: p - 5 })
    place(line, frame, 0, 0, 1, -10)
    drawCord(frame)

    if (!computer.visible) return
    const photo = gallery.lastElementChild
    if (photo !== image && photo?.naturalWidth) {
      previous = image
      image = photo
      changed = now
    }
    const channel = motion ? ease(0, 520, now - changed) : 1
    const power = ease(3.36, 3.63, p) * (1 - ease(4.24, 4.52, p))
    let expression =
      p < 0.25
        ? face
        : p < 0.64
          ? 'surprise'
          : p < 1.43
            ? face === 'blink'
              ? 'blink'
              : 'smile'
            : p < 2.78
              ? 'surprise'
              : p < 3.39
                ? 'study'
                : p < 4.7
                  ? 'surprise'
                  : 'love'
    if (p > 0.7 && p < 1.31 && ['love', 'happy', 'wink'].includes(face))
      expression = face
    if (p > 2.76 && p < 3.24 && ['love', 'happy'].includes(face))
      expression = face
    buddy.paint(
      expression,
      motion ? Math.round(x * 29) : 0,
      motion ? Math.round(y * 21) : 0,
      Math.round(-Math.sin(root.rotation.y + ry + 0.59) * 70),
      image,
      previous,
      power,
      channel,
    )
  }
}
