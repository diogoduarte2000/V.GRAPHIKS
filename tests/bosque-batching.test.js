import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, BoxGeometry, Group, InstancedMesh, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { batchStaticMeshes } from '../src/bosque/batch.js'

const bounds = object => {
  object.updateMatrixWorld(true)
  const box = new Box3().setFromObject(object, true)
  return [...box.min.toArray(), ...box.max.toArray()]
}
const close = (actual, expected) => actual.forEach((value, index) => assert.ok(Math.abs(value - expected[index]) < 1e-6))

test('batching preserves geometry, normals, UVs and transformed bounds', () => {
  const group = new Group(), material = new MeshStandardMaterial()
  const geometry = new BoxGeometry(1, 1, 1)
  const a = new Mesh(geometry, material), b = new Mesh(geometry, material)
  a.position.set(-2, .4, 1); a.scale.set(.2, 2.2, 3.5); a.rotation.z = -.35
  b.position.set(2, 1, -1); b.scale.set(2.4, .1, .8); b.rotation.y = .7
  a.castShadow = b.castShadow = true
  a.receiveShadow = b.receiveShadow = true
  group.add(a, b)
  const before = bounds(group)
  batchStaticMeshes(group)
  assert.equal(group.children.length, 1)
  const combined = group.children[0]
  assert.equal(combined.geometry.index.count, geometry.index.count * 2)
  assert.equal(combined.geometry.attributes.normal.count, geometry.attributes.normal.count * 2)
  assert.equal(combined.geometry.attributes.uv.count, geometry.attributes.uv.count * 2)
  assert.equal(combined.castShadow, true)
  assert.equal(combined.receiveShadow, true)
  close(bounds(group), before)
})

test('movable construction layers remain independent; transparent and instanced meshes stay intact', () => {
  const root = new Group(), roof = new Group(), wall = new Group()
  const material = new MeshStandardMaterial(), glass = new MeshStandardMaterial({ transparent: true, opacity: .32 })
  for (const parent of [roof, wall]) {
    parent.add(new Mesh(new BoxGeometry(1, 1, 1), material), new Mesh(new BoxGeometry(2, .2, 1), material))
  }
  const pane = new Mesh(new BoxGeometry(1, 1, .02), glass)
  const trees = new InstancedMesh(new BoxGeometry(1, 1, 1), material, 2)
  root.add(roof, wall, pane, trees)
  batchStaticMeshes(root)
  assert.equal(roof.children.length, 1)
  assert.equal(wall.children.length, 1)
  assert.equal(pane.parent, root)
  assert.equal(trees.parent, root)
  const wallPosition = wall.getWorldPosition(new Vector3()).clone()
  const before = bounds(roof)
  roof.position.y = 2.4
  close(bounds(roof), before.map((value, index) => index === 1 || index === 4 ? value + 2.4 : value))
  assert.deepEqual(wall.getWorldPosition(new Vector3()).toArray(), wallPosition.toArray())
})
