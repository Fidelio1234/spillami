import { useEffect } from 'react'

// Imposta (o crea) un tag <meta> e restituisce la funzione che lo ripristina
function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  const created = !el
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  const prev = el.getAttribute('content')
  el.setAttribute('content', content)
  return () => {
    if (created) el.remove()
    else if (prev !== null) el.setAttribute('content', prev)
  }
}

export default function Seo({ title, description, image, url, jsonLd }) {
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const prevTitle = document.title
    const undo = []

    if (title) {
      document.title = title
      undo.push(setMeta('property', 'og:title', title))
    }
    if (description) {
      undo.push(setMeta('name', 'description', description))
      undo.push(setMeta('property', 'og:description', description))
    }
    if (image) undo.push(setMeta('property', 'og:image', image))
    if (url) {
      undo.push(setMeta('property', 'og:url', url))
      let link = document.head.querySelector('link[rel="canonical"]')
      const created = !link
      if (!link) {
        link = document.createElement('link')
        link.setAttribute('rel', 'canonical')
        document.head.appendChild(link)
      }
      const prevHref = link.getAttribute('href')
      link.setAttribute('href', url)
      undo.push(() => {
        if (created) link.remove()
        else if (prevHref !== null) link.setAttribute('href', prevHref)
      })
    }

    let script
    if (jsonLdText) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.text = jsonLdText
      document.head.appendChild(script)
    }

    return () => {
      document.title = prevTitle
      undo.forEach((fn) => fn())
      if (script) script.remove()
    }
  }, [title, description, image, url, jsonLdText])

  return null
}