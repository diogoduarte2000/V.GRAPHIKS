// Google Analytics 4 (GA4) & Google Search Console runtime helper.
// Activates automatically when VITE_GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX) is configured.

const GA_ID_PATTERN = /^G-[A-Z0-9]{4,}$/i

export function isValidGaId(id) {
  return typeof id === 'string' && GA_ID_PATTERN.test(id.trim())
}

export function trackEvent(eventName, params = {}) {
  if (typeof globalThis.window === 'undefined') return false
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params)
    return true
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...params })
    return true
  }
  return false
}

export function trackPageView(path, title) {
  if (typeof globalThis.window === 'undefined') return false
  const pagePath = path || `${window.location.pathname}${window.location.search}`
  const pageTitle = title || document.title
  return trackEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle,
    page_location: window.location.href,
  })
}

export function initAnalytics(config = {}) {
  if (typeof globalThis.window === 'undefined' || typeof globalThis.document === 'undefined') return { enabled: false }
  const measurementId = (config.measurementId ?? import.meta.env?.VITE_GA_MEASUREMENT_ID ?? window.VG_GA_ID ?? '').trim()
  const gscVerification = (config.gscVerification ?? import.meta.env?.VITE_GSC_VERIFICATION ?? '').trim()

  if (gscVerification && !document.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement('meta')
    meta.name = 'google-site-verification'
    meta.content = gscVerification
    document.head.append(meta)
  }

  window.dataLayer = window.dataLayer || []
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments)
    }
  }

  if (!isValidGaId(measurementId)) {
    return { enabled: false, measurementId: null }
  }

  if (!document.querySelector(`script[data-ga-id="${measurementId}"]`)) {
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
    script.dataset.gaId = measurementId
    document.head.append(script)

    window.gtag('js', new Date())
    window.gtag('config', measurementId, {
      anonymize_ip: true,
      send_page_view: true,
    })
  }

  return { enabled: true, measurementId }
}

export function bindMarketingEvents() {
  if (typeof globalThis.document === 'undefined') return

  document.addEventListener('click', event => {
    const target = event.target?.closest?.('a, button, summary')
    if (!target) return

    if (target.id === 'email-btn' || target.classList.contains('case-compare-cta') || target.classList.contains('nav-visit')) {
      trackEvent('generate_lead', { method: 'email_cta', label: target.textContent?.trim()?.slice(0, 80) || 'cta' })
      return
    }
    if (target.matches('a[href*="wa.me"]')) {
      trackEvent('generate_lead', { method: 'whatsapp', label: 'whatsapp_chat' })
      return
    }
    if (target.matches('a[href^="tel:"]')) {
      trackEvent('generate_lead', { method: 'phone', label: target.getAttribute('href') })
      return
    }
    if (target.matches('a.project-card')) {
      trackEvent('select_content', {
        content_type: 'case_study',
        item_id: target.dataset.projectSlug || target.getAttribute('href') || 'project',
      })
      return
    }
    if (target.matches('summary')) {
      trackEvent('faq_expand', { question: target.textContent?.trim()?.slice(0, 100) || 'faq' })
    }
  })
}
