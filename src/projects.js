import { setImageSources } from './shared/media.js'
// The static HTML is the fallback: available before JS and when the CMS is empty/offline.
export function safeUrl(value, base) {
  if (typeof value !== 'string' || !value.trim()) return null
  try {
    const url = new URL(value, base)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch { return null }
}

export function normalizeProjects(payload) {
  if (!Array.isArray(payload?.result)) return []
  return payload.result.flatMap(item => {
    if (!item || item._id?.startsWith('drafts.') || item._id?.startsWith('versions.')) return []
    const projectType = ['website', 'logo', 'identity'].includes(item.projectType) ? item.projectType : 'website'
    const url = safeUrl(item.url, globalThis.location?.origin || 'http://127.0.0.1:5173')
    if (typeof item.title !== 'string' || !item.title.trim() || (projectType === 'website' && !url) || !/^[a-z0-9-]+$/.test(item.slug || '')) return []
    return [{ title: item.title, slug: item.slug, description: item.description || '', category: item.category || ({ website: 'Website', logo: 'Logótipo', identity: 'Identidade visual' })[projectType], projectType, clientType: item.clientType === 'client' ? 'client' : 'concept', featured: item.featured !== false, year: item.year || '', url, socialLinks: Object.fromEntries(['instagram', 'x', 'behance'].map(key => [key, safeUrl(item.socialLinks?.[key], 'https://example.com')]).filter(([, value]) => value)), cover: safeUrl(item.coverUrl, 'https://cdn.sanity.io') || '/images/forma-building.svg', hasCover: Boolean(item.coverUrl), lead: item.lead || '', challenge: item.challenge || '', approach: item.approach || '', design: item.design || '', validation: item.validation || '', outcome: item.outcome || '', steps: Array.isArray(item.steps) ? item.steps.filter(step => typeof step === 'string' && step.trim()).slice(0, 3) : [] }]
  })
}

export const PROJECTS_QUERY = '*[_type == "project" && !defined(migratedTo) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(order asc, title asc)[0...100]{_id,title,"slug":slug.current,description,category,projectType,clientType,year,url,socialLinks,featured,lead,challenge,approach,design,validation,steps,outcome,"coverUrl":cover.asset->url}'

// Coalesce simultaneous reads and reuse published data briefly across SPA navigation.
// Failed reads are never cached, so reconnecting can retry immediately.
const projectRequests = new WeakMap()
export async function fetchProjects(config = {}, options = {}) {
  const { projectId, dataset = 'production' } = config
  if (!/^[a-z0-9-]+$/.test(projectId || '') || !/^[a-z0-9_-]+$/.test(dataset)) return []
  const fetchImpl = options.fetchImpl || fetch
  let cache = projectRequests.get(fetchImpl)
  if (!cache) { cache = new Map(); projectRequests.set(fetchImpl, cache) }
  const key = `${projectId}/${dataset}`
  const existing = cache.get(key)
  if (existing && (existing.pending || existing.expiresAt > Date.now())) return existing.promise
  const entry = { pending: true, expiresAt: 0 }
  entry.promise = requestProjects(config, { ...options, fetchImpl }).then(projects => {
    entry.pending = false
    if (projects.length) entry.expiresAt = Date.now() + 30_000
    else cache.delete(key)
    return projects
  })
  cache.set(key, entry)
  return entry.promise
}

async function requestProjects({ projectId, dataset = 'production' } = {}, { fetchImpl = fetch, timeout = 5000 } = {}) {
  if (!/^[a-z0-9-]+$/.test(projectId || '') || !/^[a-z0-9_-]+$/.test(dataset)) return []
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    const url = new URL(`https://${projectId}.apicdn.sanity.io/v2025-02-19/data/query/${dataset}`)
    url.search = new URLSearchParams({ query: PROJECTS_QUERY, perspective: 'published' })
    const response = await fetchImpl(url, { signal: controller.signal, cache: 'no-cache' })
    if (!response.ok) return []
    return normalizeProjects(await response.json())
  } catch (error) {
    if (import.meta.env?.DEV) console.warn('Sanity project request unavailable:', error.message)
    return []
  }
  finally { clearTimeout(timer) }
}

export async function initSelectedProjects() {
  const projects = await fetchProjects({ projectId: import.meta.env.VITE_SANITY_PROJECT_ID, dataset: import.meta.env.VITE_SANITY_DATASET || 'production' })
  const grid = document.querySelector('.projects-grid')
  if (!grid || !projects.length) return
  const fixedCards = [...grid.querySelectorAll('[data-fixed-project]')]
  const fixedSlugs = new Set(fixedCards.map(card => card.dataset.projectSlug))
  const projectsBySlug = new Map(projects.map(project => [project.slug, project]))
  fixedCards.forEach(card => {
    const project = projectsBySlug.get(card.dataset.projectSlug)
    if (!project) return
    if (!project.featured) { card.hidden = true; return }
    card.querySelector('h3').textContent = `${project.title} ↗`
    card.querySelector('.project-info p').textContent = project.description
    const year = card.querySelector('.project-year')
    if (year) year.textContent = project.year ? String(project.year) : ''
    const tags = card.querySelector('.project-tags')
    tags.replaceChildren()
    for (const label of [project.clientType === 'client' ? 'Cliente real' : 'Conceptual', ({ website: 'Website', logo: 'Logótipo', identity: 'Identidade visual' })[project.projectType]]) {
      const tag = document.createElement('span'); tag.textContent = label; tags.append(tag)
    }
    if (project.hasCover) {
      const picture = card.querySelector('.project-image')
      if (card.dataset.projectSlug === 'forest' && picture.classList.contains('bosque-cover')) {
        const image = picture.querySelector('img')
        setImageSources(image, project.cover, '(max-width: 700px) 100vw, 65vw')
        image.alt = `Capa do projeto ${project.title}`
        return
      }
      picture.className = 'project-image cms-fixed-cover'
      const image = document.createElement('img'); setImageSources(image, project.cover, '(max-width: 700px) 100vw, 65vw'); image.alt = `Capa do projeto ${project.title}`; image.loading = 'lazy'
      picture.replaceChildren(image)
    }
  })
  const urlKey = value => {
    try {
      const url = new URL(value, globalThis.location?.origin || 'http://127.0.0.1:5173')
      return `${url.origin}${url.pathname.replace(/\/+$/, '') || '/'}`
    } catch { return null }
  }
  const knownUrls = new Set(Array.from(grid.querySelectorAll('[data-fixed-project]')).map(card => urlKey(card.dataset.siteUrl)).filter(Boolean))
  const additionalProjects = projects.filter(project => {
    if (!project.featured || fixedSlugs.has(project.slug)) return false
    const key = urlKey(project.url)
    if (!key || knownUrls.has(key)) return false
    knownUrls.add(key)
    return true
  })
  if (!additionalProjects.length) return
  const fragment = document.createDocumentFragment()
  additionalProjects.forEach(project => {
    const card = document.createElement('a')
    card.className = 'project-card'
    card.href = `/projects/case-study/?project=${encodeURIComponent(project.slug)}`
    card.dataset.reveal = ''
    // User-authored CMS text is assigned as text, never injected as HTML.
    const picture = document.createElement('div'); picture.className = 'project-image'
    const image = document.createElement('img'); setImageSources(image, project.cover, '(max-width: 700px) 100vw, 65vw'); image.alt = project.title; image.loading = 'lazy'
    image.addEventListener('error', () => setImageSources(image, '/images/forma-building.svg'), { once: true })
    picture.append(image)
    const info = document.createElement('div'); info.className = 'project-info'
    const tags = document.createElement('div'); tags.className = 'project-tags'
    const category = document.createElement('span'); category.textContent = project.category; tags.append(category)
    const title = document.createElement('h3'); title.textContent = `${project.title} ↗`
    const description = document.createElement('p'); description.textContent = project.description
    const year = document.createElement('span'); year.className = 'project-year'; year.textContent = String(project.year)
    info.append(tags, title, description, year)
    card.append(picture, info)
    card.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'))
    card.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'))
    fragment.append(card)
  })
  grid.append(fragment)
  grid.dataset.source = 'local+sanity'
}
