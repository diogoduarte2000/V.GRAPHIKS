import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { getLang, HOME_COPY } from '../src/shared/i18n.js'
import { isValidGaId, initAnalytics, trackEvent } from '../src/shared/analytics.js'

const readRepoFile = rel => readFileSync(fileURLToPath(new URL(`../${rel}`, import.meta.url)), 'utf8')

test('index.html exposes valid Schema.org JSON-LD graph, canonical, hreflang, and OpenGraph tags', () => {
  const html = readRepoFile('index.html')
  assert.match(html, /rel="canonical"\s+href="https:\/\/vgraphiks\.pt\/"/)
  assert.match(html, /hreflang="en"/)
  assert.match(html, /hreflang="pt-PT"/)
  assert.match(html, /hreflang="x-default"/)
  assert.match(html, /property="og:image"/)
  assert.match(html, /name="twitter:card"\s+content="summary_large_image"/)

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.ok(ldMatch, 'Expected application/ld+json block in index.html')
  const parsed = JSON.parse(ldMatch[1])
  assert.equal(parsed['@context'], 'https://schema.org')
  const types = parsed['@graph'].flatMap(node => node['@type'])
  for (const expectedType of ['ProfessionalService', 'DesignAgency', 'WebSite', 'ItemList', 'FAQPage']) {
    assert.ok(types.includes(expectedType), `Expected JSON-LD @graph to include ${expectedType}`)
  }
})

test('robots.txt, sitemap.xml, and llms.txt expose crawler & GEO discovery metadata', () => {
  const robots = readRepoFile('public/robots.txt')
  for (const bot of ['Googlebot', 'GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot']) {
    assert.match(robots, new RegExp(`User-agent:\\s*${bot}`))
  }
  assert.match(robots, /Sitemap:\s*https:\/\/vgraphiks\.pt\/sitemap\.xml/)

  const sitemap = readRepoFile('public/sitemap.xml')
  for (const loc of [
    'https://vgraphiks.pt/',
    'https://vgraphiks.pt/?lang=pt',
    'https://vgraphiks.pt/projects/lisboa-living/case-study/',
    'https://vgraphiks.pt/projects/kairos-ops/case-study/',
  ]) {
    assert.ok(sitemap.includes(`<loc>${loc}</loc>`), `Expected sitemap.xml to include ${loc}`)
  }

  const llms = readRepoFile('public/llms.txt')
  assert.match(llms, /V\.GRAPHIKS/)
  assert.match(llms, /Virtual Staging/i)
  assert.match(llms, /Consultoria de Inteligência Artificial/i)
})

test('i18n resolves ?lang=pt and ?lang=en query parameters for bilingual crawling', () => {
  assert.equal(getLang('?lang=pt'), 'pt')
  assert.equal(getLang('?lang=pt-PT'), 'pt')
  assert.equal(getLang('?lang=en'), 'en')
  assert.match(HOME_COPY.pt.title, /Consultoria de IA/)
  assert.match(HOME_COPY.en.title, /AI Consulting/)
})

test('GA4 Measurement ID validator accepts valid G- IDs and rejects invalid inputs', () => {
  assert.equal(isValidGaId('G-1A2B3C4D5E'), true)
  assert.equal(isValidGaId(''), false)
  assert.equal(isValidGaId('UA-12345-1'), false)
  assert.equal(isValidGaId('<script>'), false)
})

test('initAnalytics sets up dataLayer, gtag, and GSC verification tag cleanly', () => {
  const appendedHead = []
  globalThis.window = { location: { pathname: '/', search: '', href: 'https://vgraphiks.pt/' } }
  globalThis.document = {
    title: 'V.GRAPHIKS',
    querySelector: () => null,
    createElement: tag => ({ tag, dataset: {} }),
    head: { append: node => appendedHead.push(node) },
  }
  try {
    const res = initAnalytics({ measurementId: 'G-TEST1234', gscVerification: 'gsc-token-abc' })
    assert.equal(res.enabled, true)
    assert.equal(res.measurementId, 'G-TEST1234')
    assert.equal(typeof globalThis.window.gtag, 'function')
    assert.ok(Array.isArray(globalThis.window.dataLayer))
    assert.ok(appendedHead.some(n => n.tag === 'meta' && n.name === 'google-site-verification' && n.content === 'gsc-token-abc'))
    assert.ok(appendedHead.some(n => n.tag === 'script' && n.src.includes('G-TEST1234')))
    assert.equal(trackEvent('faq_expand', { question: 'Q1' }), true)
    assert.ok(globalThis.window.dataLayer.length >= 3)
  } finally {
    delete globalThis.window
    delete globalThis.document
  }
})
