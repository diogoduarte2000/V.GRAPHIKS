import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchProjects } from '../src/projects.js'
import { imageSources } from '../src/shared/media.js'

const config = { projectId: 'cachetest', dataset: 'production' }
const payload = { result: [{ title: 'Project', slug: 'project', url: '/project/' }] }
test('concurrent published reads share one request and reuse the successful response', async () => {
  let calls = 0, release
  const gate = new Promise(resolve => { release = resolve })
  const fetchImpl = async () => { calls++; await gate; return { ok: true, json: async () => payload } }
  const first = fetchProjects(config, { fetchImpl })
  const second = fetchProjects(config, { fetchImpl })
  release()
  const [a, b] = await Promise.all([first, second])
  assert.equal(calls, 1)
  assert.deepEqual(a, b)
  await fetchProjects(config, { fetchImpl })
  assert.equal(calls, 1)
  await fetchProjects({ ...config, dataset: 'other' }, { fetchImpl })
  assert.equal(calls, 2)
})
test('a failed CMS read can retry immediately without cached failure', async () => {
  let calls = 0
  const fetchImpl = async () => ({ ok: ++calls > 1, json: async () => payload })
  assert.deepEqual(await fetchProjects(config, { fetchImpl }), [])
  assert.equal((await fetchProjects(config, { fetchImpl })).length, 1)
  assert.equal(calls, 2)
})
test('local derivatives preserve aspect ratio and expose small viewport candidates', () => {
  const image = imageSources('/projects/forma/residence.webp')
  assert.equal(image.width / image.height, 1.5)
  assert.match(image.srcset, /480w/)
  assert.match(image.src, /^\/media\/forma-residence-/)
})
test('CDN transforms apply only to Sanity image assets and retain existing parameters', () => {
  const image = imageSources('https://cdn.sanity.io/images/project/production/asset.png?rect=0,0,100,100')
  const url = new URL(image.src)
  assert.equal(url.searchParams.get('w'), '1600')
  assert.equal(url.searchParams.get('rect'), '0,0,100,100')
  assert.match(image.srcset, /480w/)
  assert.deepEqual(imageSources('https://example.com/photo.png'), { src: 'https://example.com/photo.png' })
})
