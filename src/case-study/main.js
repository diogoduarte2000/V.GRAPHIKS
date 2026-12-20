import { setImageSources } from '../shared/media.js'
import './style.css'
import { fetchProjects } from '../projects.js'
import { getLang, setLang } from '../shared/i18n.js'
import { initAnalytics, bindMarketingEvents, trackEvent, trackPageView } from '../shared/analytics.js'

initAnalytics()
bindMarketingEvents()

function syncCaseStructuredData(project) {
  if (typeof document === 'undefined' || !project) return
  const baseSiteUrl = (import.meta.env.VITE_SITE_URL || 'https://vgraphiks.pt').replace(/\/+$/, '')
  const slug = project.theme || project.slug || 'project'
  const pageUrl = `${baseSiteUrl}/projects/${slug}/case-study/`
  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.append(canonical)
  }
  canonical.href = pageUrl

  let metaDesc = document.querySelector('meta[name="description"]')
  if (metaDesc && (project.intro || project.lead)) {
    metaDesc.setAttribute('content', `${project.title} — ${project.intro || project.lead}`)
  }

  let ldScript = document.getElementById('case-jsonld')
  if (!ldScript) {
    ldScript = document.createElement('script')
    ldScript.id = 'case-jsonld'
    ldScript.type = 'application/ld+json'
    document.head.append(ldScript)
  }
  ldScript.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'V.GRAPHIKS', item: `${baseSiteUrl}/` },
          { '@type': 'ListItem', position: 2, name: project.title, item: pageUrl },
        ],
      },
      {
        '@type': 'CreativeWork',
        name: project.title,
        headline: project.lead || project.title,
        description: project.intro || project.lead || '',
        url: pageUrl,
        inLanguage: currentLang === 'pt' ? 'pt-PT' : 'en',
        creator: { '@type': 'Organization', name: 'V.GRAPHIKS', url: `${baseSiteUrl}/` },
      },
    ],
  })
}

const UI_TEXT = {
  en: {
    caseWord: 'Case study',
    backProjects: '← Back to projects',
    allProjects: '← All projects',
    visitSite: 'View site ↗',
    requestContact: 'Request contact ↗',
    caseLabel: 'CASE STUDY',
    projectLabel: 'THE PROJECT',
    processEyebrow: '01 / PROCESS',
    processTitle: 'From idea to page.',
    challenge: 'THE CHALLENGE',
    approach: 'THE APPROACH',
    design: 'VISUAL DIRECTION',
    reviewed: 'WHAT WE REVIEWED',
    defaultValidation: 'We reviewed information clarity and the path to the final site.',
    buildEyebrow: '02 / BUILD',
    buildTitle: 'Three decisions that shaped the project.',
    resultEyebrow: '03 / OUTCOME',
    resultTitle: 'See the project in context.',
    previewTop: 'FINAL PROJECT',
    previewBottom: 'EXPLORE THE RESULT',
    openSite: 'Open site ↗',
    prevProject: 'Previous project',
    nextProject: 'Next project',
    mussulandaMeta: ['PROJECT / 04', 'LOGO · REAL CLIENT', 'LUANDA'],
    mussulandaTitleSuffix: 'Logo',
    mussulandaLead: 'A logo created for a tour brand in Luanda.',
    mussulandaStoryEyebrow: 'THE WORK',
    mussulandaStoryTitle: 'One deliverable, clear scope.',
    client: 'CLIENT',
    contribution: 'CONTRIBUTION',
    delivery: 'DELIVERABLE',
    mussulandaClient: 'Mussulanda, a tour brand in Luanda.',
    mussulandaContribution: 'Creation of the logo presented on this page.',
    mussulandaOutcome: 'Logo design. This project does not include a website built by V.GRAPHIKS.',
    viewInstagram: 'View Instagram ↗',
    beforeBtn: 'Before',
    splitBtn: '50 / 50',
    afterBtn: 'After',
    testPhotoCta: 'Test on my property photo ↗',
    workflowFooter: 'SOLUTIONS FOR BUSINESSES · WORKFLOWS & TRAINING',
    workflowCta: 'Book a team diagnostic ↗',
    impactPrefix: 'INTENDED BENEFIT:',
  },
  pt: {
    caseWord: 'Caso de estudo',
    backProjects: '← Voltar aos projetos',
    allProjects: '← Todos os projetos',
    visitSite: 'Ver site ↗',
    requestContact: 'Pedir contacto ↗',
    caseLabel: 'CASO DE ESTUDO',
    projectLabel: 'O PROJETO',
    processEyebrow: '01 / PROCESSO',
    processTitle: 'Da ideia à página.',
    challenge: 'O DESAFIO',
    approach: 'A ABORDAGEM',
    design: 'DIREÇÃO VISUAL',
    reviewed: 'O QUE REVIMOS',
    defaultValidation: 'Revimos a clareza da informação e o percurso até ao site final.',
    buildEyebrow: '02 / CONSTRUÇÃO',
    buildTitle: 'Três decisões que deram forma ao projeto.',
    resultEyebrow: '03 / RESULTADO',
    resultTitle: 'Vê o projeto em contexto.',
    previewTop: 'O PROJETO FINAL',
    previewBottom: 'EXPLORA O RESULTADO',
    openSite: 'Abrir site ↗',
    prevProject: 'Projeto anterior',
    nextProject: 'Projeto seguinte',
    mussulandaMeta: ['PROJETO / 04', 'LOGÓTIPO · CLIENTE REAL', 'LUANDA'],
    mussulandaTitleSuffix: 'Logótipo',
    mussulandaLead: 'Um logótipo criado para uma marca de tours em Luanda.',
    mussulandaStoryEyebrow: 'O TRABALHO',
    mussulandaStoryTitle: 'Uma peça, um âmbito claro.',
    client: 'CLIENTE',
    contribution: 'CONTRIBUTO',
    delivery: 'ENTREGA',
    mussulandaClient: 'Mussulanda, marca de tours em Luanda.',
    mussulandaContribution: 'Criação do logótipo apresentado nesta página.',
    mussulandaOutcome: 'Logótipo. Este projeto não inclui um website criado pela V.GRAPHIKS.',
    viewInstagram: 'Ver Instagram ↗',
    beforeBtn: 'Ver Antes',
    splitBtn: '50 / 50',
    afterBtn: 'Ver Depois',
    testPhotoCta: 'Testar numa fotografia ↗',
    workflowFooter: 'SOLUÇÕES PARA EMPRESAS · WORKFLOWS & FORMAÇÃO',
    workflowCta: 'Agendar diagnóstico para a equipa ↗',
    impactPrefix: 'BENEFÍCIO PRETENDIDO:',
  },
}

const casesPt = {
  overseas: {
    "title": "OVERSEAS",
    "category": "Website conceptual · Transporte internacional",
    "year": "2026",
    "lead": "Carga sem fronteiras. Uma nova perspetiva sobre a logística global.",
    "intro": "OVERSEAS é um website conceptual para uma marca de transporte internacional de mercadorias. A experiência apresenta soluções marítimas, rodoviárias e aéreas, com uma frota 3D interativa e uma rede de rotas internacionais.",
    "challenge": "Comunicar um serviço de logística complexo com clareza, sem sacrificar o impacto visual nem confundir exemplos de envios com dados reais.",
    "approach": "Construímos modelos 3D originais de navio, camião e avião, com controlos de rotação e zoom. Um mapa mundial interativo permite explorar corredores de transporte e um formulário prepara os dados de um pedido de cotação.",
    "design": "Vermelho e laranja de sinalização industrial, preto e branco, tipografia de grande escala e fotografia conceptual de terminais. A geometria e as transições dão unidade à experiência em diferentes ecrãs.",
    "validation": "Revimos as interações 3D, a navegação por teclado, a legibilidade do mapa, a adaptação a dispositivos móveis e a distinção entre demonstração e serviço real.",
    "outcome": "Um website responsivo completo, com identidade visual, frota 3D, mapa interativo, exemplos de tracking e preparação de pedidos de cotação no navegador. Não efetua reservas nem consulta envios reais.",
    "siteUrl": "/projects/overseas/index.html",
    "theme": "overseas",
    "steps": [
      "Identidade e direção visual",
      "Frota 3D e cartografia interativa",
      "Experiência responsiva e planeamento de envios"
    ]
  },
  lexora: {
    title: 'LEXORA', category: 'Identidade digital · Advocacia', year: '2026',
    lead: 'Uma presença institucional para a advocacia empresarial.',
    intro: 'LEXORA é um conceito de website para uma sociedade de advogados portuguesa, com apresentação institucional, quatro áreas de prática e um percurso direto para o contacto.',
    challenge: 'Aproximar o protótipo da estrutura e da credibilidade visual dos sites de advocacia, sem inventar equipa, prémios ou resultados.',
    approach: 'A pesquisa de cinco sociedades portuguesas orientou a navegação, a apresentação da sociedade e a organização dos serviços. Cada área abre uma ficha e permite iniciar o contacto com o assunto selecionado.',
    design: 'Azul ardósia, branco quente e bronze discreto. Fotografia de arquitetura original, títulos serifados e ícones lineares dão estrutura e sobriedade à experiência.',
    validation: 'Verificámos os percursos das áreas para o contacto, as fichas acessíveis por teclado, o menu móvel e o formulário demonstrativo. A revisão visual incluiu desktop e telemóvel.',
    outcome: 'Um website conceptual com apresentação da sociedade, fichas de áreas, método de trabalho e contacto. A fotografia é gerada e a sociedade é fictícia.',
    siteUrl: '/projects/lexora/', theme: 'lexora', steps: ['Pesquisa de referências', 'Arquitetura de informação', 'Design e interação'],
  },
  forma: {
    title: 'FORMA', category: 'Conceito digital · Arquitetura', year: '2026',
    lead: 'Arquitetura, matéria e precisão.',
    intro: 'FORMA é um conceito de atelier de arquitetura, interiores e construção. A experiência centra-se nos edifícios, na matéria e na relação entre intenção e execução.',
    challenge: 'Criar uma presença de arquitetura e construção de luxo, com uma linguagem industrial e material, sem inventar obras concluídas ou credenciais profissionais.',
    approach: 'A estrutura apresenta o atelier, os estudos de edifício e interior, as áreas de atuação e o processo de projeto. O contacto abre um formulário demonstrativo integrado.',
    design: 'Creme, branco e cinzento mineral, com apontamentos laranja. Fotografia de arquitetura original, reveals suaves de nuvens e um O hexagonal na marca FORMA.',
    validation: 'Verificámos a navegação, os reveals com alternativa para movimento reduzido, os dois logótipos, as secções expansíveis e o formulário demonstrativo em desktop e telemóvel.',
    outcome: 'Um website conceptual de arquitetura e construção de luxo, com linguagem industrial, fotografia original e contacto integrado. O desenho axonométrico mantém o reveal pintado na secção do processo.',
    siteUrl: '/projects/forma/', theme: 'forma', steps: ['Direção de arquitetura e materiais', 'Imagens conceptuais originais', 'Website e contacto'],
  },
  volta: {
    title: 'VOLTA', category: 'Marca · Turismo em Lisboa', year: '2026',
    lead: 'Lisboa, vista sem pressa.',
    intro: 'VOLTA é uma marca conceptual para passeios privados de tuk tuk em Lisboa. A experiência junta uma landing page com um percurso visual de reserva.',
    challenge: 'Criar uma marca de turismo com referências locais reconhecíveis, que não parecesse uma promoção genérica de city tours.',
    approach: 'A página organiza a escolha por duração, lugares e percurso. A reserva foi desenhada como uma continuação natural da visita, com regresso claro à página dos passeios.',
    design: 'Azul de azulejo e do Tejo, branco, preto e amarelo dos elétricos. Fotografia de Lisboa, tipografia limpa e detalhes de padrão fazem a identidade sem a sobrecarregar.',
    validation: 'Revimos o percurso entre os passeios e a reserva: a informação prática passou a ser mais direta e o formulário ganhou uma ligação visível para voltar atrás.',
    outcome: 'Uma experiência visual de descoberta e reserva. O formulário é um protótipo de design e não processa reservas reais.',
    siteUrl: '/projects/volta/', theme: 'volta', steps: ['Identidade local', 'Landing page', 'Fluxo de reserva'],
  },
  forest: {
    title: 'FOREST', category: 'Experiência 3D · Arquitetura sustentável', year: '2026',
    lead: 'Uma presença digital que começa por habitar a paisagem.',
    intro: 'FOREST é um estúdio fictício de arquitetura e construção consciente. O projeto junta uma identidade editorial, uma floresta interativa em 3D e uma narrativa sobre matéria, lugar e formas de habitar.',
    challenge: 'Criar uma experiência imersiva com detalhe e personalidade, mantendo a navegação clara e os controlos utilizáveis em diferentes ecrãs.',
    approach: 'A visita começa numa maquete original: terreno, árvores, casa, deck e interior são gerados em código. O visitante pode rodar a vista, mudar a luz e separar a cobertura e as paredes. A narrativa continua pela paisagem, os materiais e o processo.',
    design: 'Grafite, sálvia pastel, papel e castanho claro. Tipografia de traço limpo com um contraste serifado, fotografia de floresta e uma visualização arquitetónica criada para o conceito.',
    validation: 'O protótipo inclui controlos com etiquetas, navegação por teclado nos materiais, diálogos com fecho e regresso ao contexto, um formulário sem envio de dados e uma imagem alternativa quando o dispositivo não suporta WebGL.',
    outcome: 'Um website conceptual completo, com maquete 3D, exploração de materiais, estudos de habitação e contacto demonstrativo. A arquitetura, o estúdio e os estudos são fictícios.',
    siteUrl: '/projects/forest/', theme: 'forest', steps: ['Paisagem modelada em 3D', 'Narrativa de matéria e lugar', 'Interação e adaptação ao ecrã'],
  },
  mussulanda: { title: 'MUSSULANDA', theme: 'mussulanda', socialLinks: { instagram: 'https://www.instagram.com/mussuluanda_tours/' } },
  'lisboa-living': {
    title: 'LISBOA LIVING',
    category: 'Edição de Imagem IA · Imobiliário',
    year: '2026',
    lead: 'Espaços vazios transformados em imóveis desejados.',
    intro: 'LISBOA LIVING é um projeto demonstrativo de edição de imagem com Inteligência Artificial para imobiliárias e promotores. A partir de fotos reais de imóveis vazios ou com luz cinzenta, o fluxo gera virtual staging, limpeza de obras e correção de luz natural.',
    challenge: 'Imóveis vazios ou fotografados em dias cinzentos recebem menos cliques nos portais imobiliários, enquanto o staging físico custa caro e demora semanas a montar.',
    approach: 'Desenhámos um fluxo controlado em duas fases: primeiro bloqueamos a geometria exata da divisão (janelas, caixilharia, paredes e soalho) e só depois aplicamos decoração contemporânea e iluminação solar coerente.',
    design: 'Estética editorial portuguesa em tons quentes, linho, nogueira e arte geométrica discreta. O comparador Antes/Depois permite validar ao pixel que nenhum metro quadrado foi inventado.',
    validation: 'Testámos o alinhamento em 3 cenários distintos (sala vazia, limpeza de quarto e fachada exterior) em desktop e telemóvel, incluindo atalhos rápidos de Antes, 50/50 e Depois.',
    outcome: 'Entrega em 24h por fração com custo até 85% inferior ao staging tradicional, pronta para Idealista, Imovirtual, Instagram e dossiers comerciais.',
    siteUrl: '/#contact',
    theme: 'lisboa-living',
    steps: ['Preservação da arquitetura original', 'Virtual staging e correção de luz IA', 'Exportação pronta para portais e social'],
  },
  'kairos-ops': {
    title: 'KAIROS OPS',
    category: 'Consultoria IA & Automação · Empresas',
    year: '2026',
    lead: 'Inteligência em ação. Menos trabalho repetitivo, mais tempo para decisões importantes.',
    intro: 'KAIROS OPS é um programa prático de consultoria e implementação para empresas: formamos equipas por departamento e desenhamos workflows ligados a email, CRM, propostas e documentação interna.',
    challenge: 'Muitas empresas experimentam ferramentas soltas sem método: cada pessoa usa prompts diferentes, há dúvidas sobre privacidade de dados e os processos manuais continuam iguais.',
    approach: 'Começamos por mapear tarefas repetitivas, damos formação prática aplicada aos casos reais da empresa e construímos workflows com aprovação humana e métricas claras.',
    design: 'Azul-noite, cobalto e luz fria. Uma ilustração 3D de módulos interligados traduz a orquestração de IA. Os diagramas mostram entradas, agentes, revisão humana e resultados.',
    validation: 'Os três cenários interativos mostram o funcionamento previsto da triagem de leads, criação de propostas e formação de equipas. A implementação real é validada com os dados e regras da empresa, incluindo revisão humana antes de envios externos.',
    outcome: 'Um serviço adaptado a cada negócio: diagnóstico, formação aplicada, biblioteca de prompts e implementação de fluxos com supervisão humana. Os exemplos desta página são ilustrativos; os resultados dependem do processo e são medidos depois da implementação.',
    siteUrl: '/#contact',
    theme: 'kairos-ops',
    steps: ['Formação prática por departamento', 'Playbook de prompts e governança', 'Workflows ligados a CRM, email e docs'],
  },
}

const casesEn = {
  overseas: {
    "title": "OVERSEAS",
    "category": "Website concept · International freight",
    "year": "2026",
    "lead": "Cargo without borders. A new perspective on global logistics.",
    "intro": "OVERSEAS is a conceptual international freight website. It presents ocean, road and air transport services through an interactive 3D fleet and a network of shipping corridors.",
    "challenge": "Make complex logistics easy to understand without losing visual impact or mistaking illustrative shipment examples for live data.",
    "approach": "We built original 3D models of a vessel, truck and aircraft with rotation and zoom controls. An interactive world map explores shipping corridors, while a form prepares a freight quote request.",
    "design": "Industrial orange and red, black and white, bold typography and conceptual terminal photography. The geometry and transitions unify the experience across screens.",
    "validation": "We reviewed 3D interactions, keyboard navigation, map readability, mobile layouts and the distinction between demonstration features and live services.",
    "outcome": "A complete responsive concept website with visual identity, 3D fleet, interactive map, sample tracking and local quote-request preparation. It does not book or track real shipments.",
    "siteUrl": "/projects/overseas/index.html",
    "theme": "overseas",
    "steps": [
      "Identity and visual direction",
      "3D fleet and interactive cartography",
      "Responsive design and shipment planning"
    ]
  },
  lexora: {
    title: 'LEXORA', category: 'Digital Identity · Corporate Law', year: '2026',
    lead: 'An institutional digital presence for corporate law.',
    intro: 'LEXORA is a website concept for a Portuguese corporate law firm, featuring institutional positioning, four practice areas, and a direct path to consultation.',
    challenge: 'Match the structure and visual credibility of leading legal websites without inventing team profiles, awards, or client metrics.',
    approach: 'Research across five firms shaped navigation, firm presentation, and service hierarchy. Each practice area opens a detail drawer and routes straight to a pre-filled inquiry.',
    design: 'Slate blue, warm off-white, and subtle bronze. Original architectural photography, serif display headings, and crisp line icons bring structure and restraint.',
    validation: 'Verified keyboard-accessible practice drawers, mobile navigation, contact routing, and responsive layout across desktop and mobile.',
    outcome: 'A complete conceptual website with institutional positioning, practice cards, methodology, and inquiry flow.',
    siteUrl: '/projects/lexora/', theme: 'lexora', steps: ['Reference research', 'Information architecture', 'Visual design & interaction'],
  },
  forma: {
    title: 'FORMA', category: 'Digital Concept · Architecture', year: '2026',
    lead: 'Architecture, material, and precision.',
    intro: 'FORMA is a concept studio for architecture, interiors, and luxury construction focused on buildings, materials, and the craft between intent and execution.',
    challenge: 'Create an industrial yet refined luxury construction identity without fabricating completed buildings or fake credentials.',
    approach: 'Structured around studio philosophy, building and interior studies, capabilities, and project workflow with an integrated contact experience.',
    design: 'Warm cream, mineral gray, and terracotta accents. Conceptual architectural imagery, smooth reveal choreography, and a hexagonal geometric brand mark.',
    validation: 'Verified reduced-motion fallbacks, expandable sections, interactive typography, and responsive contact layout.',
    outcome: 'A conceptual luxury architecture and construction website combining industrial direction with bespoke imagery.',
    siteUrl: '/projects/forma/', theme: 'forma', steps: ['Architectural & material direction', 'Original concept visuals', 'Website & contact flow'],
  },
  volta: {
    title: 'VOLTA', category: 'Brand · Lisbon Tours', year: '2026',
    lead: 'Lisbon, seen without rushing.',
    intro: 'VOLTA is a concept brand for private tuk tuk tours in Lisbon, pairing an editorial landing page with a visual booking journey.',
    challenge: 'Craft a tourism brand rooted in authentic local references rather than generic city-tour clichés.',
    approach: 'Organizes tour selection by duration, capacity, and route, turning booking into a seamless visual continuation with an easy way back.',
    design: 'Tagus and tile blue, warm cream, black, and tram yellow. Lisbon photography, clean typography, and geometric tile motifs.',
    validation: 'Refined the path between route discovery and booking, simplifying practical details and return navigation.',
    outcome: 'A cohesive discovery and booking concept showcasing brand identity and interface design.',
    siteUrl: '/projects/volta/', theme: 'volta', steps: ['Local brand identity', 'Editorial landing page', 'Booking journey'],
  },
  forest: {
    title: 'FOREST', category: '3D Experience · Sustainable Architecture', year: '2026',
    lead: 'A digital presence that begins by inhabiting the landscape.',
    intro: 'FOREST is a fictional conscious architecture studio combining editorial storytelling, an interactive 3D woodland model, and material exploration.',
    challenge: 'Build an immersive 3D experience with strong personality while keeping controls accessible and performance smooth across devices.',
    approach: 'Visitors start in a procedural 3D clearing where terrain, trees, cabin, and interior can be rotated, lit, and deconstructed layer by layer.',
    design: 'Graphite, sage, warm paper, and natural wood tones paired with clean sans-serif and editorial serif contrast.',
    validation: 'Tested keyboard navigation, accessible material dialogs, WebGL fallback photography, and reduced-motion support.',
    outcome: 'A complete conceptual 3D web experience showcasing architecture, materials, and interactive storytelling.',
    siteUrl: '/projects/forest/', theme: 'forest', steps: ['Procedural 3D landscape', 'Material & spatial narrative', 'Cross-device performance'],
  },
  mussulanda: { title: 'MUSSULANDA', theme: 'mussulanda', socialLinks: { instagram: 'https://www.instagram.com/mussuluanda_tours/' } },
  'lisboa-living': {
    title: 'LISBOA LIVING',
    category: 'AI Image Editing · Real Estate',
    year: '2026',
    lead: 'Empty spaces transformed into listings buyers desire.',
    intro: 'LISBOA LIVING is an interactive AI image editing showcase for real estate agencies and developers. Starting from real photos of empty rooms or overcast exteriors, the pipeline delivers virtual staging, clutter removal, and natural lighting enhancement.',
    challenge: 'Empty properties or photos shot on gray overcast days get far fewer clicks on listing portals, while physical staging is expensive and takes weeks.',
    approach: 'We use a two-step controlled pipeline: first locking exact room geometry (windows, frames, walls, and flooring), then applying tailored interior staging and physically consistent sunlight.',
    design: 'Warm Portuguese editorial styling in linen, oak, walnut, and understated geometric art. The Before/After slider lets clients verify pixel by pixel that room proportions stay 100% honest.',
    validation: 'Verified pixel alignment across 3 real estate scenarios (living room staging, bedroom decluttering, and facade sky/relighting) on desktop and mobile.',
    outcome: '24-hour turnaround per listing at up to 85% lower cost than physical staging — ready for Idealista, social campaigns, and investor decks.',
    siteUrl: '/#contact',
    theme: 'lisboa-living',
    steps: ['Exact architectural preservation', 'AI virtual staging & relighting', 'Portal & social-ready delivery'],
  },
  'kairos-ops': {
    title: 'KAIROS OPS',
    category: 'AI Consulting & Automation · Business',
    year: '2026',
    lead: 'Intelligence at work. Less repetitive work, more time for important decisions.',
    intro: 'KAIROS OPS is a practical consulting and implementation program for companies: hands-on department training paired with custom AI workflows connected to email, CRM, proposals, and internal docs.',
    challenge: 'Most companies experiment with scattered AI tools without structure — everyone writes ad-hoc prompts, privacy rules are unclear, and manual bottlenecks remain.',
    approach: 'We map repetitive bottlenecks first, train teams on their real daily tasks, and deploy automated workflows with human-in-the-loop approval and clear metrics.',
    design: 'Midnight navy, cobalt and cool light. A 3D illustration of connected modules expresses AI orchestration. Interactive diagrams make inputs, agents, human review and outputs clear.',
    validation: 'Three interactive scenarios illustrate lead triage, proposal drafting and team training. Real implementations are validated against company data and rules, with human approval before external sends.',
    outcome: 'A service tailored to each business: process audit, practical training, a shared prompt playbook and workflow implementation with human oversight. The examples on this page are illustrative; real outcomes are measured after implementation.',
    siteUrl: '/#contact',
    theme: 'kairos-ops',
    steps: ['Department-level hands-on training', 'Prompt playbook & governance', 'Live workflows for CRM, email & docs'],
  },
}

const LISBOA_EXAMPLES_BY_LANG = {
  en: [
    {
      id: 'sala',
      tab: '01 · Living Room',
      address: 'ai-pipeline://lisboa-living/01-living-room-staging',
      before: '/images/ai-staging-before.jpg',
      after: '/images/ai-staging-after.jpg',
      beforeAlt: 'Empty Lisbon apartment living room before AI editing',
      afterAlt: 'Same living room virtually staged and sunlit with AI',
      beforeBadge: 'BEFORE · EMPTY',
      afterBadge: 'AFTER · STAGING + LIGHT',
      note: 'Empty room furnished from scratch while keeping original windows, trim, and herringbone floor.',
    },
    {
      id: 'quarto',
      tab: '02 · Bedroom Cleanup',
      address: 'ai-pipeline://lisboa-living/02-bedroom-declutter-staging',
      before: '/images/ai-bedroom-before.jpg',
      after: '/images/ai-bedroom-after.jpg',
      beforeAlt: 'Unfurnished bedroom with cardboard boxes and ladder before AI editing',
      afterAlt: 'Minimalist sunlit bedroom after AI decluttering and virtual staging',
      beforeBadge: 'BEFORE · BOXES / WORK',
      afterBadge: 'AFTER · MOVE-IN READY',
      note: 'Cardboard boxes, step-ladder, and ceiling wires removed, followed by linen staging and morning light.',
    },
    {
      id: 'fachada',
      tab: '03 · Facade & Sky',
      address: 'ai-pipeline://lisboa-living/03-facade-golden-hour',
      before: '/images/ai-facade-before.jpg',
      after: '/images/ai-facade-after.jpg',
      beforeAlt: 'Lisbon building facade under flat gray overcast sky',
      afterAlt: 'Same building facade under clear blue sky and warm golden-hour sunlight',
      beforeBadge: 'BEFORE · OVERCAST',
      afterBadge: 'AFTER · GOLDEN HOUR AI',
      note: 'Overcast sky replacement, warm solar relighting across limestone, and subtle balcony greenery.',
    },
  ],
  pt: [
    {
      id: 'sala',
      tab: '01 · Sala & Luz',
      address: 'ai-pipeline://lisboa-living/01-sala-virtual-staging',
      before: '/images/ai-staging-before.jpg',
      after: '/images/ai-staging-after.jpg',
      beforeAlt: 'Sala de apartamento vazia antes da edição com IA',
      afterAlt: 'Sala de apartamento mobilada e iluminada com Virtual Staging por IA',
      beforeBadge: 'ANTES · VAZIO',
      afterBadge: 'DEPOIS · STAGING + LUZ',
      note: 'Sala vazia mobilada de raiz mantendo janelas, rodapés e soalho em espinha originais.',
    },
    {
      id: 'quarto',
      tab: '02 · Quarto & Limpeza',
      address: 'ai-pipeline://lisboa-living/02-quarto-limpeza-staging',
      before: '/images/ai-bedroom-before.jpg',
      after: '/images/ai-bedroom-after.jpg',
      beforeAlt: 'Quarto vazio com caixotes e escadote antes da edição com IA',
      afterAlt: 'Suite minimalista mobilada com luz natural após limpeza e staging por IA',
      beforeBadge: 'ANTES · OBRAS / CAIXAS',
      afterBadge: 'DEPOIS · SUITE PRONTA',
      note: 'Remoção de caixotes, escadote e fios, seguida de staging em linho e luz da manhã.',
    },
    {
      id: 'fachada',
      tab: '03 · Fachada & Céu',
      address: 'ai-pipeline://lisboa-living/03-fachada-golden-hour',
      before: '/images/ai-facade-before.jpg',
      after: '/images/ai-facade-after.jpg',
      beforeAlt: 'Fachada de prédio em Lisboa sob céu cinzento e luz plana',
      afterAlt: 'Mesma fachada sob céu azul limpo e luz dourada de final de tarde por IA',
      beforeBadge: 'ANTES · CÉU NUBLADO',
      afterBadge: 'DEPOIS · GOLDEN HOUR IA',
      note: 'Substituição de céu cinzento, relighting solar na pedra e toque verde nas varandas.',
    },
  ],
}

const KAIROS_WORKFLOWS_BY_LANG = {
  en: [
    {
      tab: '01 · Lead Triage & CRM',
      address: 'ai-workflow://kairos-ops/01-lead-triage-crm',
      summary: 'Inbound emails and form inquiries are classified automatically and synced to the CRM with a ready-to-review draft.',
      impact: 'Faster response preparation with human approval',
      nodes: [
        { step: 'TRIGGER', title: 'Email / WhatsApp / Form', detail: 'Captures incoming client inquiry or sales lead.' },
        { step: 'AI AGENT', title: 'Classify + Context', detail: 'Extracts intent, urgency, and checks past records.' },
        { step: 'ACTION', title: 'CRM + Draft Reply', detail: 'Logs CRM card and prepares reply for human sign-off.' },
      ],
    },
    {
      tab: '02 · Proposals & Docs',
      address: 'ai-workflow://kairos-ops/02-proposals-rag',
      summary: 'From meeting notes or client RFPs, the workflow builds a structured proposal aligned with company pricing and templates.',
      impact: 'Less manual drafting and more consistent proposals',
      nodes: [
        { step: 'INPUT', title: 'Meeting Notes / PDF', detail: 'Transcript or client brief uploaded to shared folder.' },
        { step: 'RAG BASE', title: 'Pricing & Case History', detail: 'Retrieves approved services and relevant references.' },
        { step: 'OUTPUT', title: 'Structured Draft', detail: 'Editable Word/Docs proposal ready for review.' },
      ],
    },
    {
      tab: '03 · Team Training',
      address: 'ai-workflow://kairos-ops/03-team-training',
      summary: 'Hands-on training per department so sales, marketing, and operations use AI daily with clear data rules.',
      impact: 'A repeatable, responsible AI adoption process',
      nodes: [
        { step: 'WEEK 1', title: 'Audit & Workshops', detail: 'Live sessions using each team’s real daily tasks.' },
        { step: 'WEEK 2', title: 'Prompt Playbook', detail: 'Shared templates for emails, reports, summaries, and copy.' },
        { step: 'WEEK 3', title: 'Governance & QA', detail: 'Privacy guardrails and output verification habits.' },
      ],
    },
  ],
  pt: [
    {
      tab: '01 · Triagem & CRM',
      address: 'ai-workflow://kairos-ops/01-triagem-crm',
      summary: 'Pedidos recebidos por email ou formulário são classificados automaticamente e chegam ao CRM com rascunho pronto.',
      impact: 'Preparação de respostas mais rápida, com aprovação humana',
      nodes: [
        { step: 'GATILHO', title: 'Email / WhatsApp / Form', detail: 'Recebe pedido de cliente ou lead comercial.' },
        { step: 'AGENTE IA', title: 'Classificação + Contexto', detail: 'Extrai dados, identifica urgência e consulta histórico.' },
        { step: 'AÇÃO', title: 'CRM + Rascunho Pronto', detail: 'Cria ficha no CRM e prepara resposta para validação.' },
      ],
    },
    {
      tab: '02 · Propostas & Docs',
      address: 'ai-workflow://kairos-ops/02-propostas-rag',
      summary: 'A partir de notas de reunião ou cadernos de encargos, o fluxo gera uma proposta estruturada segundo os modelos da empresa.',
      impact: 'Menos trabalho manual e propostas mais consistentes',
      nodes: [
        { step: 'ENTRADA', title: 'Notas de Reunião / PDF', detail: 'Transcrição ou documento do cliente carregado na pasta.' },
        { step: 'BASE RAG', title: 'Preçário & Casos Internos', detail: 'Pesquisa serviços aprovados e referências relevantes.' },
        { step: 'SAÍDA', title: 'Minuta Estruturada', detail: 'Documento editável em Word/Docs pronto a rever.' },
      ],
    },
    {
      tab: '03 · Formação de Equipas',
      address: 'ai-workflow://kairos-ops/03-formacao-equipas',
      summary: 'Capacitação prática por departamento para que vendas, marketing e operações saibam usar IA com segurança no dia a dia.',
      impact: 'Adoção de IA consistente e responsável',
      nodes: [
        { step: 'SEMANA 1', title: 'Diagnóstico & Workshops', detail: 'Sessões práticas com casos reais de cada equipa.' },
        { step: 'SEMANA 2', title: 'Biblioteca de Prompts', detail: 'Guias prontos para emails, relatórios, atas e conteúdos.' },
        { step: 'SEMANA 3', title: 'Regras & Acompanhamento', detail: 'Boas práticas de privacidade e revisão de resultados.' },
      ],
    },
  ],
}

const projectOrder = ['mussulanda', 'forest', 'lexora', 'forma', 'volta', 'lisboa-living', 'kairos-ops', 'overseas']
let currentLang = setLang(getLang())
let currentProjectKey = document.body.dataset.project
let cmsOverrides = {}

function getActiveCase(key) {
  const dict = currentLang === 'pt' ? casesPt : casesEn
  const base = dict[key]
  if (!base) return null
  return cmsOverrides[key] ? { ...base, ...cmsOverrides[key] } : base
}

function element(tag, className, content) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (content != null) node.textContent = content
  return node
}

function buildLangToggle(onSwitch) {
  const wrap = element('div', 'case-lang-toggle')
  wrap.setAttribute('role', 'group')
  wrap.setAttribute('aria-label', 'Language')
  ;[['en', 'EN'], ['pt', 'PT']].forEach(([code, label]) => {
    const btn = element('button', `case-lang-btn${currentLang === code ? ' is-active' : ''}`, label)
    btn.type = 'button'
    btn.setAttribute('aria-pressed', String(currentLang === code))
    btn.addEventListener('click', () => {
      if (currentLang === code) return
      currentLang = setLang(code)
      trackEvent('language_switch', { language: code })
      onSwitch()
    })
    wrap.append(btn)
  })
  return wrap
}

function projectSwitcher(key) {
  const ui = UI_TEXT[currentLang]
  const index = projectOrder.indexOf(key)
  if (index < 0) return null
  const previous = projectOrder[(index - 1 + projectOrder.length) % projectOrder.length]
  const next = projectOrder[(index + 1) % projectOrder.length]
  const switcher = element('nav', 'project-switcher')
  switcher.setAttribute('aria-label', 'Project switcher')
  const prevTitle = getActiveCase(previous)?.title || previous
  const nextTitle = getActiveCase(next)?.title || next
  const left = element('a', 'project-switcher-link project-switcher-prev', '←')
  left.href = `/projects/${previous}/case-study/`
  left.setAttribute('aria-label', `${ui.prevProject}: ${prevTitle}`)
  left.title = prevTitle
  const right = element('a', 'project-switcher-link project-switcher-next', '→')
  right.href = `/projects/${next}/case-study/`
  right.setAttribute('aria-label', `${ui.nextProject}: ${nextTitle}`)
  right.title = nextTitle
  switcher.append(left, right)
  return switcher
}

function preview(project, position) {
  if (project.theme === 'lisboa-living') return comparePreview(position)
  if (project.theme === 'kairos-ops') return workflowPreview(position)
  const ui = UI_TEXT[currentLang]
  const link = element('a', `site-preview preview-${position}`)
  link.href = project.siteUrl
  link.setAttribute('aria-label', `${ui.openSite} ${project.title}`)
  const browser = element('div', 'preview-browser')
  const chrome = element('div', 'preview-chrome')
  chrome.append(element('span', 'preview-dots', '● ● ●'), element('span', 'preview-address', project.siteUrl))
  const viewport = element('div', 'preview-viewport')
  if (project.theme === 'cms') {
    const image = element('img', 'cms-preview')
    setImageSources(image, project.cover)
    image.alt = project.title
    image.loading = 'lazy'
    viewport.append(image)
  } else {
    const iframe = element('iframe')
    iframe.src = project.siteUrl
    iframe.title = project.title
    iframe.loading = 'lazy'
    iframe.tabIndex = -1
    iframe.setAttribute('aria-hidden', 'true')
    viewport.append(iframe)
  }
  browser.append(chrome, viewport)
  const footer = element('div', 'preview-footer')
  footer.append(element('span', '', position === 'top' ? ui.previewTop : ui.previewBottom), element('strong', '', ui.openSite))
  link.append(browser, footer)
  return link
}

function comparePreview(position) {
  const ui = UI_TEXT[currentLang]
  const examples = LISBOA_EXAMPLES_BY_LANG[currentLang]
  const startIndex = position === 'bottom' ? 1 : 0
  const box = element('div', `site-preview preview-${position} preview-compare`)
  const browser = element('div', 'preview-browser')
  const chrome = element('div', 'preview-chrome')
  const addressEl = element('span', 'preview-address', examples[startIndex].address)
  chrome.append(element('span', 'preview-dots', '● ● ●'), addressEl)

  const exampleTabs = element('div', 'case-example-tabs')
  exampleTabs.setAttribute('role', 'tablist')

  const viewport = element('div', 'preview-viewport')
  const compare = element('div', 'case-compare')
  compare.style.setProperty('--pos', '58%')

  const beforeImg = element('img', 'case-compare-before')
  const afterWrap = element('div', 'case-compare-after-wrap')
  const afterImg = element('img', 'case-compare-after')
  afterWrap.append(afterImg)

  const beforeBadge = element('span', 'case-compare-badge is-before')
  const afterBadge = element('span', 'case-compare-badge is-after')
  const divider = element('div', 'case-compare-divider')
  divider.setAttribute('aria-hidden', 'true')
  divider.append(element('span', 'case-compare-handle', '↔'))

  const range = element('input', 'case-compare-range')
  range.type = 'range'
  range.min = '0'
  range.max = '100'
  range.value = '58'
  range.setAttribute('aria-label', 'Before and after AI comparison slider')

  const noteEl = element('p', 'case-example-note')

  const updatePos = value => {
    const clamped = Math.max(0, Math.min(100, Number(value)))
    compare.style.setProperty('--pos', `${clamped}%`)
    range.value = String(clamped)
  }
  range.addEventListener('input', () => updatePos(range.value))

  const selectExample = index => {
    const item = examples[index]
    beforeImg.src = item.before
    beforeImg.alt = item.beforeAlt
    afterImg.src = item.after
    afterImg.alt = item.afterAlt
    beforeBadge.textContent = item.beforeBadge
    afterBadge.textContent = item.afterBadge
    addressEl.textContent = item.address
    noteEl.textContent = item.note
    exampleTabs.querySelectorAll('.case-example-tab').forEach((tabBtn, i) => {
      const active = i === index
      tabBtn.classList.toggle('is-active', active)
      tabBtn.setAttribute('aria-selected', String(active))
    })
  }

  examples.forEach((item, index) => {
    const tabBtn = element('button', 'case-example-tab', item.tab)
    tabBtn.type = 'button'
    tabBtn.role = 'tab'
    tabBtn.addEventListener('click', () => selectExample(index))
    exampleTabs.append(tabBtn)
  })
  selectExample(startIndex)

  compare.append(beforeImg, afterWrap, beforeBadge, afterBadge, divider, range)
  viewport.append(compare)
  browser.append(chrome, exampleTabs, viewport)

  const footer = element('div', 'preview-footer preview-compare-footer')
  const presets = element('div', 'case-compare-presets')
  presets.setAttribute('role', 'group')
  ;[[ui.beforeBtn, 0], [ui.splitBtn, 50], [ui.afterBtn, 100]].forEach(([label, pos]) => {
    const btn = element('button', 'case-preset-btn', label)
    btn.type = 'button'
    btn.addEventListener('click', () => {
      presets.querySelectorAll('.case-preset-btn').forEach(other => other.classList.remove('is-active'))
      btn.classList.add('is-active')
      updatePos(pos)
    })
    presets.append(btn)
  })
  range.addEventListener('input', () => presets.querySelectorAll('.case-preset-btn').forEach(btn => btn.classList.remove('is-active')))
  const cta = element('a', 'case-compare-cta', ui.testPhotoCta)
  cta.href = '/#contact'
  footer.append(presets, noteEl, cta)
  box.append(browser, footer)
  return box
}

function workflowPreview(position) {
  const ui = UI_TEXT[currentLang]
  const workflows = KAIROS_WORKFLOWS_BY_LANG[currentLang]
  const startIndex = position === 'bottom' ? 2 : 0
  const box = element('div', `site-preview preview-${position} preview-compare preview-workflow`)
  const browser = element('div', 'preview-browser')
  const chrome = element('div', 'preview-chrome')
  const addressEl = element('span', 'preview-address', workflows[startIndex].address)
  chrome.append(element('span', 'preview-dots', '● ● ●'), addressEl)

  const tabs = element('div', 'case-example-tabs')
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', currentLang === 'pt' ? 'Exemplos de workflows IA' : 'AI workflow examples')

  const viewport = element('div', 'preview-viewport workflow-viewport')
  viewport.id = `kairos-panel-${position}`
  viewport.setAttribute('role', 'tabpanel')
  const demoLabel = element('span', 'workflow-demo-label', currentLang === 'pt' ? 'EXEMPLO DEMONSTRATIVO' : 'ILLUSTRATIVE SCENARIO')
  const stage = element('div', 'workflow-stage')
  const summaryEl = element('p', 'workflow-summary')
  const gridEl = element('div', 'workflow-nodes')
  const impactEl = element('div', 'workflow-impact')
  stage.append(demoLabel, summaryEl, gridEl, impactEl)
  viewport.append(stage)
  browser.append(chrome, tabs, viewport)

  const selectWorkflow = index => {
    const wf = workflows[index]
    viewport.setAttribute('aria-labelledby', `kairos-tab-${position}-${index}`)
    addressEl.textContent = wf.address
    summaryEl.textContent = wf.summary
    impactEl.textContent = `${ui.impactPrefix} ${wf.impact}`
    gridEl.replaceChildren(...wf.nodes.map((node, i) => {
      const card = element('div', `workflow-node${i === 1 ? ' is-accent' : ''}`)
      card.append(element('span', 'workflow-node-step', node.step), element('strong', '', node.title), element('p', '', node.detail))
      return card
    }))
    tabs.querySelectorAll('.case-example-tab').forEach((btn, i) => {
      const active = i === index
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-selected', String(active))
      btn.tabIndex = active ? 0 : -1
    })
  }

  workflows.forEach((wf, index) => {
    const btn = element('button', 'case-example-tab', wf.tab)
    btn.type = 'button'
    btn.setAttribute('role', 'tab')
    btn.id = `kairos-tab-${position}-${index}`
    btn.setAttribute('aria-controls', viewport.id)
    btn.addEventListener('click', () => selectWorkflow(index))
    btn.addEventListener('keydown', event => {
      let next
      if (event.key === 'ArrowRight') next = (index + 1) % workflows.length
      else if (event.key === 'ArrowLeft') next = (index - 1 + workflows.length) % workflows.length
      else if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = workflows.length - 1
      else return
      event.preventDefault()
      selectWorkflow(next)
      tabs.children[next].focus()
    })
    tabs.append(btn)
  })
  selectWorkflow(startIndex)

  const footer = element('div', 'preview-footer preview-compare-footer')
  footer.append(element('span', '', ui.workflowFooter))
  const cta = element('a', 'case-compare-cta', ui.workflowCta)
  cta.href = '/#contact'
  footer.append(cta)
  box.append(browser, footer)
  return box
}

function detail(label, copy) {
  const block = element('article', 'detail-block')
  block.append(element('span', 'eyebrow', label), element('p', '', copy))
  return block
}

function socialLinks(project, className = 'case-social-links') {
  const labels = { instagram: 'Instagram', x: 'X / Twitter', behance: 'Behance' }
  const links = element('nav', className)
  links.setAttribute('aria-label', project.title)
  for (const [key, label] of Object.entries(labels)) {
    const url = project.socialLinks?.[key]
    if (!url) continue
    const link = element('a', '', `${label} ↗`)
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    links.append(link)
  }
  return links.childElementCount ? links : null
}

function render(project) {
  if (!project) return unavailable()
  if (project.theme === 'mussulanda') return renderMussulanda(project)
  if (project.projectType && project.projectType !== 'website') return renderArtwork(project)
  const ui = UI_TEXT[currentLang]
  document.title = `${project.title} — ${ui.caseWord} · V.GRAPHIKS`
  document.body.className = `case-page theme-${project.theme}`
  document.body.dataset.project = project.theme
  const root = document.querySelector('#case-root')
  const header = element('header', 'case-nav')
  const back = element('a', 'back-link', ui.backProjects); back.href = '/#projects'
  const logo = element('a', 'case-logo', 'v.graphiks'); logo.href = '/'
  const rightWrap = element('div', 'case-nav-right')
  const visit = element('a', 'nav-visit', ['lisboa-living', 'kairos-ops'].includes(project.theme) ? ui.requestContact : ui.visitSite); visit.href = project.siteUrl
  rightWrap.append(buildLangToggle(() => render(getActiveCase(project.theme) || project)), visit)
  header.append(back, logo, rightWrap)

  const main = element('main', 'case-main')
  const hero = element('section', 'case-hero')
  const meta = element('div', 'hero-meta')
  meta.append(element('span', '', `${ui.caseLabel} / 0${projectOrder.indexOf(project.theme) + 1}`), element('span', '', project.category), element('span', '', project.year))
  const title = element('h1', '', project.title)
  title.tabIndex = -1
  hero.append(meta, title, element('p', 'hero-lead', project.lead))
  const intro = element('div', 'hero-intro')
  intro.append(element('span', 'eyebrow', ui.projectLabel), element('p', '', project.intro))
  hero.append(intro, preview(project, 'top'))
  const socials = socialLinks(project)
  if (socials) hero.append(socials)

  const story = element('section', 'case-story')
  const storyHead = element('div', 'section-head')
  storyHead.append(element('span', 'eyebrow', ui.processEyebrow), element('h2', '', ui.processTitle))
  story.append(storyHead, detail(ui.challenge, project.challenge), detail(ui.approach, project.approach), detail(ui.design, project.design), detail(ui.reviewed, project.validation || ui.defaultValidation))

  const steps = element('section', 'case-steps')
  const stepsHead = element('div', 'section-head')
  stepsHead.append(element('span', 'eyebrow', ui.buildEyebrow), element('h2', '', ui.buildTitle))
  const list = element('div', 'steps-grid')
  project.steps.forEach((step, index) => { const item = element('div', 'step'); item.append(element('span', 'eyebrow', `0${index + 1}`), element('h3', '', step)); list.append(item) })
  steps.append(stepsHead, list)

  const end = element('section', 'case-end')
  const endHead = element('div', 'section-head')
  endHead.append(element('span', 'eyebrow', ui.resultEyebrow), element('h2', '', ui.resultTitle))
  end.append(endHead, element('p', 'outcome', project.outcome), preview(project, 'bottom'))
  main.append(hero, story, steps, end)
  const footer = element('footer', 'case-footer')
  const footerBack = element('a', '', ui.allProjects); footerBack.href = '/#projects'
  footer.append(element('span', '', 'V.GRAPHIKS / 2026'), footerBack)
  const switcher = projectSwitcher(project.theme)
  root.replaceChildren(header, main, footer, ...(switcher ? [switcher] : []))
  syncCaseStructuredData(project)
}

function renderMussulanda(project) {
  const ui = UI_TEXT[currentLang]
  document.title = `${project.title} — ${ui.mussulandaTitleSuffix} · V.GRAPHIKS`
  document.body.className = 'case-page theme-mussulanda'
  document.body.dataset.project = 'mussulanda'
  const root = document.querySelector('#case-root')
  const header = element('header', 'case-nav')
  const back = element('a', 'back-link', ui.backProjects); back.href = '/#projects'
  const logo = element('a', 'case-logo', 'v.graphiks'); logo.href = '/'
  const rightWrap = element('div', 'case-nav-right')
  rightWrap.append(buildLangToggle(() => render(getActiveCase('mussulanda'))))
  const instagram = project.socialLinks?.instagram
  if (instagram) {
    const visit = element('a', 'nav-visit', ui.viewInstagram)
    visit.href = instagram
    visit.target = '_blank'
    visit.rel = 'noopener noreferrer'
    rightWrap.append(visit)
  }
  header.append(back, logo, rightWrap)

  const main = element('main', 'case-main')
  const hero = element('section', 'case-hero')
  const meta = element('div', 'hero-meta')
  meta.append(element('span', '', ui.mussulandaMeta[0]), element('span', '', ui.mussulandaMeta[1]), element('span', '', ui.mussulandaMeta[2]))
  const title = element('h1', '', project.title); title.tabIndex = -1
  hero.append(meta, title, element('p', 'hero-lead', project.lead || ui.mussulandaLead))
  const artwork = element('figure', 'logo-artwork')
  const image = element('img')
  setImageSources(image, project.cover || '/images/mussulanda-logo.webp')
  image.alt = 'Mussulanda logo'
  artwork.append(image)
  hero.append(artwork)
  const heroSocials = socialLinks(project, 'case-social-links mussulanda-social-links')
  if (heroSocials) hero.append(heroSocials)

  const story = element('section', 'case-story mussulanda-story')
  const storyHead = element('div', 'section-head')
  storyHead.append(element('span', 'eyebrow', ui.mussulandaStoryEyebrow), element('h2', '', ui.mussulandaStoryTitle))
  story.append(storyHead,
    detail(ui.client, project.intro || ui.mussulandaClient),
    detail(ui.contribution, project.approach || ui.mussulandaContribution),
    detail(ui.delivery, project.outcome || ui.mussulandaOutcome))
  main.append(hero, story)

  const footer = element('footer', 'case-footer')
  const footerBack = element('a', '', ui.allProjects); footerBack.href = '/#projects'
  footer.append(element('span', '', `V.GRAPHIKS / ${ui.mussulandaTitleSuffix.toUpperCase()}`), footerBack)
  root.replaceChildren(header, main, footer, projectSwitcher('mussulanda'))
  syncCaseStructuredData(project)
}

function renderArtwork(project) {
  const ui = UI_TEXT[currentLang]
  document.title = `${project.title} · V.GRAPHIKS`
  document.body.className = 'case-page theme-mussulanda'
  const root = document.querySelector('#case-root')
  const header = element('header', 'case-nav')
  const back = element('a', 'back-link', ui.backProjects); back.href = '/#projects'
  const logo = element('a', 'case-logo', 'v.graphiks'); logo.href = '/'
  const rightWrap = element('div', 'case-nav-right')
  rightWrap.append(buildLangToggle(() => render(project)))
  header.append(back, logo, rightWrap)
  const main = element('main', 'case-main')
  const hero = element('section', 'case-hero')
  const meta = element('div', 'hero-meta')
  meta.append(element('span', '', ui.caseLabel), element('span', '', project.category), element('span', '', project.year))
  const title = element('h1', '', project.title); title.tabIndex = -1
  hero.append(meta, title, element('p', 'hero-lead', project.lead || project.intro))
  const artwork = element('figure', 'logo-artwork')
  const image = element('img'); setImageSources(image, project.cover); image.alt = project.title
  artwork.append(image); hero.append(artwork)
  const socials = socialLinks(project)
  if (socials) hero.append(socials)
  const story = element('section', 'case-story mussulanda-story')
  const head = element('div', 'section-head')
  head.append(element('span', 'eyebrow', ui.projectLabel), element('h2', '', project.title))
  story.append(head, detail(ui.client, project.intro), detail(ui.contribution, project.approach || project.design || ''), detail(ui.delivery, project.outcome || project.category))
  main.append(hero, story)
  const footer = element('footer', 'case-footer')
  const footerBack = element('a', '', ui.allProjects); footerBack.href = '/#projects'
  footer.append(element('span', '', 'V.GRAPHIKS'), footerBack)
  root.replaceChildren(header, main, footer)
}

function refreshCurrentCase(project) {
  const root = document.querySelector('#case-root')
  if (!root.querySelector('.preview-viewport iframe')) { render(project); return }
  const ui = UI_TEXT[currentLang]
  document.title = `${project.title} — ${ui.caseWord} · V.GRAPHIKS`
  root.querySelector('.case-hero h1').textContent = project.title
  root.querySelector('.hero-lead').textContent = project.lead
  root.querySelector('.hero-intro p').textContent = project.intro
  const metadata = root.querySelectorAll('.hero-meta span')
  metadata[1].textContent = project.category
  metadata[2].textContent = project.year
  const copy = [project.challenge, project.approach, project.design, project.validation]
  root.querySelectorAll('.detail-block p').forEach((node, index) => { if (copy[index]) node.textContent = copy[index] })
  root.querySelectorAll('.step h3').forEach((node, index) => { if (project.steps[index]) node.textContent = project.steps[index] })
  root.querySelector('.outcome').textContent = project.outcome
  root.querySelectorAll('.site-preview, .nav-visit').forEach(link => { link.href = project.siteUrl })
  root.querySelectorAll('.preview-address').forEach(node => { node.textContent = project.siteUrl })
  root.querySelectorAll('.preview-viewport iframe').forEach(frame => {
    if (frame.getAttribute('src') !== project.siteUrl) frame.src = project.siteUrl
  })
  const socials = socialLinks(project)
  const previous = root.querySelector('.case-social-links')
  if (previous) { if (socials) previous.replaceWith(socials); else previous.remove() }
  else if (socials) root.querySelector('.case-hero').append(socials)
}

async function load() {
  const key = currentProjectKey
  if (key !== 'cms') {
    render(getActiveCase(key))
    const projects = await fetchProjects({ projectId: import.meta.env.VITE_SANITY_PROJECT_ID, dataset: import.meta.env.VITE_SANITY_DATASET || 'production' })
    const item = projects.find(project => project.slug === key)
    for (const item of projects) {
      const caseKey = item.slug
      if (!casesPt[caseKey]) continue
      const fallback = casesPt[caseKey]
      cmsOverrides[caseKey] = {
        title: item.title.split(' — ')[0],
        category: item.category,
        year: item.year,
        lead: item.lead || fallback.lead,
        intro: item.description || fallback.intro,
        challenge: item.challenge || fallback.challenge,
        approach: item.approach || fallback.approach,
        design: item.design || fallback.design,
        validation: item.validation || fallback.validation,
        outcome: item.outcome || fallback.outcome,
        steps: item.steps.length ? item.steps : fallback.steps,
        siteUrl: item.url || fallback.siteUrl,
        socialLinks: item.socialLinks,
        cover: item.hasCover ? item.cover : fallback.cover,
        projectType: item.projectType,
      }
    }
    if (item && document.body.dataset.project === key && currentLang === 'pt') refreshCurrentCase(getActiveCase(key))
    return
  }
  const slug = new URLSearchParams(location.search).get('project')
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) return unavailable()
  const projects = await fetchProjects({ projectId: import.meta.env.VITE_SANITY_PROJECT_ID, dataset: import.meta.env.VITE_SANITY_DATASET || 'production' })
  const item = projects.find(project => project.slug === slug)
  if (!item) return unavailable()
  render({ ...item, title: item.title, siteUrl: item.url, intro: item.description, lead: item.lead || item.description,
    challenge: item.challenge || '', approach: item.approach || '',
    design: item.design || '', validation: item.validation || '', outcome: item.outcome || '',
    theme: 'cms', socialLinks: item.socialLinks, projectType: item.projectType, steps: item.steps?.length ? item.steps : ['Research', 'Visual Design', 'Digital Experience'] })
}

function unavailable() {
  const root = document.querySelector('#case-root')
  const box = element('main', 'unavailable')
  box.append(element('h1', '', currentLang === 'pt' ? 'Projeto indisponível' : 'Project unavailable'), element('p', '', currentLang === 'pt' ? 'Esta página ainda não foi publicada.' : 'This page is not available yet.'))
  const back = element('a', '', UI_TEXT[currentLang].backProjects); back.href = '/#projects'; box.append(back)
  root.replaceChildren(box)
}

load()

const caseRoot = document.querySelector('#case-root')
let switching = false
caseRoot.addEventListener('click', async event => {
  const arrow = event.target.closest('.project-switcher-link')
  if (!arrow) return
  if (switching) { event.preventDefault(); return }
  const nextKey = new URL(arrow.href).pathname.match(/^\/projects\/(lexora|forma|volta|mussulanda|forest|overseas|lisboa-living|kairos-ops)\/case-study\/$/)?.[1]
  if (!nextKey) return
  event.preventDefault()
  switching = true
  currentProjectKey = nextKey
  const direction = arrow.classList.contains('project-switcher-prev') ? 'left' : 'right'
  const update = () => {
    history.pushState({ project: nextKey }, '', arrow.href)
    render(getActiveCase(nextKey))
    trackPageView(arrow.pathname, document.title)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  try {
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.dataset.caseSlide = direction
      const transition = document.startViewTransition(update)
      transition.ready.catch(() => {})
      const finished = transition.finished.catch(() => {})
      await transition.updateCallbackDone
      await finished
    } else update()
    document.querySelector('.case-hero h1')?.focus({ preventScroll: true })
  } finally {
    delete document.documentElement.dataset.caseSlide
    switching = false
  }
})

window.addEventListener('popstate', () => {
  const key = location.pathname.match(/^\/projects\/(lexora|forma|volta|mussulanda|forest|overseas|lisboa-living|kairos-ops)\/case-study\/$/)?.[1]
  if (key) {
    currentProjectKey = key
    render(getActiveCase(key))
  }
})
