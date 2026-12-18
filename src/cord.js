import * as T from 'three'
import { ease, sample } from './timeline.js'

// The cable is one deformable tube. Reuse the index and attribute buffers
// while the scroll-driven control points bend around the different props.
export function cord(scene) {
  const n = 164,
    sides = 12
  const points = Array.from({ length: 8 }, () => new T.Vector3())
  const spline = new T.CatmullRomCurve3(points)
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(
    new Float32Array((n + 1) * sides * 3),
    3,
  )
  const normals = positions.clone()
  const indices = []
  for (let i = 0; i < n; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides)
      indices.push(a, b, a + sides, b, b + sides, a + sides)
    }
  geometry.setAttribute('position', positions)
  geometry.setAttribute('normal', normals)
  geometry.setIndex(indices)
  const tube = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color: 0x36241d,
      roughness: 0.32,
      side: T.DoubleSide,
    }),
  )
  tube.frustumCulled = false
  scene.add(tube)
  // Layouts in local studio coordinates, starting behind the subject.
  const path = [
    [
      0, 0.22, 0, 0.7, -0.2, 0.9, 0.1, 0.9, 0.5, 0.7, 0.8, 0.1, 0.85, -0.3, 1,
      -0.25, 1.6,
    ],
    [
      1, -0.2, -0.18, 0.13, -0.44, 0.36, -0.33, 0.12, -0.08, -0.38, 0.04, -0.42,
      0.28, -0.04, 0.49, 0.05, 1.5,
    ],
    [
      2, 0.05, -0.21, 0.43, -0.34, 0.52, -0.16, 0.28, 0.02, -0.23, 0.1, -0.472,
      0.33, -0.1, 0.62, 0.28, 1.4,
    ],
    [
      3, -0.09, -0.14, 0.3, -0.48, 0.44, -0.38, 0.29, -0.14, -0.29, 0.12, 0.09,
      0.33, -0.29, 0.52, -0.51, 1.36,
    ],
    [
      4, 0.286, 0.241, 0.505, 0.28, 0.48, 0.399, 0.2, 0.49, -0.23, 0.448, -0.54,
      0.495, -0.37, 0.72, 0.48, 1.4,
    ],
    [
      5, 0.07, -0.1, 0.34, -0.38, 0.49, -0.21, 0.44, 0.17, 0.27, 0.28, 0.1,
      0.23, -0.06, 0.11, -0.1, 0,
    ],
  ]
  geometry.setDrawRange(0, indices.length)
  positions.setUsage(T.DynamicDrawUsage)
  normals.setUsage(T.DynamicDrawUsage)
  const circle = Array.from({ length: sides }, (_, j) => [
    Math.cos((j * 2 * Math.PI) / sides),
    Math.sin((j * 2 * Math.PI) / sides),
  ])
  let previous
  const pos = new T.Vector3(),
    tan = new T.Vector3()
  return (frame) => {
    if (previous === frame) return
    previous = frame
    const { p, small } = frame
    const strength = ease(0.18, 0.65, p) * (1 - ease(4.11, 4.445, p))
    tube.visible = strength > 0.005
    if (!tube.visible) return
    const coords = sample(p, path)
    points.forEach((v, i) =>
      v.set(coords[i * 2] * 7.915, -coords[i * 2 + 1] * 7.915, i * 0.14),
    )
    // A shorter tail on phones keeps the copy clear.
    if (small)
      points.slice(0, 3).forEach((v) => {
        v.y = Math.min(v.y, 2.88)
      })
    if (small)
      points.slice(3).forEach((v, k) => {
        v.y = Math.max(v.y, -2.86)
        v.x +=
          Math.max(0, k - 1) *
          (-1 + 2 * ease(1, 2, p) - 2 * ease(2, 3, p)) *
          1.95
      })
    const radius = 0.116 * strength
    for (let i = 0; i <= n; i++) {
      spline.getPoint(i / n, pos)
      spline.getTangent(i / n, tan)
      for (let j = 0; j < sides; j++) {
        const [cos, z] = circle[j]
        const x = -cos * tan.y,
          y = cos * tan.x
        normals.setXYZ(i * sides + j, x, y, z)
        positions.setXYZ(
          i * sides + j,
          pos.x + x * radius,
          pos.y + y * radius,
          pos.z + z * radius,
        )
      }
    }
    normals.needsUpdate = positions.needsUpdate = true
  }
}
