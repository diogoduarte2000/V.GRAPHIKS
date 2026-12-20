/** Shared accessible disclosure navigation; no animation or polling. */
export function setupMenu({ button, nav, openLabel, closeLabel, onChange }) {
  if (!button || !nav) return () => {}
  const setOpen = open => {
    nav.classList.toggle('open', open)
    button.setAttribute('aria-expanded', String(open))
    button.setAttribute('aria-label', open ? closeLabel : openLabel)
    onChange?.(open)
  }
  button.addEventListener('click', () => setOpen(!nav.classList.contains('open')))
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)))
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false) })
  return () => setOpen(false)
}

/** Native dialog semantics with consistent outside-click and focus restoration. */
export function setupDialog(dialog, closeSelector) {
  let trigger
  dialog.querySelector(closeSelector)?.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => trigger?.focus({ preventScroll: true }))
  return source => { trigger = source; if (!dialog.open) dialog.showModal() }
}
