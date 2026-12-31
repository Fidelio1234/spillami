// Genera public/feed-merchant.tsv per Google Merchant Center.
// Legge i prodotti attivi da Supabase (stessa logica della sitemap).
import { writeFileSync } from 'node:fs'

const SB_URL = process.env.VITE_SUPABASE_URL
const SB_KEY = process.env.VITE_SUPABASE_ANON_KEY
const SITE = 'https://www.smart-shop.it'
const BRAND = 'Smart-Shop.it'

if (!SB_URL || !SB_KEY) {
  console.log('[feed] Variabili Supabase mancanti: feed non aggiornato.')
  process.exit(0)
}

const clean = (s, max) =>
  String(s ?? '')
    .replace(/[\t\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, max)

try {
  const url = `${SB_URL}/rest/v1/products?select=id,name,description,price,stock,images,category&active=eq.true&limit=5000`
  const res = await fetch(url, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const products = await res.json()

  const header = [
    'id', 'title', 'description', 'link', 'image_link', 'additional_image_link',
    'availability', 'price', 'condition', 'brand', 'identifier_exists', 'product_type',
  ]
  const rows = [header.join('\t')]
  let skipped = 0

  for (const p of products) {
    const images = Array.isArray(p.images) ? p.images.filter(Boolean) : []
    const price = Number(p.price)
    if (!p.name || !images.length || !Number.isFinite(price) || price <= 0) { skipped++; continue }
    const title = clean(p.name, 150)
    const desc = clean(p.description, 5000) || title
    rows.push([
      p.id,
      title,
      desc,
      `${SITE}/product/${p.id}`,
      images[0],
      images.slice(1, 11).join(','),
      Number(p.stock) > 0 ? 'in_stock' : 'out_of_stock',
      `${price.toFixed(2)} EUR`,
      'new',
      BRAND,
      'no',
      clean(p.category, 100),
    ].join('\t'))
  }

  writeFileSync('public/feed-merchant.tsv', rows.join('\n') + '\n')
  console.log(`[feed] ${rows.length - 1} prodotti scritti, ${skipped} saltati (senza foto o prezzo).`)
} catch (err) {
  console.log('[feed] Errore, feed non aggiornato:', err.message)
}