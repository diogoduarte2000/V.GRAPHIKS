# V.GRAPHIKS | Design Que Fala

**V.GRAPHIKS** is a premium graphic design studio portfolio built with a focus on high-end aesthetics, smooth interactions, and a "Bauhaus-inspired" design language.

![V.GRAPHIKS Preview](public/images/project1.png)

## 🚀 Overview
This project showcases a modern, responsive design portfolio for a graphic design studio based in Lisboa, Portugal. It features advanced animations, a custom interaction system, and a clean, geometric visual identity.

## 🛠️ Technologies Used
- **Frontend Core**: HTML5, Vanilla JavaScript (ES6+)
- **Styling**: CSS3 (Vanilla CSS with Custom Properties)
- **Animations**: [GSAP (GreenSock Animation Platform)](https://greensock.com/gsap/) for high-performance scroll and entrance animations.
- **Smooth Scrolling**: [Lenis](https://github.com/studio-freight/lenis) for a premium, cinematic scrolling experience.
- **Build Tool**: [Vite](https://vitejs.dev/) for ultra-fast development and optimized production builds.
- **Fonts**: Google Fonts (Syne & Inter).

## ✨ Key Features
- **Custom Cursor System**: A smart cursor that reacts to interactive elements (magnetic effect, scaling, and blending modes).
- **Preloader Animation**: A brand-focused entrance with progress tracking.
- **Dynamic Reveal Animations**: Character-by-character text splitting and scroll-triggered content reveals.
- **Interactive Services Section**: Floating image reveal effect that follows the cursor on service hover.
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop views.
- **Real-time Clock**: A digital clock synchronized with the user's local time.
- **Stat Counters**: Animated counting logic for studio metrics.

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/diogoduarte2000/V.GRAPHIKS.git
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run in development mode**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## CMS — Sanity

“Projetos Selecionados” lê documentos publicados do Sanity. A configuração do Studio e o schema `project` estão em `cms/`. Consulta [cms/README.md](cms/README.md) para associar o Project ID e dataset. Arranca com `npm run cms` depois da configuração.

Sem configuração, com coleção vazia ou em caso de falha de rede, os cartões locais continuam visíveis. A primeira landing page está em `/projects/forma/`; as próximas duas serão criadas segundo as referências escolhidas. `npm test` verifica leitura e fallback; `npm run build` gera o portefólio e as landing pages.

## 🎨 Design Philosophy
Inspired by the **Bauhaus** movement, the site uses a primary color palette (Blue, Red, Yellow) against a cream background (`#fcfaf1`). The layout prioritizes geometric precision and the intersection of "Form and Function".

---
© 2026 v.graphiks — Todos os direitos reservados.


## Image delivery and runtime optimisation

High-resolution masters are retained under `assets/source-images/`, outside the public build. The site serves responsive WebP derivatives from `public/media/`; photos use quality 94 and logos/cutouts use lossless encoding. Source PNGs and full-resolution lossless files remain editable.

Regenerate derivatives and the browser media map with `python scripts/optimize-images.py` (requires Pillow), then run `npm run build` and `npm test`. Static HTML image attributes are explicit so first paint does not depend on JavaScript. Dynamic images share `src/shared/media.js`; Sanity assets use its image CDN resizing.

Published CMS requests are coalesced in flight and successful responses reused in memory for 30 seconds; unavailable/empty responses do not prevent a retry. No CMS write permissions or schemas were changed.

`src/shared/ui.js` centralises native dialog and disclosure-menu behaviour. Homepage scrolling shares the GSAP ticker on desktop and uses native scrolling on touch/reduced-motion devices. The contact clock and VOLTA parallax suspend work outside their visible areas. FOREST loads its unchanged 3D scene near the viewport and preserves geometry, lighting and construction controls.

Case-study text is refreshed in place after CMS reads, keeping embedded sites mounted. All fixed cases are hydrated from one project-list response; the project carousel guards repeated clicks during transitions.

Measured build inventories are in `docs/optimization-before.json` and `docs/optimization-after.json`. These are bundle/file-size measurements, not a claim of a Lighthouse score or a measured real-device frame-rate gain.


## Private VPS preview

The current compiled site is available only on the Tailscale network at `http://100.83.9.113:8088/`. Caddy binds explicitly to that private IP; the existing public domain routes and Node services were not replaced. The deployment serves static files from `/var/www/vgraphiks/current`, pointing at a versioned release.

Release and rollback metadata are in `docs/deployment-private.json`. The server backup includes the previous Caddy configuration and a guarded rollback helper. No local environment files, source-image masters or node_modules were uploaded. Sanity allows anonymous reads from this exact preview origin without credentials.
