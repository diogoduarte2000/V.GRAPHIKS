import { Mesh } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Bake local transforms only. Animated parents (roof and walls) stay independent.
// Transparent meshes retain their original depth-sorting and draw order.
export function batchStaticMeshes(root) {
  const consumed = new Set()
  function batch(parent) {
    for (const child of [...parent.children]) {
      if (child.isGroup) batch(child)
    }
    const buckets = new Map()
    for (const child of parent.children) {
      if (!child.isMesh || child.isInstancedMesh || Array.isArray(child.material) || child.material.transparent) continue
      const key = `${child.material.uuid}:${child.castShadow}:${child.receiveShadow}`
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(child)
    }
    for (const meshes of buckets.values()) {
      if (meshes.length < 2) continue
      const pieces = meshes.map(mesh => {
        mesh.updateMatrix()
        return mesh.geometry.clone().applyMatrix4(mesh.matrix)
      })
      const geometry = mergeGeometries(pieces, false)
      pieces.forEach(piece => piece.dispose())
      if (!geometry) continue
      geometry.computeBoundingBox()
      geometry.computeBoundingSphere()
      const combined = new Mesh(geometry, meshes[0].material)
      combined.name = `${parent.name || 'static'}-batch`
      combined.castShadow = meshes[0].castShadow
      combined.receiveShadow = meshes[0].receiveShadow
      parent.add(combined)
      for (const mesh of meshes) {
        consumed.add(mesh.geometry)
        parent.remove(mesh)
      }
    }
  }
  batch(root)
  const retained = new Set()
  root.traverse(object => {
    if (!object.isMesh) return
    object.updateMatrix()
    object.matrixAutoUpdate = false
    retained.add(object.geometry)
  })
  for (const geometry of consumed) {
    if (!retained.has(geometry)) geometry.dispose()
  }
}
