import * as T from 'three'
import {
  box,
  mesh,
  disc,
  put,
  plastic,
  texture,
  decal,
  loft,
  molded,
} from './model.js'

const group = (parent, ...pos) => put(parent, new T.Group(), ...pos)
const tau = Math.PI * 2
const black = plastic(0x211f20, 0.33),
  dark = plastic(0x100f10),
  ivory = plastic(0xffe6c1, 0.24)
const orange = plastic(0xff500a, 0.31),
  copper = plastic(0xd47c46, 0.26)
const steel = plastic(0xccc5b9, 0.22)
const print = (parent, w, h, map, ...pos) => {
  const m = decal(parent, w, h, map, ...pos)
  m.material = new T.MeshStandardMaterial({
    map,
    roughness: 0.73,
    transparent: true,
    depthWrite: false,
  })
  return m
}
function wire(parent, path, mat, radius, segments = 160) {
  return mesh(
    parent,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(path),
      segments,
      radius,
      12,
      false,
    ),
    mat,
  )
}
function disk(root) {
  const body = group(root)
  box(body, orange, 5.28, 5.36, 0.29, 0.117, 0, 0, 0)
  const slot = plastic(0xc73004)
  box(body, slot, 3.8, 1.96, 0.052, 0.026, -0.19, 1.7, 0.138)
  box(body, orange, 3.74, 1.91, 0.05, 0.022, -0.19, 1.705, 0.15)
  const metalMap = texture(512, 512, (c) => {
    const grad = c.createLinearGradient(0, 0, 520, 30)
    ;['#a6a5a1', '#fcfcfa', '#979697', '#e8e7e6', '#b0aeab'].forEach(
      (color, i) => grad.addColorStop(i / 4, color),
    )
    c.fillStyle = grad
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i++) {
      c.fillStyle = 'rgba(40,34,28,' + Math.random() * 0.15 + ')'
      c.fillRect(0, i, 512, 1)
    }
  })
  const silver = new T.MeshStandardMaterial({ map: metalMap, roughness: 0.38 })
  box(body, steel, 2.68, 1.88, 0.13, 0.058, 0.32, 1.79, 0.166)
  box(body, silver, 2.64, 1.85, 0.045, 0.022, 0.32, 1.8, 0.225)
  box(body, black, 0.624, 1.43, 0.032, 0.015, 1.04, 1.79, 0.247)
  box(body, slot, 0.588, 1.398, 0.033, 0.014, 1.04, 1.79, 0.253)
  box(body, orange, 0.54, 1.34, 0.023, 0.011, 1.052, 1.772, 0.27)
  const label = texture(1024, 678, (c) => {
    c.fillStyle = '#fff0cf'
    c.beginPath()
    c.roundRect(0, 0, 1024, 678, 46)
    c.fill()
    c.clip()
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i === 0 ? '#c5543a' : '#90a7b6'
      c.fillRect(0, 84 + i * 88, 1024, i === 0 ? 4 : 2)
    }
    c.strokeStyle = c.fillStyle = '#1b1814'
    c.lineCap = 'round'
    c.lineWidth = 9
    c.beginPath()
    c.arc(862, 174, 78, 0, tau)
    c.stroke()
    for (const x of [845, 880]) {
      c.beginPath()
      c.moveTo(x, 145)
      c.lineTo(x + 2, 169)
      c.stroke()
    }
    c.beginPath()
    c.arc(862, 175, 39, 0.43, 2.76)
    c.stroke()
    c.beginPath()
    for (let i = 0; i <= 5; i++)
      c.lineTo(
        117 + 75 * Math.sin(i * tau * 0.4),
        565 - 75 * Math.cos(i * tau * 0.4),
      )
    c.stroke()
    c.font = 'italic 900 282px Arial'
    c.textAlign = 'center'
    c.letterSpacing = '-20px'
    c.fillText('dr.', 500, 428)
    c.font = 'bold 30px monospace'
    c.letterSpacing = '0px'
    c.fillText('1.44 MB', 881, 628)
  })
  print(body, 4.19, 2.78, label, 0, -0.88, 0.154)
  for (const side of [-1, 1]) {
    for (const z of [-0.147, 0.147])
      box(body, dark, 0.312, 0.295, 0.045, 0.02, side * 2.33, -2.255, z)
    for (let j = 0; j < 5; j++)
      box(
        body,
        slot,
        0.22,
        0.02,
        0.032,
        0.01,
        side * 2.37,
        0.31 - j * 0.068,
        0.142,
      )
  }
  box(body, steel, 2.67, 1.78, 0.12, 0.055, 0.3, 1.83, -0.158)
  disc(body, dark, 1.1, 0.041, 0, -0.45, -0.154)
  disc(body, silver, 1.017, 0.06, 0, -0.45, -0.18)
  box(body, black, 0.36, 0.36, 0.04, 0.018, 0, -0.45, -0.201)
  box(body, black, 0.49, 0.25, 0.04, 0.018, -0.11, -1.14, -0.202)
  for (const x of [-2.25, 2.25])
    for (const y of [-1.76, 2.31]) disc(body, slot, 0.111, 0.037, x, y, -0.15)
  let flip = 0,
    angle = 0
  return {
    act() {
      flip += Math.PI
    },
    draw({ dt, t, x, y, scroll, motion }) {
      angle = motion ? T.MathUtils.damp(angle, flip, 6, dt) : flip
      body.rotation.set(
        -0.12 + y * 0.13,
        0.28 + angle + x * 0.18 + scroll * 0.96,
        0.19 + Math.sin(t * 0.85) * 0.04,
        'ZXY',
      )
      body.position.y = 0.17 + Math.sin(t * 1.45) * 0.089
      body.scale.setScalar(1 - 0.1 * Math.abs(Math.sin(angle)))
    },
  }
}
function keySwitch(root) {
  const sw = group(root)
  const cap = group(sw),
    stem = group(sw),
    base = group(sw)
  const shape = loft(
    [
      [2.67, 2.67, 0.21, -0.51, 0.37],
      [2.77, 2.77, 0.25, -0.5, 0.91],
      [2.8, 2.8, 0.26, -0.46],
      [2.79, 2.79, 0.26, -0.39],
      [2.35, 2.35, 0.26, 0.38],
      [2.28, 2.28, 0.24, 0.466],
      [2.16, 2.16, 0.22, 0.51],
      [2.05, 2.05, 0.18, 0.52],
      [0.001, 0.001, 0, 0.49],
    ],
    molded(0xff5205, 0.35),
  )
  shape.rotation.x = -Math.PI / 2
  cap.add(shape)
  box(cap, plastic(0xbe3006), 2.53, 0.08, 2.53, 0.039, 0, -0.454, 0)
  const mark = texture(512, 512, (c) => {
    c.fillStyle = '#121212'
    c.textAlign = 'center'
    c.font = '900 192px Arial'
    c.fillText('</>', 256, 318)
  })
  decal(cap, 1.92, 1.92, mark, 0, 0.53, 0).rotation.x = -Math.PI / 2
  box(stem, ivory, 1.23, 0.53, 1.26, 0.083, 0, 0, 0)
  for (let i = 0; i < 2; i++)
    box(
      stem,
      ivory,
      i ? 0.234 : 0.75,
      0.619,
      i ? 0.75 : 0.234,
      0.051,
      0,
      0.49,
      0,
    )
  for (const x of [-0.56, 0.56])
    for (const z of [-0.52, 0.52])
      box(stem, ivory, 0.23, 0.63, 0.228, 0.042, x, -0.27, z)
  mesh(stem, new T.CylinderGeometry(0.206, 0.206, 0.49, 34), ivory, 0, -0.43, 0)
  const coil = []
  for (let i = 0; i <= 352; i++) {
    const a = (i / 352) * tau * 6.5
    coil.push(new T.Vector3(Math.cos(a) * 0.464, i / 352, Math.sin(a) * 0.464))
  }
  const spring = wire(sw, coil, plastic(0x8c837e, 0.19), 0.038, 440)
  box(base, black, 2.32, 0.38, 2.29, 0.12, 0, -0.41, 0)
  box(base, dark, 1.97, 0.19, 1.95, 0.08, 0, -0.15, 0)
  for (const s of [-1, 1]) {
    box(base, black, 2.3, 0.73, 0.197, 0.058, 0, -0.012, s * 1.047)
    box(base, black, 0.21, 0.73, 2.12, 0.059, s * 1.05, -0.012, 0)
    box(base, black, 2.56, 0.19, 0.24, 0.05, 0, 0.23, s * 1.138)
    box(base, black, 0.24, 0.19, 2.42, 0.05, s * 1.138, 0.23, 0)
    box(base, black, 0.41, 0.48, 0.25, 0.048, 0, -0.18, s * 1.139)
    box(base, copper, 0.145, 0.83, 0.145, 0.026, s * 0.59, -0.96, 0.51)
    box(base, copper, 0.135, 0.79, 0.54, 0.045, s * 0.684, 0.188, 0)
    box(base, copper, 0.28, 0.12, 0.54, 0.04, s * 0.6, 0.568, 0)
  }
  let press = 0
  return {
    act() {
      press = 1
    },
    draw({ dt, t, x, y, scroll, motion }) {
      press = Math.max(0, press - dt * 1.42)
      const squeeze = motion ? Math.sin(press * Math.PI) ** 2 : 0
      const open =
        1 - 0.72 * Math.min(1, Math.abs(scroll * 1.6)) - 0.8 * squeeze
      sw.rotation.set(
        0.33 + y * 0.14,
        -0.37 + x * 0.29 + scroll * 0.53,
        -0.155 + Math.sin(t) * 0.025,
        'ZXY',
      )
      sw.scale.setScalar(0.914)
      cap.rotation.x = 0.27 * open
      cap.position.y = 0.95 + 1.52 * open
      base.position.y = -0.61 - 1.33 * open
      stem.position.y = 0.11 + 0.35 * open
      spring.position.y = base.position.y + 0.18
      spring.scale.y = Math.max(
        0.15,
        stem.position.y - 0.36 - spring.position.y,
      )
      sw.position.y = 0.15 + 0.075 * Math.sin(t * 1.3)
    },
  }
}
function books(root) {
  const stack = group(root)
  const paper = texture(256, 256, (c) => {
    for (let i = 0; i < 256; i++) {
      const v = 208 + Math.random() * 46
      c.fillStyle = 'rgb(' + v + ',' + (v - 7) + ',' + (v - 23) + ')'
      c.fillRect(0, i, 256, 1)
    }
  })
  const sheets = new T.MeshStandardMaterial({ map: paper })
  const covers = ['Type & Form', 'Algorithms', 'Computer Science'].map(
    (title, i) => {
      const book = group(stack),
        cloth = plastic([0x1544e2, 0x252327, 0xff5309][i], 0.62)
      box(book, sheets, 4.05, 0.849, 3.13, 0.065, 0.055, 0, 0)
      for (const y of [-0.444, 0.444])
        box(book, cloth, 4.27, 0.091, 3.32, 0.044, 0, y, 0)
      box(book, cloth, 4.27, 0.977, 0.292, 0.144, 0, 0, 1.544)
      const spine = texture(1024, 200, (c) => {
        c.textAlign = 'center'
        c.fillStyle = i === 2 ? '#211912' : '#fff5e3'
        c.font = '900 ' + (i === 2 ? 107 : 132) + 'px Arial'
        c.letterSpacing = '-4px'
        c.fillText(title, 512, 141)
      })
      decal(book, 3.92, 0.769, spine, 0, 0, 1.694)
      const cover = texture(1024, 768, (c) => {
        c.textAlign = 'center'
        c.fillStyle = i === 2 ? '#1a1412' : '#fff5e3'
        c.font = '900 556px Arial'
        c.letterSpacing = '-46px'
        c.fillText(['{ }', '01', 'Aa'][i], 480, 565)
      })
      decal(book, 3.86, 2.94, cover, 0, 0.493, 0).rotation.x = -Math.PI / 2
      return book
    },
  )
  let fan = 0,
    amount = 0
  return {
    act() {
      fan = 1 - fan
    },
    draw({ t, dt, x, y, scroll, motion }) {
      amount = motion ? T.MathUtils.damp(amount, fan, 5, dt) : fan
      stack.rotation.set(
        0.53 + y * 0.15,
        -0.617 + 0.22 * x - 0.45 * scroll,
        -0.067,
        'ZXY',
      )
      stack.position.y = 0.22 + 0.08 * Math.sin(t * 1.57)
      stack.scale.setScalar(1.05 - 0.15 * amount)
      covers.forEach((book, i) => {
        book.position.y =
          (i - 1) * (1.064 + amount * 0.58 + Math.abs(scroll) * 0.64)
        book.rotation.y =
          [0.03, 0.237, -0.066][i] +
          (i - 1) * (amount * 0.61 + scroll * 0.74) +
          0.042 * Math.sin(t + i)
      })
    },
  }
}
function phone(root) {
  const receiver = group(root)
  // An arched grip with a rounded rectangular cross-section.
  const sections = []
  for (let i = 0; i <= 44; i++) {
    const v = i / 22 - 1
    sections.push([
      0.777 + 0.42 * v ** 6,
      0.56 + 0.14 * v ** 6,
      0.243,
      2.32 * v,
      1,
      0.57 * v * v,
    ])
  }
  const grip = loft(sections, molded(0xffdeae, 0.217))
  grip.rotation.y = Math.PI / 2
  receiver.add(grip)
  const profile = [
    [0, -0.396],
    [0.42, -0.396],
    [0.58, -0.356],
    [0.706, -0.26],
    [0.766, -0.133],
    [0.782, 0.014],
    [0.779, 0.185],
    [0.756, 0.27],
    [0.744, 0.292],
    [0.743, 0.321],
    [0.793, 0.348],
    [0.827, 0.416],
    [0.835, 0.57],
    [0.801, 0.659],
    [0.731, 0.706],
    [0.653, 0.7],
    [0.558, 0.65],
    [0.451, 0.61],
    [0, 0.606],
  ]
  for (const side of [-1, 1]) {
    const speaker = group(receiver, side * 2.28, 0.545, 0)
    speaker.rotation.z = side * 0.23
    mesh(
      speaker,
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        80,
      ),
      ivory,
    )
    const seam = mesh(
      speaker,
      new T.TorusGeometry(0.753, 0.016, 10, 64),
      plastic(0xb57e54),
      0,
      0.308,
      0,
    )
    seam.rotation.x = Math.PI / 2
    for (const n of [1, 6, 12]) {
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n,
          r = n === 1 ? 0 : n === 6 ? 0.176 : 0.349
        mesh(
          speaker,
          new T.CylinderGeometry(0.054, 0.044, 0.026, 19),
          dark,
          r * Math.cos(a),
          0.606 + r * 0.012,
          r * Math.sin(a),
        )
      }
    }
  }
  receiver.rotation.set(0.93, 0.028, 0.684, 'ZXY')
  receiver.position.set(-0.44, -0.397, 0)
  const start = receiver.localToWorld(new T.Vector3(2.88, 0.5, 0))
  const path = new T.CatmullRomCurve3([
    start,
    start.clone().add(new T.Vector3(0.63, -0.15, -0.25)),
    new T.Vector3(2.94, 0.78, -0.71),
    new T.Vector3(2.71, -0.81, -0.66),
    new T.Vector3(1.81, -1.36, -0.15),
    new T.Vector3(1.46, -0.57, 0.11),
    new T.Vector3(2.52, -0.45, 0.212),
    new T.Vector3(3.83, -1.55, 0.26),
  ])
  const points = [],
    frames = path.computeFrenetFrames(920, false)
  for (let i = 0; i <= 920; i++) {
    const u = i / 920,
      theta = tau * 44 * u,
      r = 0.137 * T.MathUtils.smoothstep(u, 0.04, 0.129)
    points.push(
      path
        .getPointAt(u)
        .addScaledVector(frames.normals[i], Math.cos(theta) * r)
        .addScaledVector(frames.binormals[i], Math.sin(theta) * r),
    )
  }
  wire(root, points, black, 0.06, 1200)
  let ring = 0
  return {
    act() {
      ring = 1
    },
    draw({ t, dt, x, y, scroll, motion }) {
      ring = Math.max(0, ring - dt * 1.3)
      root.rotation.set(
        y * 0.1,
        0.14 * x + scroll * 0.4,
        -0.012 +
          Math.sin(t * 1.13) * 0.032 +
          (motion ? Math.sin(t * 52) * ring * 0.092 : 0),
      )
      root.position.y = 0.01 + Math.sin(t * 1.4) * 0.086
      root.scale.setScalar(1.09)
    },
  }
}

// Keep a single GPU context for the four exhibits. Only draw visible canvases.
export function mountObjects(reduced, chime) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const camera = new T.PerspectiveCamera(25, 1, 0.1, 60)
  camera.position.z = 17.85
  const scene = new T.Scene()
  scene.add(new T.HemisphereLight(0xfff9ef, 0xe48251, 1.76))
  for (const [x, y, z, color, power] of [
    [-4, 6, 5, 0xfffaf2, 2.02],
    [4, 5, -4, 0xffefe0, 3.2],
    [5, 0, 2, 0xffca98, 0.68],
  ]) {
    const lamp = new T.DirectionalLight(color, power)
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  const entries = []
  let raf,
    previous = 0,
    px = 0,
    py = 0,
    x = 0,
    y = 0
  function wake() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame)
  }
  function resize() {
    const side = Math.round(
      Math.min(
        1350,
        innerWidth * devicePixelRatio * 0.86,
        innerHeight * devicePixelRatio * 1.15,
      ),
    )
    renderer.setSize(side, side, false)
    for (const item of entries) item.canvas.width = item.canvas.height = side
    wake()
  }
  for (const [name, build] of Object.entries({
    disk,
    switch: keySwitch,
    books,
    phone,
  })) {
    const el = document.getElementById(name)
    const canvas = document.createElement('canvas')
    const item = {
      el,
      canvas,
      build,
      ctx: canvas.getContext('2d'),
      root: new T.Group(),
      visible: false,
    }
    entries.push(item)
    el.addEventListener('click', () => {
      item.object?.act()
      if (name !== 'phone')
        chime(
          { disk: [349, 523], switch: [155, 247], books: [392, 494, 587] }[
            name
          ],
          0.2,
        )
      wake()
    })
  }
  const observer = new IntersectionObserver((records) => {
    for (const record of records) {
      const entry = entries.find((i) => i.el === record.target)
      entry.visible = record.isIntersecting
    }
    wake()
  })
  entries.forEach((item) => observer.observe(item.el))
  function frame(now) {
    raf = null
    const motion = !reduced.matches,
      dt = Math.min(0.06, (now - previous) / 1000),
      t = motion ? now / 1000 : 0
    previous = now
    x = motion ? T.MathUtils.damp(x, px, 5, dt) : 0
    y = motion ? T.MathUtils.damp(y, py, 5, dt) : 0
    for (const item of entries) {
      if (!item.visible) continue
      const { root, el, canvas, ctx } = item
      if (!item.object) item.object = item.build(root)
      const rect = el.getBoundingClientRect()
      const scroll = motion
        ? (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight
        : 0
      item.object.draw({ t, dt, x, y, scroll, motion })
      scene.add(root)
      renderer.render(scene, camera)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(renderer.domElement, 0, 0)
      if (!canvas.parentNode) el.append(canvas)
      scene.remove(root)
      if (motion) wake()
    }
  }
  window.addEventListener(
    'pointermove',
    (e) => {
      px = (2 * e.clientX) / innerWidth - 1
      py = (2 * e.clientY) / innerHeight - 1
    },
    { passive: true },
  )
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', wake)
  reduced.addEventListener('change', wake)
  resize()
}
