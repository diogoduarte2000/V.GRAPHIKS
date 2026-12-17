import { setupMenu, setupDialog } from '../shared/ui.js'
import './style.css'
import '../project-bar.css'

setupMenu({ button: document.querySelector('.menu-toggle'), nav: document.querySelector('.nav nav'), openLabel: 'Abrir menu', closeLabel: 'Fechar menu' })

const areas = {
  societario: { label: '01 / EMPRESAS', title: 'Societário e M&A', description: 'Apoio na criação, organização e transformação de empresas, desde a estrutura de entrada até às operações de investimento e transmissão.', services: ['Constituição de sociedades e definição da estrutura de participação.', 'Acordos entre sócios e governação societária.', 'Análise jurídica de operações de investimento e aquisição.', 'Reorganizações, alterações de capital e transmissão de participações.'] },
  contencioso: { label: '02 / RESOLUÇÃO DE LITÍGIOS', title: 'Contencioso e arbitragem', description: 'Enquadramento de conflitos empresariais e avaliação das vias de resolução, articulando os objetivos jurídicos com o contexto comercial.', services: ['Análise de litígios contratuais e responsabilidade civil.', 'Preparação da estratégia processual e organização da prova.', 'Representação em processos judiciais e arbitrais.', 'Negociação e procura de soluções extrajudiciais.'] },
  imobiliario: { label: '03 / PATRIMÓNIO', title: 'Imobiliário', description: 'Acompanhamento das operações imobiliárias, da análise dos elementos jurídicos à negociação e formalização dos contratos.', services: ['Due diligence jurídica de imóveis e operações.', 'Negociação de contratos de aquisição e alienação.', 'Arrendamento comercial e gestão contratual.', 'Estruturação jurídica de projetos de promoção imobiliária.'] },
  laboral: { label: '04 / PESSOAS', title: 'Laboral', description: 'Apoio à gestão das relações de trabalho, considerando as necessidades da organização e o enquadramento de cada situação.', services: ['Contratos de trabalho e políticas internas.', 'Organização do tempo de trabalho e alterações contratuais.', 'Reorganizações e transmissão de unidades económicas.', 'Procedimentos e resolução de conflitos laborais.'] },
}
const dialog = document.querySelector('.area-dialog')
let activeArea
const showArea = setupDialog(dialog, '.dialog-close')
function openArea(key, source) {
  const area = areas[key]
  if (!area) return
  activeArea = area
  dialog.querySelector('#area-label').textContent = area.label
  dialog.querySelector('#area-title').textContent = area.title
  dialog.querySelector('.dialog-description').textContent = area.description
  dialog.querySelector('.dialog-services').replaceChildren(...area.services.map(text => {
    const li = document.createElement('li')
    li.textContent = text
    return li
  }))
  showArea(source)
}
document.querySelectorAll('[data-area]').forEach(button => button.addEventListener('click', event => {
  event.preventDefault()
  openArea(button.dataset.area, button)
}))
dialog.querySelector('.dialog-contact').addEventListener('click', () => {
  document.querySelector('select[name="assunto"]').value = activeArea.title
  dialog.close()
  requestAnimationFrame(() => document.querySelector('input[name="nome"]').focus({ preventScroll: true }))
})
document.querySelector('#lexora-contact-form').addEventListener('submit', event => {
  event.preventDefault()
  event.currentTarget.querySelector('.form-note').textContent = 'Demonstração concluída. Nenhuma mensagem foi enviada ou guardada.'
})
