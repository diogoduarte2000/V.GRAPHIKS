import './style.css'
import './editorial.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from '@studio-freight/lenis'
import { initSelectedProjects } from './projects.js'
import { getLang, setLang, HOME_COPY } from './shared/i18n.js'
import { initAnalytics, bindMarketingEvents, trackEvent } from './shared/analytics.js'

initAnalytics()
bindMarketingEvents()

const selectedProjectsReady = initSelectedProjects()
let currentLang = setLang(getLang())

gsap.registerPlugin(ScrollTrigger)

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ── Smooth Scroll (Lenis) ──
// Share GSAP's frame clock; native scrolling needs no animation loop.
const lenis = !reducedMotion && matchMedia('(pointer: fine)').matches ? new Lenis({
  duration: 1.2,
  easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothTouch: false,
}) : null
if (lenis) {
  gsap.ticker.add(time => lenis.raf(time * 1000))
  lenis.on('scroll', ScrollTrigger.update)
}

document.fonts.ready.then(() => ScrollTrigger.refresh())
window.addEventListener('load', () => ScrollTrigger.refresh())

// ── Language Toggle & i18n ──
const hamburger = document.getElementById('hamburger')
const mobileMenu = document.getElementById('mobile-menu')
const navbar = document.getElementById('navbar')
const logoLink = navbar?.querySelector('.logo')
const heroTitle = document.getElementById('hero-title')

function applyHomeLanguage(lang) {
  currentLang = setLang(lang)
  const dict = HOME_COPY[currentLang] || HOME_COPY.en
  document.title = dict.title
  const baseSiteUrl = (import.meta.env.VITE_SITE_URL || 'https://vgraphiks.pt').replace(/\/+$/, '')
  const canonicalHref = currentLang === 'pt' ? `${baseSiteUrl}/?lang=pt` : `${baseSiteUrl}/`
  const metaDesc = document.getElementById('meta-description')
  const ogTitle = document.getElementById('og-title')
  const ogDesc = document.getElementById('og-description')
  const ogUrl = document.getElementById('og-url')
  const ogLocale = document.getElementById('og-locale')
  const twTitle = document.getElementById('twitter-title')
  const twDesc = document.getElementById('twitter-description')
  const canonicalLink = document.getElementById('canonical-link')
  if (metaDesc && dict.metaDescription) metaDesc.setAttribute('content', dict.metaDescription)
  if (ogTitle) ogTitle.setAttribute('content', dict.title)
  if (ogDesc && dict.metaDescription) ogDesc.setAttribute('content', dict.metaDescription)
  if (ogUrl) ogUrl.setAttribute('content', canonicalHref)
  if (ogLocale) ogLocale.setAttribute('content', currentLang === 'pt' ? 'pt_PT' : 'en_US')
  if (twTitle) twTitle.setAttribute('content', dict.title)
  if (twDesc && dict.metaDescription) twDesc.setAttribute('content', dict.metaDescription)
  if (canonicalLink) canonicalLink.setAttribute('href', canonicalHref)

  if (navbar) navbar.setAttribute('aria-label', dict.navLabel)
  if (logoLink) logoLink.setAttribute('aria-label', dict.navLogoLabel)
  if (heroTitle) heroTitle.setAttribute('aria-label', dict.heroAriaLabel)
  if (hamburger && mobileMenu) {
    const isOpen = mobileMenu.classList.contains('active')
    hamburger.setAttribute('aria-label', isOpen ? dict.menuCloseLabel : dict.menuOpenLabel)
  }

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n
    if (key in dict) el.textContent = dict[key]
  })

  document.querySelectorAll('[data-lang-switch]').forEach(btn => {
    const active = btn.dataset.langSwitch === currentLang
    btn.classList.toggle('is-active', active)
    btn.setAttribute('aria-pressed', String(active))
  })
}

document.querySelectorAll('[data-lang-switch]').forEach(btn => {
  btn.addEventListener('click', () => {
    const nextLang = btn.dataset.langSwitch
    applyHomeLanguage(nextLang)
    trackEvent('language_switch', { language: nextLang })
    ScrollTrigger.refresh()
  })
})

applyHomeLanguage(currentLang)

// ── Hamburger Menu ──
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active')
    mobileMenu.classList.toggle('active')
    const isOpen = mobileMenu.classList.contains('active')
    const dict = HOME_COPY[currentLang] || HOME_COPY.en
    document.body.classList.toggle('menu-open', isOpen)
    hamburger.setAttribute('aria-expanded', String(isOpen))
    hamburger.setAttribute('aria-label', isOpen ? dict.menuCloseLabel : dict.menuOpenLabel)
    if (mobileMenu.classList.contains('active')) {
      lenis?.stop()
    } else {
      lenis?.start()
    }
  })

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      const dict = HOME_COPY[currentLang] || HOME_COPY.en
      hamburger.classList.remove('active')
      mobileMenu.classList.remove('active')
      document.body.classList.remove('menu-open')
      hamburger.setAttribute('aria-expanded', 'false')
      hamburger.setAttribute('aria-label', dict.menuOpenLabel)
      lenis?.start()
    })
  })
}

// ── Main Init ──
function initAll() {
  initAnimations()
  initCounters()
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) initMagnetic()
  ScrollTrigger.refresh()
}

function initAnimations() {
  if (reducedMotion) return
  gsap.from('.hero-title-line', { y: 55, opacity: 0, duration: .95, stagger: .12, ease: 'power3.out' })
  gsap.from('.shape', { scale: .6, opacity: 0, duration: 1.2, stagger: .1, ease: 'power3.out', delay: .15 })
  gsap.from('.hero-bottom', { y: 20, opacity: 0, duration: .8, delay: .3, ease: 'power3.out' })
  // Native intersections remain accurate when CMS images or fonts change layout.
  const reveals = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      gsap.fromTo(entry.target, { y: 24, opacity: .5 }, { y: 0, opacity: 1, duration: .65, ease: 'power2.out' })
      reveals.unobserve(entry.target)
    })
  }, { threshold: .05 })
  document.querySelectorAll('[data-reveal]').forEach(el => reveals.observe(el))
  gsap.to('.shape-stage .square', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }, y: -45, rotation: -10 })
  gsap.to('.shape-stage .circle', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }, y: 35 })
  gsap.to('.shape-stage .triangle', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }, y: -25, rotation: 10 })
}

// ── Magnetic Effect ──
function initMagnetic() {
  const magnets = document.querySelectorAll('.hero-work-link .round-arrow')

  magnets.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2

      gsap.to(btn, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.3,
        ease: 'power2.out'
      })
    })

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.3)'
      })
    })
  })
}

// ── Counter Animation ──
function initCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.getAttribute('data-count'))
    if (reducedMotion) { el.textContent = target; return }
    gsap.to(el, {
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      duration: 2, ease: 'power2.out',
      textContent: target,
      snap: { textContent: 1 },
      onUpdate: function() {
        el.textContent = Math.round(parseFloat(el.textContent))
      }
    })
  })
}

// ── Digital Clock ──
const clockEl = document.getElementById('clock')
if (clockEl) {
  let timer, visible = false
  const updateClock = () => {
    clockEl.textContent = new Date().toLocaleTimeString('pt-PT', { hour12: false })
  }
  const syncClock = () => {
    clearInterval(timer)
    if (visible && !document.hidden) { updateClock(); timer = setInterval(updateClock, 1000) }
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncClock() })
  observer.observe(clockEl)
  document.addEventListener('visibilitychange', syncClock)
  updateClock()
}

// ── Email Template ──
const emailBtn = document.getElementById('email-btn')
if (emailBtn) {
  emailBtn.addEventListener('click', () => {
    const email = 'v.graphikscorp@gmail.com'
    const dict = HOME_COPY[currentLang] || HOME_COPY.en
    const subject = encodeURIComponent(dict.emailSubject)
    const body = encodeURIComponent(dict.emailBody)
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
  })
}

// ── Smooth Scroll Links ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault()
    const hash = this.getAttribute('href')
    const target = hash === '#' ? document.documentElement : document.getElementById(hash.slice(1))
    if (!target) return
    if (lenis) lenis.scrollTo(target, { offset: -90 })
    else window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + scrollY - 90), behavior: reducedMotion ? 'instant' : 'smooth' })
  })
})

// Close the mobile menu with Escape and return focus to its trigger.
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileMenu.classList.contains('active')) {
    hamburger.click()
    hamburger.focus()
  }
})

initAll()
selectedProjectsReady.then(() => ScrollTrigger.refresh())
