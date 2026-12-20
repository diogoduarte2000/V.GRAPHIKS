import { setImageSources } from '../shared/media.js'
import './style.css'
import gsap from 'gsap'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const menuButton = document.querySelector('#menu-toggle')
const menu = document.querySelector('#b-menu')
const main = document.querySelector('main')
function setMenu(open) {
  menu.classList.toggle('open', open)
  menu.inert = !open
  forest?.setPaused(open)
  main.inert = open
  document.querySelector('.b-footer').inert = open
  document.body.classList.toggle('menu-open', open)
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  if (open) menu.querySelector('a').focus()
}
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')))
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)))
document.querySelectorAll('.b-nav a').forEach(link => link.addEventListener('click', () => setMenu(false)))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuButton.focus() }
})
document.querySelector('.back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' }))

if (!reducedMotion) {
  gsap.from('.hero-copy h1', { opacity: 0, y: 30, duration: 1.2, ease: 'power3.out' })
  gsap.from('.hero-copy p, .hero-copy .underline-link', { opacity: 0, y: 20, stagger: .12, duration: 1, delay: .25, ease: 'power2.out' })
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return
    gsap.fromTo(entry.target, { opacity: .55, y: 25 }, { opacity: 1, y: 0, duration: .9, ease: 'power2.out' })
    observer.unobserve(entry.target)
  }), { threshold: .15 })
  document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element))
}

let forest = null
const modelControls = [...document.querySelectorAll('.scene-toolbar button')]
async function initScene() {
  modelControls.forEach(button => button.disabled = true)
  try {
    const { createForest } = await import('./scene.js')
    forest = await createForest(document.querySelector('#forest-scene'), { reducedMotion })
    if (!forest) throw new Error('WebGL unavailable')
    document.querySelector('#scene-wrap').classList.add('ready')
    modelControls.forEach(button => button.disabled = false)
  } catch {
    const fallback = document.querySelector('#scene-fallback')
    setImageSources(fallback.querySelector('img'), fallback.querySelector('img').dataset.src)
    fallback.hidden = false
    document.querySelector('.scene-toolbar').hidden = true
    document.querySelector('.scene-callout').hidden = true
    document.querySelector('#scene-status').textContent = 'Static view of the house. The 3D model is not available on this device.'
  }
}
// Defer the WebGL download and allocation until the model is near the viewport.
const sceneLoader = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return
  sceneLoader.disconnect()
  initScene()
}, { rootMargin: '200px' })
sceneLoader.observe(document.querySelector('#scene-wrap'))
const announce = text => { document.querySelector('#scene-status').textContent = text }
const autoButton=document.querySelector('#scene-auto')
if(reducedMotion)autoButton.hidden=true
autoButton.addEventListener('click',()=>{
  const enabled=autoButton.getAttribute('aria-pressed')!=='true'
  autoButton.setAttribute('aria-pressed',String(enabled))
  autoButton.setAttribute('aria-label',enabled?'Pause automatic rotation':'Resume automatic rotation')
  autoButton.textContent=enabled?'Ⅱ':'▷'
  forest?.setAutoRotate(enabled)
  announce(enabled?'Automatic rotation resumed.':'Automatic rotation paused.')
})
document.querySelector('#scene-rotate').addEventListener('click', () => { forest?.rotate(); announce('Model rotated 45 degrees.') })
document.querySelector('#scene-light').addEventListener('click', event => {
  const button = event.currentTarget, value = button.getAttribute('aria-pressed') !== 'true'
  button.setAttribute('aria-pressed', String(value)); forest?.setNight(value)
  button.innerHTML = value ? '<span>☀</span> Daylight' : '<span>◑</span> Dusk'
  announce(value ? 'Model shown at dusk.' : 'Model shown in daylight.')
})
document.querySelector('#scene-explode').addEventListener('click', event => {
  const button = event.currentTarget, value = button.getAttribute('aria-pressed') !== 'true'
  button.setAttribute('aria-pressed', String(value)); forest?.setExploded(value)
  button.innerHTML = value ? '<span>⊞</span> Assemble' : '<span>⊞</span> Structure'
  announce(value ? 'Roof and walls separated to reveal the structure and interior.' : 'House returned to its original form.')
})
let scrollPending = false
function updateScroll() {
  document.body.classList.toggle('scrolled', scrollY > 60)
  forest?.setScroll(Math.min(1, scrollY / innerHeight))
  scrollPending = false
}
addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateScroll) } }, { passive: true })
updateScroll()

const materials = {
  "madeira": {
    "number": "01",
    "label": "PINE · MATERIAL STUDY",
    "kicker": "01 / STRUCTURE & CLADDING",
    "title": "The strength of<br>growing slowly.",
    "description": "A lightweight structure designed for dry assembly. Timber adds warmth and makes it possible to imagine joints that come apart, rather than being demolished.",
    "facts": [
      [
        "Preferred origin",
        "Local and traceable"
      ],
      [
        "Construction method",
        "Dry assembly"
      ],
      [
        "End of life",
        "Designed for reuse"
      ]
    ]
  },
  "cortica": {
    "number": "02",
    "label": "CORK · MATERIAL STUDY",
    "kicker": "02 / PROTECTION & COMFORT",
    "title": "A skin that comes<br>from the forest.",
    "description": "A natural material for thinking about comfort and protection. In this concept, cork forms a layer of insulation and texture, with its application subject to detailed design.",
    "facts": [
      [
        "Preferred origin",
        "Portuguese production"
      ],
      [
        "Proposed application",
        "Insulation and cladding"
      ],
      [
        "Selection criteria",
        "Composition and traceability"
      ]
    ]
  },
  "terra": {
    "number": "03",
    "label": "EARTH · MATERIAL STUDY",
    "kicker": "03 / MASS & TEXTURE",
    "title": "The place itself<br>can be a material.",
    "description": "Earth brings a space closer to its landscape. We explore the texture and mass of a material that calls for care with its origin, technique and the conditions of each site.",
    "facts": [
      [
        "Origin to explore",
        "Resources of the region"
      ],
      [
        "Proposed application",
        "Walls and finishes"
      ],
      [
        "Selection criteria",
        "Suitability for the climate"
      ]
    ]
  }
}
const tabs = [...document.querySelectorAll('[role=tab]')]
function selectMaterial(key) {
  const data=materials[key]
  tabs.forEach(tab => {const selected=tab.dataset.material===key;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1})
  const panel=document.querySelector('#material-panel')
  panel.setAttribute('aria-labelledby',`tab-${key}`)
  panel.querySelector('.material-kicker').textContent=data.kicker
  panel.querySelector('.material-title').innerHTML=data.title
  panel.querySelector('.material-description').textContent=data.description
  const facts=panel.querySelector('.material-facts');facts.replaceChildren()
  data.facts.forEach(([label,value])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;row.append(dt,dd);facts.append(row)})
  const visual=document.querySelector('.material-visual');visual.dataset.material=key
  visual.querySelector('.sample-number').textContent=`M / ${data.number}`
  visual.querySelector('.sample-label').textContent=data.label
}
tabs.forEach((tab,index) => {
  tab.addEventListener('click',()=>selectMaterial(tab.dataset.material))
  tab.addEventListener('keydown',event=>{
    let next=index
    if(event.key==='ArrowRight')next=(index+1)%tabs.length
    else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length
    else if(event.key==='Home')next=0
    else if(event.key==='End')next=tabs.length-1
    else return
    event.preventDefault();tabs[next].focus();selectMaterial(tabs[next].dataset.material)
  })
})

const studies = {
  "clareira": {
    "title": "Clearing House",
    "number": "STUDY 01 / ARCHITECTURE & LANDSCAPE",
    "image": "/projects/bosque/architecture-lossless.webp",
    "alt": "Concept visualization of a contemporary timber pavilion in a forest",
    "description": "A home imagined from a clearing. A timber structure frames a living space open to the landscape, with a deck as a transition between inside and outside. The model explores scale and form; the image is a conceptual visualization, not a completed building.",
    "specs": [
      [
        "PROPOSED SYSTEM",
        "Timber structure"
      ],
      [
        "RELATIONSHIP TO PLACE",
        "A forest clearing"
      ],
      [
        "STATUS",
        "Unbuilt concept"
      ]
    ]
  },
  "raiz": {
    "title": "Root House",
    "number": "STUDY 02 / LANDSCAPE & SITING",
    "image": "/projects/forest/root-house.webp",
    "alt": "Concept visualization of a timber retreat on a wooded slope",
    "description": "Before designing a home, design a relationship with the land. This study explores how shade, existing trees and paths can guide the siting of a small retreat. The elevated timber volume follows the slope, leaving the ground and existing trees undisturbed. This is an unbuilt architectural concept.",
    "specs": [
      [
        "STARTING POINT",
        "Existing trees"
      ],
      [
        "STUDY FOCUS",
        "Shade and orientation"
      ],
      [
        "STATUS",
        "Unbuilt concept"
      ]
    ]
  }
}
const projectDialog=document.querySelector('#place-dialog')
document.querySelectorAll('[data-place]').forEach(button=>button.addEventListener('click',()=>{
 const data=studies[button.dataset.place]
 document.querySelector('#dialog-title').textContent=data.title
 document.querySelector('#dialog-number').textContent=data.number
 document.querySelector('#dialog-description').textContent=data.description
 const image=document.querySelector('#dialog-image');setImageSources(image, data.image);image.alt=data.alt
 const specs=document.querySelector('#dialog-specs');specs.replaceChildren()
 data.specs.forEach(([label,value])=>{const row=document.createElement('div'),small=document.createElement('small'),span=document.createElement('span');small.textContent=label;span.textContent=value;row.append(small,span);specs.append(row)})
 projectDialog.showModal();projectDialog.scrollTop=0
}))
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close())
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}})
})
document.querySelector('.dialog-contact').addEventListener('click',()=>projectDialog.close())
const inquiry=document.querySelector('#inquiry-dialog')
document.querySelector('#open-inquiry').addEventListener('click',()=>inquiry.showModal())
document.querySelector('#inquiry-form').addEventListener('submit',event=>{
 event.preventDefault()
 const form=event.currentTarget
 if(!form.reportValidity())return
 form.querySelector('.form-result').hidden=false
 form.querySelector('.form-result').scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'nearest'})
 form.reset()
})
window.addEventListener('pagehide',event=>{if(!event.persisted)forest?.dispose()})
