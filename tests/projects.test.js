import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeProjects, fetchProjects, safeUrl } from '../src/projects.js'

const config = { projectId: 'test1234', dataset: 'production' }
test('empty, unconfigured or unavailable CMS preserves the static portfolio', async () => {
  assert.deepEqual(await fetchProjects(), [])
  assert.deepEqual(await fetchProjects(config, { fetchImpl: async () => ({ ok: true, json: async () => ({ result: [] }) }) }), [])
  assert.deepEqual(await fetchProjects(config, { fetchImpl: async () => { throw new Error('offline') } }), [])
  assert.deepEqual(await fetchProjects(config, { fetchImpl: async () => ({ ok: false }) }), [])
})
test('Sanity projects normalize projected media and local landing links', () => {
  const result = normalizeProjects({ result: [{ title: 'FORMA', slug: 'forma', url: '/projects/forma/', coverUrl: 'https://cdn.sanity.io/images/test1234/production/cover.png', year: 2026 }] })
  assert.equal(result[0].cover, 'https://cdn.sanity.io/images/test1234/production/cover.png')
  assert.equal(result[0].url, 'http://127.0.0.1:5173/projects/forma/')
  assert.equal(result[0].slug, 'forma')
})
test('a logo project can be managed without a website URL', () => {
  const result = normalizeProjects({ result: [{ title: 'Mussulanda', slug: 'mussulanda', projectType: 'logo', clientType: 'client', socialLinks: { instagram: 'https://www.instagram.com/mussuluanda_tours/', x: 'javascript:alert(1)' }, featured: true }] })
  assert.equal(result[0].projectType, 'logo')
  assert.equal(result[0].clientType, 'client')
  assert.equal(result[0].url, null)
  assert.equal(result[0].socialLinks.instagram, 'https://www.instagram.com/mussuluanda_tours/')
  assert.equal(result[0].socialLinks.x, undefined)
})
test('unsafe URLs and incomplete records cannot replace the fallback', () => {
  assert.equal(safeUrl('javascript:alert(1)', 'http://localhost'), null)
  assert.deepEqual(normalizeProjects({ result: [null, { title: 3 }, { title: 'Bad', url: 'data:text/html,bad' }, { url: '/hello' }, { _id: 'drafts.a', title: 'Draft', url: '/draft' }] }), [])
})
test('request loads published projects and populated covers', async () => {
  await fetchProjects(config, { fetchImpl: async url => {
    assert.equal(url.hostname, 'test1234.apicdn.sanity.io')
    assert.equal(url.searchParams.get('perspective'), 'published')
    assert.match(url.searchParams.get('query'), /projectType/)
    assert.match(url.searchParams.get('query'), /cover.asset->url/)
    return { ok: true, json: async () => ({ result: [] }) }
  } })
})
