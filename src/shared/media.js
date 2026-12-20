import media from './media-map.json' with { type: 'json' }
const sources = new Map(Object.entries(media).flatMap(([source, item]) => [[source, item], [item.src, item]]))

/** Responsive local derivatives or Sanity image CDN transformations. */
export function imageSources(source, sizes = '(max-width: 700px) 100vw, 65vw') {
  const local = sources.get(source)
  if (local) return { src: local.src, srcset: local.srcset, sizes, width: local.width, height: local.height }
  try {
    const url = new URL(source)
    if (url.hostname !== 'cdn.sanity.io' || !url.pathname.startsWith('/images/')) return { src: source }
    const variant = width => {
      const image = new URL(url)
      image.searchParams.set('auto', 'format')
      image.searchParams.set('fit', 'max')
      image.searchParams.set('w', String(width))
      image.searchParams.set('q', '90')
      return image.href
    }
    return { src: variant(1600), srcset: [480, 960, 1600].map(width => `${variant(width)} ${width}w`).join(', '), sizes }
  } catch { return { src: source } }
}
export function setImageSources(image, source, sizes) {
  const attributes = imageSources(source, sizes)
  for (const name of ['srcset', 'sizes', 'width', 'height']) {
    if (attributes[name]) image.setAttribute(name, String(attributes[name]))
    else image.removeAttribute(name)
  }
  image.decoding = 'async'
  image.src = attributes.src
}
