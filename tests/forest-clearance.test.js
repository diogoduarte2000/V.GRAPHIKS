import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { clearTreePosition, constructionEnvelope as e } from '../src/bosque/clearance.js'

test('canopies clear the full open structure while remaining planted on the island', () => {
  const structure = new Box3(new Vector3(e.minX, 0, e.minZ), new Vector3(e.maxX, 7, e.maxZ))
  for (const tree of [
    { x: -3.5, z: -1, scale: 1.1, height: 4.8 },
    { x: 2.8, z: -2.5, scale: 1, height: 5 },
    { x: 3.8, z: -1.5, scale: .8, height: 3.8 },
    { x: -1, z: -3.6, scale: 1.1, height: 4.4 },
  ]) {
    const safe = clearTreePosition(tree)
    const canopy = new Box3(
      new Vector3(safe.x - safe.scale, 0, safe.z - safe.scale),
      new Vector3(safe.x + safe.scale, safe.height, safe.z + safe.scale),
    )
    assert.equal(structure.intersectsBox(canopy), false)
    assert.ok(Math.hypot(safe.x, safe.z) < 6.6)
    assert.equal(safe.scale, tree.scale)
    assert.equal(safe.height, tree.height)
  }
})
