import { setupMenu, setupDialog } from '../shared/ui.js'
import './style.css'
import '../project-bar.css'
import gsap from 'gsap'

const closeMenu = setupMenu({
  button: document.querySelector('.menu-toggle'), nav: document.querySelector('.nav nav'),
  openLabel: 'Open navigation', closeLabel: 'Close navigation',
  onChange: open => { document.querySelector('.menu-toggle span').textContent = open ? '−' : '+' },
})
const enquiry = document.querySelector('.enquiry-dialog')
const openEnquiry = setupDialog(enquiry, '.dialog-close')
for (const button of document.querySelectorAll('[data-enquiry]')) {
  button.addEventListener('click', () => { closeMenu(); openEnquiry(button) })
}
document.querySelector('#enquiry-form').addEventListener('submit', event => {
  event.preventDefault()
  event.currentTarget.querySelector('.form-status').textContent = 'Enquiry preview complete. This is a concept website; nothing was sent or stored.'
})
for (const details of document.querySelectorAll('.expertise-list details')) {
  details.addEventListener('toggle', () => {
    details.querySelector('.details-symbol').textContent = details.open ? '−' : '+'
  })
}
const drawing = document.querySelector('.drawing-disclosure')
let painted = false
drawing.addEventListener('toggle', () => {
  if (!drawing.open || painted) return
  painted = true
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const image = document.querySelector('.paint-color')
  const brush = { progress: 0 }
  image.style.setProperty('--paint-edge', '0%')
  gsap.to(brush, { progress: 105, duration: 2.2, ease: 'power2.inOut', onUpdate: () => image.style.setProperty('--paint-edge', `${brush.progress}%`) })
})

// A soft cloud layer drifts away once each architectural image enters view.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveals = [...document.querySelectorAll('.hero, .project-photo')]
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      const veil = entry.target.querySelector('.cloud-veil')
      gsap.to(veil, { xPercent: -36, yPercent: -32, scale: 1.15, opacity: 0, duration: 2.8, ease: 'power2.inOut', onComplete: () => veil.remove() })
    }
  }, { threshold: .12 })
  for (const element of reveals) {
    element.classList.add('cloud-reveal')
    const veil = document.createElement('div')
    veil.className = 'cloud-veil'
    veil.setAttribute('aria-hidden', 'true')
    element.append(veil)
    const image = element.querySelector('img')
    if (image.complete) observer.observe(element)
    else {
      image.addEventListener('load', () => observer.observe(element), { once: true })
      image.addEventListener('error', () => veil.remove(), { once: true })
    }
  }
}
