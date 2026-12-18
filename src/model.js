import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const plastic = (color, roughness = 0.45) =>
  new T.MeshStandardMaterial({ color, roughness })
const cream = plastic(0xffe6c7),
  beige = plastic(0xe5c5a2),
  trim = plastic(0x675344)
const dark = plastic(0x271e1a, 0.27),
  black = plastic(0x100b09),
  red = plastic(0xff4906, 0.25)
const V = T.Vector3,
  pi = Math.PI
function put(parent, object, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z)
  parent.add(object)
  return object
}
function mesh(parent, geometry, material, ...position) {
  return put(parent, new T.Mesh(geometry, material), ...position)
}
function box(parent, mat, w, h, d, r, ...position) {
  return mesh(
    parent,
    new RoundedBoxGeometry(w, h, d, r > 0.07 ? 5 : 2, r),
    mat,
    ...position,
  )
}
function disc(parent, mat, r, d, ...position) {
  const part = mesh(
    parent,
    new T.CylinderGeometry(r, r, d, 48),
    mat,
    ...position,
  )
  part.rotation.x = pi / 2
  return part
}

// Loft rounded rectangular cross-sections. Each ring can taper, move and
// shade independently, including the recessed CRT surround and its bevels.
function loft(rings, material, segments = 12) {
  const vertices = [],
    colors = [],
    uv = [],
    indices = []
  const stride = 4 * (segments + 1)
  rings.forEach(([w, h, r, z, light = 1, y = 0], j) => {
    for (let corner = 0; corner < 4; corner++) {
      for (let n = 0; n <= segments; n++) {
        const angle = ((corner + n / segments) * pi) / 2
        const x =
          (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - r) +
          r * Math.cos(angle)
        const v = (corner < 2 ? 1 : -1) * (h / 2 - r) + r * Math.sin(angle)
        const i = vertices.length / 3,
          next = j * stride + ((i + 1) % stride)
        vertices.push(x, v + y, z)
        colors.push(light, light, light)
        uv.push(0.5 + x / rings[0][0], 0.5 + v / rings[0][1])
        if (j)
          indices.push(i - stride, next - stride, i, next - stride, next, i)
      }
    }
  })
  const geo = new T.BufferGeometry()
  for (const [name, data, size] of [
    ['position', vertices, 3],
    ['color', colors, 3],
    ['uv', uv, 2],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(data, size))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return new T.Mesh(geo, material)
}
function molded(color, roughness = 0.4) {
  return new T.MeshStandardMaterial({ color, roughness, vertexColors: true })
}
function texture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function decal(parent, w, h, map, ...position) {
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
  })
  return mesh(parent, new T.PlaneGeometry(w, h), mat, ...position)
}
function crt(parent) {
  const faceMap = texture(768, 608, () => {})
  const glass = []
  for (let i = 0; i <= 26; i++) {
    const f = 1 - (i / 26) * 0.9999
    glass.push([2.63 * f, 2.09 * f, 0.29 * f, 1.173 + 0.136 * (1 - f * f)])
  }
  const screen = loft(glass, new T.MeshBasicMaterial({ map: faceMap }), 20)
  put(parent, screen, 0, 0.27, 0)
  const ctx = faceMap.image.getContext('2d')
  let last
  function cover(image) {
    const scale = Math.max(768 / image.naturalWidth, 608 / image.naturalHeight)
    const w = image.naturalWidth * scale,
      h = image.naturalHeight * scale
    ctx.drawImage(
      image,
      (768 - w) * Number(image.dataset.focus),
      (608 - h) / 2,
      w,
      h,
    )
  }
  return function paint(
    expression,
    lookX,
    lookY,
    glint,
    image,
    previous,
    power,
    channel,
  ) {
    const id = [
      expression,
      lookX,
      lookY,
      glint,
      power && image?.src,
      Math.round(power * 80),
      power && Math.round(channel * 60),
    ].join()
    if (id === last) return
    last = id
    const g = ctx.createRadialGradient(365, 306, 10, 365, 306, 470)
    g.addColorStop(0, '#35221b')
    g.addColorStop(0.7, '#211816')
    g.addColorStop(1, '#060405')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 768, 608)
    ctx.save()
    ctx.translate(384 + lookX, 304 + lookY)
    ctx.fillStyle = '#ffae51'
    ctx.shadowColor = '#ff5411'
    function pixel(x, y, w = 1, h = 1) {
      ctx.fillRect(x * 35, y * 35, w * 35, h * 35)
    }
    for (const radius of [72, 24, 7]) {
      ctx.shadowBlur = radius
      if (expression.length === 1) {
        ctx.font = 'bold 310px monospace'
        ctx.textAlign = 'center'
        ctx.fillText(expression, 0, 102)
      } else if (
        ['love', 'dizzy', 'sleep', 'surprise', 'happy'].includes(expression)
      ) {
        const eyes = {
          love: [
            '0110110',
            '1111111',
            '1111111',
            '0111110',
            '0011100',
            '0001000',
          ],
          dizzy: [
            '0111110',
            '1100011',
            '1001001',
            '1011101',
            '1010001',
            '1001110',
            '0100000',
          ],
          sleep: ['1100011', '0111110'],
          surprise: ['01110', '11011', '11011', '11011', '01110'],
          happy: ['0011100', '0110110', '1100011'],
        }
        const grid = (rows, cx, cy, scale) => {
          rows.forEach((row, j) =>
            [...row].forEach((bit, i) => {
              if (bit === '1')
                pixel(
                  cx + (i - row.length / 2) * scale,
                  cy + (j - rows.length / 2) * scale,
                  scale + 0.02,
                  scale + 0.02,
                )
            }),
          )
        }
        if (expression === 'love') {
          ctx.fillStyle = '#ff9987'
          ctx.shadowColor = '#ff3917'
        }
        for (const x of [-3.25, 3.25]) grid(eyes[expression], x, -1.9, 0.59)
        if (expression === 'sleep') {
          pixel(-1, 1.4, 2, 0.55)
          grid(['11111', '00010', '00100', '01000', '11111'], 5.7, -4.2, 0.43)
        } else if (expression === 'dizzy')
          grid(['011000110', '100101001', '000010000'], 0, 2.25, 0.63)
        else if (expression === 'surprise')
          grid(['01110', '10001', '10001', '01110'], 0, 2.2, 0.67)
        else {
          grid(['100000001', '011000110', '000111000'], 0, 2.2, 0.76)
          pixel(-5.1, 0.65, 1.4, 0.44)
          pixel(3.7, 0.65, 1.4, 0.44)
        }
        ctx.fillStyle = '#ffae51'
        ctx.shadowColor = '#ff5411'
      } else if (expression === 'heart') {
        const rows = [
          '01100110',
          '10011001',
          '10000001',
          '10000001',
          '01000010',
          '00100100',
          '00011000',
        ]
        rows.forEach((row, y) =>
          [...row].forEach((bit, x) => {
            if (bit === '1') pixel(x - 4, y - 3.5)
          }),
        )
      } else {
        if (expression === 'study') {
          for (const x of [-5.5, 0.5]) {
            pixel(x, -4.6, 5, 0.65)
            pixel(x, -0.42, 5, 0.65)
            pixel(x, -4, 0.65, 3.6)
            pixel(x + 4.35, -4, 0.65, 3.6)
          }
          pixel(-0.5, -3, 1, 0.65)
          pixel(-7.2, -3, 1.7, 0.65)
          pixel(5.5, -3, 1.7, 0.65)
        }
        const blink = expression === 'blink'
        for (const x of [-3.5, 2.5]) {
          const shut = blink || (expression === 'wink' && x > 0)
          pixel(x, shut ? -2 : -3.5, 1, shut ? 0.48 : 2.75)
        }
        pixel(-4.5, 0.65)
        pixel(3.5, 0.65)
        pixel(-3.5, 1.65, 1.5)
        pixel(2, 1.65, 1.5)
        pixel(-2, 2.65, 4)
      }
    }
    ctx.restore()
    if (image && power > 0) {
      ctx.save()
      const line = 608 * Math.min(power, channel)
      if (previous && channel < 1) cover(previous)
      ctx.beginPath()
      ctx.rect(0, 0, 768, line)
      ctx.clip()
      cover(image)
      if (line < 608) {
        ctx.fillStyle = '#ffde91'
        ctx.shadowBlur = 24
        ctx.shadowColor = '#ff6a00'
        ctx.fillRect(0, line - 5, 768, 5)
      }
      ctx.restore()
    }
    // Soft studio window reflected by curved phosphor glass.
    ctx.save()
    ctx.translate(glint, 0)
    ctx.filter = 'blur(4px)'
    const reflection = ctx.createLinearGradient(55, 32, 218, 244)
    reflection.addColorStop(0, '#fffaff9c')
    reflection.addColorStop(1, '#ffffff00')
    ctx.fillStyle = reflection
    for (const [x, x2] of [
      [0.05, 0.33],
      [0.38, 0.7],
      [0.75, 1.15],
    ]) {
      for (const [y, y2] of [
        [0, 0.24],
        [0.27, 1],
      ]) {
        ctx.beginPath()
        for (let i = 0; i <= 18; i++) {
          const t =
            i <= 9 ? y + ((y2 - y) * i) / 9 : y2 - ((y2 - y) * (i - 9)) / 9
          const u = i <= 9 ? x : x2
          ctx.lineTo(
            18 + u * 136 + 116 * (1 - t) ** 2,
            14 + t * 287 + 60 * (1 - u) ** 2,
          )
        }
        ctx.fill()
      }
    }
    ctx.restore()
    ctx.fillStyle = 'rgba(0,0,0,.08)'
    for (let y = 0; y < 608; y += 4) ctx.fillRect(0, y, 768, 1)
    faceMap.needsUpdate = true
  }
}
function computer(root) {
  const monitor = put(root, new T.Group(), 0.19, 0.64, -0.35)
  const shell = molded(0xffead2, 0.38)
  monitor.add(
    loft(
      [
        [0.001, 0.001, 0, -1.43],
        [2.63, 2.63, 0.32, -1.43],
        [2.84, 2.84, 0.39, -1.415],
        [3.04, 3.04, 0.42, -1.33],
        [3.19, 3.19, 0.43, -1.18],
        [3.25, 3.25, 0.4, -1.04],
        [3.44, 3.4, 0.345, 0.61],
        [3.44, 3.4, 0.345, 0.638, 0.95],
        [3.42, 3.38, 0.34, 0.65, 0.4],
        [3.417, 3.377, 0.34, 0.66, 0.18],
        [3.45, 3.41, 0.345, 0.675, 0.92],
        [3.45, 3.41, 0.345, 0.72],
        [3.45, 3.41, 0.345, 1.17],
        [3.44, 3.4, 0.34, 1.226],
        [3.414, 3.374, 0.33, 1.27],
        [3.36, 3.32, 0.31, 1.308],
        [3.29, 3.25, 0.277, 1.332],
        [3.2, 3.16, 0.252, 1.34],
        [3.12, 3.08, 0.23, 1.34],
        [3.02, 2.54, 0.259, 1.34, 1, 0.27],
        [2.99, 2.51, 0.25, 1.334, 0.99, 0.27],
        [2.95, 2.47, 0.23, 1.307, 0.66, 0.27],
        [2.94, 2.46, 0.225, 1.27, 0.34, 0.27],
      ],
      shell,
    ),
  )
  put(
    monitor,
    loft(
      [
        [2.97, 2.49, 0.24, 1.305, 0.62],
        [2.94, 2.46, 0.23, 1.32, 1],
        [2.9, 2.42, 0.224, 1.32, 1],
        [2.85, 2.37, 0.225, 1.307, 1],
        [2.68, 2.17, 0.23, 1.185, 0.62],
        [2.64, 2.13, 0.246, 1.174, 0.52],
        [2.595, 2.055, 0.255, 1.17, 0.17],
        [2.48, 1.96, 0.23, 1.16, 0.22],
      ],
      molded(0x433834, 0.26),
    ),
    0,
    0.27,
  )
  const paint = crt(monitor)
  // Disk slot, engraved badge, orange power switch and status light.
  put(
    monitor,
    loft(
      [
        [1.26, 0.227, 0.034, 0.002],
        [1.236, 0.209, 0.028, 0.011],
        [1.098, 0.093, 0.016, 0.025, 0.28],
        [0.005, 0.005, 0, 0.026, 0.012],
      ],
      molded(0xeac5a0),
    ),
    0.27,
    -1.184,
    1.34,
  )
  box(monitor, black, 1.08, 0.088, 0.012, 0.006, 0.27, -1.184, 1.368)
  decal(
    monitor,
    0.38,
    0.255,
    texture(256, 172, (c) => {
      c.fillStyle = '#241811'
      c.font = '900 167px Arial'
      c.letterSpacing = '-11px'
      c.fillText('dr.', 8, 146)
    }),
    -1.262,
    -1.176,
    1.344,
  )
  disc(monitor, trim, 0.189, 0.033, 1.23, -1.18, 1.349)
  disc(monitor, red, 0.166, 0.06, 1.23, -1.18, 1.387)
  mesh(
    monitor,
    new T.TorusGeometry(0.144, 0.022, 12, 48),
    red,
    1.23,
    -1.18,
    1.411,
  )
  const power = mesh(
    monitor,
    new T.TorusGeometry(0.074, 0.011, 8, 36, 1.64 * pi),
    black,
    1.23,
    -1.186,
    1.423,
  )
  power.rotation.z = 0.68 * pi
  box(monitor, black, 0.023, 0.093, 0.012, 0.006, 1.23, -1.132, 1.425)
  box(monitor, trim, 3.02, 0.095, 2.22, 0.045, 0, -1.706, -0.025)
  box(monitor, beige, 3.07, 0.275, 2.31, 0.085, 0, -1.822, -0.025)
  for (const side of [-1, 1]) {
    const panel = put(monitor, new T.Group(), 1.674, 0, -0.248)
    panel.position.x *= side
    panel.rotation.y = side * (pi / 2 + 0.058)
    for (let i = 0; i < 10; i++) {
      const y = 0.85 - i * 0.151
      box(panel, cream, 1.256, 0.09, 0.018, 0.009, 0, y - 0.012, 0)
      box(panel, trim, 1.25, 0.081, 0.02, 0.01, 0, y, 0.007)
      box(panel, black, 1.22, 0.049, 0.02, 0.01, 0, y + 0.011, 0.01)
    }
    for (let i = 0; i < 4; i++)
      box(
        panel,
        black,
        0.085,
        0.086,
        0.016,
        0.008,
        side * (0.41 + (i % 2) * 0.118),
        -1.16 + Math.floor(i / 2) * 0.118,
        0.008,
      )
  }
  // Back panel with service vents, fasteners and cable ports.
  box(monitor, beige, 2.53, 2.47, 0.05, 0.025, 0, 0, -1.433)
  for (let i = 0; i < 15; i++)
    box(monitor, dark, 0.065, 0.64, 0.035, 0.015, (i - 7) * 0.14, 0.62, -1.45)
  box(monitor, trim, 2.11, 0.51, 0.06, 0.03, 0, -0.685, -1.455)
  for (let i = -1; i <= 1; i++)
    box(monitor, black, 0.42, 0.189, 0.07, 0.034, i * 0.62, -0.68, -1.468)
  for (const x of [-1.13, 1.13])
    for (const y of [-1.1, 1.1]) disc(monitor, trim, 0.048, 0.024, x, y, -1.464)
  return { monitor, paint }
}

function keyboard(root) {
  const board = put(root, new T.Group(), -0.89, -2.035, 1.41)
  board.rotation.set(0.412, -0.27, -0.046, 'ZXY')
  box(board, beige, 4.23, 0.158, 1.59, 0.077, 0, -0.091, 0)
  box(board, cream, 4.26, 0.264, 1.625, 0.109, 0, 0, 0)
  box(board, trim, 4.025, 0.046, 1.401, 0.023, 0, 0.12, 0)
  const rows = [
    ['esc', ...'QWERTYUIOP', '⌫'],
    [['tab', 1.4], ...'ASDFGHJKL', ['↵', 1.6]],
    [['⇧', 1.8], ...'ZXCVBNM,.', ['⇧', 1.2]],
    [['ctrl', 1.25], ['alt', 1.25], ['', 6.5], '◀', '▼', '▶'],
  ]
  const keys = []
  const ivory = molded(0xffebd3),
    accent = molded(0xff550e)
  rows.forEach((row, j) => {
    let left = -1.97
    for (const item of row) {
      const [label, units] = Array.isArray(item) ? item : [item, 1]
      const step = (3.94 * units) / 12,
        w = step - 0.018
      const key = put(
        board,
        new T.Group(),
        left + step / 2,
        0.13,
        (j - 1.5) * 0.335,
      )
      left += step
      key.name = label
      keys.push(key)
      const cap = loft(
        [
          [w, 0.313, 0.04, 0, 0.24],
          [w, 0.31, 0.04, 0.062, 0.64],
          [w - 0.055, 0.258, 0.045, 0.197, 0.91],
          [w - 0.068, 0.245, 0.042, 0.211],
          [w - 0.09, 0.225, 0.035, 0.217],
          [0.002, 0.002, 0, 0.214],
        ],
        label === 'esc' || label === '↵' ? accent : ivory,
        4,
      )
      cap.rotation.x = -pi / 2
      key.add(cap)
      if (!label) continue
      const map = texture(128, 128, (c) => {
        c.fillStyle = '#1d1512'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = 'bold ' + (label.length > 1 ? 49 : 80) + 'px Arial'
        c.fillText(label, 64, 68)
      })
      decal(key, 0.208, 0.205, map, 0, 0.22, 0).rotation.x = -pi / 2
    }
  })
  return { board, keys }
}
function cable(root, monitor, board) {
  const socket = box(
    monitor,
    dark,
    0.25,
    0.196,
    0.234,
    0.035,
    1.75,
    -1.29,
    -0.2,
  )
  box(board, dark, 0.188, 0.181, 0.23, 0.028, 2.19, 0, -0.27)
  const start = monitor.localToWorld(new V(1.84, -1.29, -0.2))
  const end = board.localToWorld(new V(2.26, 0, -0.27))
  const path = new T.CatmullRomCurve3([
    start,
    start.clone().add(new V(0.32, -0.12, 0.16)),
    new V(2.96, -1.05, 0.69),
    new V(2.98, -1.56, 1.23),
    new V(2.45, -1.91, 1.55),
    end.clone().add(new V(0.34, -0.01, 0.08)),
    end,
  ])
  const steps = 600,
    frames = path.computeFrenetFrames(steps, false)
  const wire = []
  for (let i = 0; i <= steps; i++) {
    const u = i / steps,
      r = 0.129 * T.MathUtils.smoothstep(Math.min(u, 1 - u), 0.06, 0.178)
    const angle = u * 2 * pi * 25
    wire.push(
      path
        .getPointAt(u)
        .addScaledVector(frames.normals[i], r * Math.sin(angle))
        .addScaledVector(frames.binormals[i], r * Math.cos(angle)),
    )
  }
  mesh(
    root,
    new T.TubeGeometry(new T.CatmullRomCurve3(wire), 700, 0.051, 10, false),
    dark,
  )
  return socket
}
export function makeComputer() {
  const root = new T.Group()
  const { monitor, paint } = computer(root)
  monitor.rotation.set(0.255, -0.59, -0.135, 'ZXY')
  const { board, keys } = keyboard(root)
  const accessories = put(root, new T.Group())
  accessories.add(board)
  const socket = cable(accessories, monitor, board)
  return { root, monitor, paint, accessories, keys, socket }
}

export { box, mesh, disc, put, plastic, texture, decal, loft, molded }
