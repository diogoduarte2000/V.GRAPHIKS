import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HOME_COPY } from '../src/shared/i18n.js'

const path = rel => fileURLToPath(new URL('../' + rel, import.meta.url))
const read = rel => readFileSync(path(rel), 'utf8')
test('OVERSEAS is a distinct, bilingual project with its own local case study and website', () => {
  const html = read('index.html')
  const card = html.match(/<a class="project-card large overseas-project"[\s\S]*?<\/a>/)?.[0]
  assert.ok(card)
  assert.match(card, /href="\/projects\/overseas\/case-study\/"/)
  assert.match(card, /data-project-slug="overseas"/)
  assert.match(card, /data-site-url="\/projects\/overseas\/index\.html"/)
  for (const match of card.matchAll(/data-i18n="([^"]+)"/g)) {
    assert.ok(HOME_COPY.en[match[1]], match[1])
    assert.ok(HOME_COPY.pt[match[1]], match[1])
  }
  assert.notEqual(HOME_COPY.en.overseasDesc, HOME_COPY.pt.overseasDesc)
  assert.match(read('projects/overseas/case-study/index.html'), /data-project="overseas"/)
  assert.match(read('vite.config.js'), /overseasCase/)
  assert.match(read('src/case-study/main.js'), /forest\|overseas\|lisboa-living/)
  const site = read('public/projects/overseas/index.html')
  assert.match(site, /Designed &amp; developed by/)
  for (const name of ['styles.css','app.js','models.js','map.js','world.js','assets/terminal.jpg','assets/ocean.jpg']) {
    assert.ok(existsSync(path('public/projects/overseas/' + name)), name)
  }
  assert.match(read('public/sitemap.xml'), /\/projects\/overseas\/case-study\//)
})
