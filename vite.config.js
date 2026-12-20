import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'

function seoEnvPlugin(env) {
  const siteUrl = (env.VITE_SITE_URL || 'https://vgraphiks.pt').replace(/\/+$/, '')
  const gscVerification = (env.VITE_GSC_VERIFICATION || '').trim()
  const gaId = (env.VITE_GA_MEASUREMENT_ID || '').trim()

  return {
    name: 'vgraphiks-seo-env',
    transformIndexHtml(html) {
      let next = html.replaceAll('https://vgraphiks.pt', siteUrl)
      const tags = []
      if (gscVerification && !next.includes('google-site-verification')) {
        tags.push({
          tag: 'meta',
          attrs: { name: 'google-site-verification', content: gscVerification },
          injectTo: 'head',
        })
      }
      if (/^G-[A-Z0-9]{4,}$/i.test(gaId)) {
        tags.push(
          {
            tag: 'script',
            attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${gaId}`, 'data-ga-id': gaId },
            injectTo: 'head',
          },
          {
            tag: 'script',
            children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)},{anonymize_ip:true});`,
            injectTo: 'head',
          },
        )
      }
      return { html: next, tags }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [seoEnvPlugin(env)],
    build: {
      rollupOptions: {
        input: {
          main: fileURLToPath(new URL('./index.html', import.meta.url)),
          forest: fileURLToPath(new URL('./projects/forest/index.html', import.meta.url)),
          overseasCase: fileURLToPath(new URL('./projects/overseas/case-study/index.html', import.meta.url)),
          forestCase: fileURLToPath(new URL('./projects/forest/case-study/index.html', import.meta.url)),
          bosque: fileURLToPath(new URL('./projects/bosque/index.html', import.meta.url)),
          bosqueCase: fileURLToPath(new URL('./projects/bosque/case-study/index.html', import.meta.url)),
          forma: fileURLToPath(new URL('./projects/forma/index.html', import.meta.url)),
          lexora: fileURLToPath(new URL('./projects/lexora/index.html', import.meta.url)),
          volta: fileURLToPath(new URL('./projects/volta/index.html', import.meta.url)),
          voltaBooking: fileURLToPath(new URL('./projects/volta/reserva.html', import.meta.url)),
          lexoraCase: fileURLToPath(new URL('./projects/lexora/case-study/index.html', import.meta.url)),
          formaCase: fileURLToPath(new URL('./projects/forma/case-study/index.html', import.meta.url)),
          voltaCase: fileURLToPath(new URL('./projects/volta/case-study/index.html', import.meta.url)),
          mussulandaCase: fileURLToPath(new URL('./projects/mussulanda/case-study/index.html', import.meta.url)),
          lisboaCase: fileURLToPath(new URL('./projects/lisboa-living/case-study/index.html', import.meta.url)),
          kairosCase: fileURLToPath(new URL('./projects/kairos-ops/case-study/index.html', import.meta.url)),
          cmsCase: fileURLToPath(new URL('./projects/case-study/index.html', import.meta.url)),
        },
      },
    },
  }
})
