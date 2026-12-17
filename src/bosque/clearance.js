// The full ground-plane envelope swept by the roof and walls, including the
// house's offset on the island. Keep the entire canopy outside it, not just trunks.
export const constructionEnvelope = { minX: -3.75, maxX: 3.75, minZ: -2.1, maxZ: 2.55 }

export function clearTreePosition(tree) {
  const padding = tree.scale + .18
  const minX = constructionEnvelope.minX - padding
  const maxX = constructionEnvelope.maxX + padding
  const minZ = constructionEnvelope.minZ - padding
  const maxZ = constructionEnvelope.maxZ + padding
  if (tree.x <= minX || tree.x >= maxX || tree.z <= minZ || tree.z >= maxZ) return tree
  const exits = [
    { distance: tree.x - minX, x: minX, z: tree.z },
    { distance: maxX - tree.x, x: maxX, z: tree.z },
    { distance: tree.z - minZ, x: tree.x, z: minZ },
    { distance: maxZ - tree.z, x: tree.x, z: maxZ },
  ]
  const nearest = exits.reduce((best, exit) => exit.distance < best.distance ? exit : best)
  return { ...tree, x: nearest.x, z: nearest.z }
}
