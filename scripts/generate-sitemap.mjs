// Genera public/sitemap.xml con pagine, categorie e prodotti attivi.
// Gira in automatico prima di "npm run build" (vedi "prebuild" in package.json).
import { writeFileSync } from 'node:fs'

const SITE = 'https://www.smart-shop.it'
const SB_URL = process.env.VITE_SUPABASE_URL
const SB_KEY = process.env.VITE_SUPABASE_ANON_KEY

async function fetchRows(table, select, extra = '') {
  const res = await fetch(`${SB_URL}/rest/v1/${table}?select=${select}${extra}&limit=5000`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  })
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`)
  return res.json()
}

async function main() {
  if (!SB_URL || !SB_KEY) {
    console.log('[sitemap] variabili Supabase mancanti: lascio la sitemap com\'è')
    return
  }

  const [products, categories] = await Promise.all([
    fetchRows('products', 'id', '&active=eq.true'),
    fetchRows('categories', 'slug'),
  ])

  const today = new Date().toISOString().slice(0, 10)
  const urls = [
    { loc: `${SITE}/`, priority: '1.0' },
    { loc: `${SITE}/shop`, priority: '0.9' },
    ...categories.map((c) => ({ loc: `${SITE}/shop?cat=${c.slug}`, priority: '0.7' })),
    ...products.map((p) => ({ loc: `${SITE}/product/${p.id}`, priority: '0.8' })),
  ]

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n') +
    `\n</urlset>\n`

  writeFileSync('public/sitemap.xml', xml)
  writeFileSync('public/sitemap-prodotti.xml', xml)
  console.log(`[sitemap] generata con ${urls.length} URL (${products.length} prodotti)`)
}

main().catch((err) => {
  console.log('[sitemap] errore, lascio la sitemap com\'è:', err.message)
})