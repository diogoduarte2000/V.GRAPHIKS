import { setupMenu } from '../shared/ui.js'
import './style.css'
import '../project-bar.css'

setupMenu({ button: document.querySelector('.menu-button'), nav: document.querySelector('.volta-nav nav'), openLabel: 'Abrir menu', closeLabel: 'Fechar menu', onChange: open => { document.querySelector('.menu-button').textContent = open ? 'Fechar' : 'Menu' } })

const choices = [...document.querySelectorAll('.choice')]
choices.forEach(choice => choice.addEventListener('click', () => {
  choices.forEach(item => item.classList.toggle('selected', item === choice))
}))

const tram = document.querySelector('.intro-tram img')
if (tram && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let scheduled = false
  let visible = false
  let hoverBounds = null
  let scrollOffset = 0
  let hoverX = 0
  let hoverY = 0
  const applyTram = () => {
    tram.style.transform = `translate3d(${hoverX}px, ${scrollOffset + hoverY}px, 0) rotate(${hoverX * 0.035}deg)`
  }
  const updateTram = () => {
    scheduled = false
    if (!visible || document.hidden) return
    const bounds = tram.parentElement.getBoundingClientRect()
    const distance = innerHeight / 2 - (bounds.top + bounds.height / 2)
    scrollOffset = Math.max(-28, Math.min(28, distance * 0.065))
    applyTram()
  }
  const queueTram = () => {
    if (scheduled || !visible || document.hidden) return
    scheduled = true
    requestAnimationFrame(updateTram)
  }
  addEventListener('scroll', queueTram, { passive: true })
  addEventListener('resize', () => { hoverBounds = null; queueTram() })
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) queueTram() }, { rootMargin: '100px' })
  visibility.observe(tram.parentElement)
  document.addEventListener('visibilitychange', queueTram)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    tram.parentElement.addEventListener('pointerenter', () => { hoverBounds = tram.parentElement.getBoundingClientRect() })
    tram.parentElement.addEventListener('pointermove', event => {
      const rect = hoverBounds || tram.parentElement.getBoundingClientRect()
      hoverX = ((event.clientX - rect.left) / rect.width - .5) * 36
      hoverY = ((event.clientY - rect.top) / rect.height - .5) * 24
      tram.style.transition = 'transform .18s ease-out'
      queueTram()
    })
    tram.parentElement.addEventListener('pointerleave', () => {
      hoverX = 0
      hoverY = 0
      hoverBounds = null
      tram.style.transition = 'transform .55s cubic-bezier(.2,.8,.2,1)'
      applyTram()
    })
  }
  queueTram()
}
