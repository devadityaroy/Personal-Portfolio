import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Only merge siblings that share a material and a motion transform.
// Rotating the parent keeps every original surface, normal and UV intact.
export function batchParts(parent, exclude) {
  const sets = new Map()
  for (const item of parent.children) {
    if (item.isGroup) batchParts(item, exclude)
    if (!item.isMesh || item === exclude || item.material.transparent) continue
    const byType = sets.get(item.material) || [[], []]
    sets.set(item.material, byType)
    byType[Number(!!item.geometry.index)].push(item)
  }
  for (const pair of sets.values())
    for (const parts of pair) {
      if (parts.length < 2) continue
      const geometry = mergeGeometries(
        parts.map((part) => {
          part.updateMatrix()
          return part.geometry.applyMatrix4(part.matrix)
        }),
      )
      parent.add(new T.Mesh(geometry, parts[0].material))
      parent.remove(...parts)
    }
}

// Keep the individual keys for picking and the floating letters. Draw the
// keyboard in three batches. A press only updates its range of vertices.
export function batchKeys(board, keys) {
  const batches = new Map()
  const ranges = keys.map(() => [])
  const atlas = document.createElement('canvas')
  atlas.width = 1024
  atlas.height = 128 * Math.ceil(keys.length / 8)
  const ctx = atlas.getContext('2d')
  const map = new T.CanvasTexture(atlas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const type = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
  })
  keys.forEach((key, i) => {
    key.updateMatrix()
    for (const part of key.children) {
      part.updateMatrix()
      const geometry = part.geometry
        .clone()
        .applyMatrix4(part.matrix)
        .applyMatrix4(key.matrix)
      const n = geometry.attributes.position.count
      geometry.setAttribute(
        'keyId',
        new T.Uint8BufferAttribute(new Uint8Array(n).fill(i), 1),
      )
      let material = part.material
      if (material.map) {
        const x = (i % 8) * 128,
          y = Math.floor(i / 8) * 128
        ctx.drawImage(material.map.image, x, y)
        const uv = geometry.attributes.uv
        for (let k = 0; k < n; k++)
          uv.setXY(
            k,
            (x + uv.getX(k) * 128) / atlas.width,
            1 - (y + (1 - uv.getY(k)) * 128) / atlas.height,
          )
        material = type
      }
      if (!batches.has(material)) batches.set(material, [])
      batches.get(material).push({ geometry, i, n })
    }
    board.remove(key)
  })
  for (const [material, items] of batches) {
    const geo = mergeGeometries(items.map((item) => item.geometry))
    const pos = geo.attributes.position
    pos.setUsage(T.DynamicDrawUsage)
    board.add(new T.Mesh(geo, material))
    let start = 0
    const base = pos.array.slice()
    for (const { i, n } of items) {
      ranges[i].push({ pos, base, start, end: start + n * 3 })
      start += n * 3
    }
  }
  const last = keys.map(() => 0)
  return (i, depth) => {
    if (depth === last[i]) return
    last[i] = depth
    for (const { pos, base, start, end } of ranges[i]) {
      for (let k = start + 1; k < end; k += 3) pos.array[k] = base[k] - depth
      pos.addUpdateRange(start, end - start)
      pos.needsUpdate = true
    }
  }
}
