import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HOME_COPY } from '../src/shared/i18n.js'

const path = rel => fileURLToPath(new URL('../' + rel, import.meta.url))
const read = rel => readFileSync(path(rel), 'utf8')
test('KAIROS has a real visual asset and bilingual AI service copy', () => {
  const html = read('index.html')
  const card = html.match(/<a class="project-card large kairos-project"[\s\S]*?<\/a>/)?.[0]
  assert.ok(card)
  assert.match(card, /\/images\/kairos-ai-orchestration\.webp/)
  assert.ok(existsSync(path('public/images/kairos-ai-orchestration.webp')))
  for (const match of card.matchAll(/data-i18n="([^"]+)"/g)) {
    assert.ok(HOME_COPY.en[match[1]], match[1])
    assert.ok(HOME_COPY.pt[match[1]], match[1])
  }
  assert.notEqual(HOME_COPY.en.kairosCoverTitle1, HOME_COPY.pt.kairosCoverTitle1)
  assert.match(HOME_COPY.en.kairosTitle, /Consulting & Automation/)
  assert.match(HOME_COPY.pt.kairosTitle, /Consultoria IA & Automação/)
  assert.ok(html.indexOf('large lisboa-project') < html.indexOf('large kairos-project'))
  assert.ok(html.indexOf('large kairos-project') < html.indexOf('large overseas-project'))
})
test('workflow examples identify benefits as illustrative and have keyboard tab navigation', () => {
  const text = read('src/case-study/main.js')
  assert.match(text, /ILLUSTRATIVE SCENARIO/)
  assert.match(text, /EXEMPLO DEMONSTRATIVO/)
  assert.match(text, /INTENDED BENEFIT/)
  assert.doesNotMatch(text, /-68% first-response time|From 3h down to 15 min per proposal|MEASURED IMPACT:/)
  assert.match(text, /event\.key === 'ArrowRight'/)
  assert.match(text, /aria-controls/)
})
