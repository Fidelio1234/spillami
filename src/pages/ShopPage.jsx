import { useState, useMemo, useLayoutEffect, useRef } from 'react'
import { Link, useSearchParams, useNavigationType } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useProducts } from '../hooks/useProducts'
import { useCategories } from '../hooks/useCategories'
import styles from './ShopPage.module.css'
import { headlineStyle } from '../lib/headlineStyle'
import Seo from '../components/Seo'

const fmt = (n) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n)

function SkeletonCard() {
  return (
    <div className={styles.skeleton}>
      <div className={styles.skeletonImg} />
      <div className={styles.skeletonBody}>
        <div className={styles.skeletonLine} style={{ width: '40%', height: '10px' }} />
        <div className={styles.skeletonLine} style={{ width: '80%', height: '14px' }} />
        <div className={styles.skeletonLine} style={{ width: '60%', height: '12px' }} />
      </div>
    </div>
  )
}
const DEFAULT_HEADLINE = ''




function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [addedIds, setAddedIds] = useState(new Set())
  const addItem = useCartStore((s) => s.addItem)

  // Ordinamento fisso: dal più recente
  const sortBy = 'default'

  // La categoria arriva dal menu in alto (?cat=...)
  const activeCategory = searchParams.get('cat') || 'tutti'

  const { products: allProducts, loading, error } = useProducts({ sortBy, category: activeCategory })
  const { categories: dbCategories, loading: catsLoading } = useCategories()

  const activeCategoryName =
    dbCategories.find((c) => c.slug === activeCategory)?.name || activeCategory



      // Frase del titolo: quella della categoria, altrimenti quella predefinita
   // Frase del titolo: quella della categoria, altrimenti quella predefinita
   const activeCategoryData = dbCategories.find((c) => c.slug === activeCategory)
   const headline =
     activeCategory !== 'tutti' && catsLoading
       ? '\u00A0' // evita il lampeggio della frase predefinita mentre carica
       : activeCategoryData?.headline?.trim() || DEFAULT_HEADLINE
 
   // Lo stile personalizzato vale solo se la categoria ha una sua frase
   const hasCustomHeadline = !!activeCategoryData?.headline?.trim()
   const headlineCss = hasCustomHeadline
     ? headlineStyle({
         font: activeCategoryData.headline_font,
         size: activeCategoryData.headline_size,
         italic: activeCategoryData.headline_italic,
       })
     : undefined
 
   const products = useMemo(() => {
    let list = allProducts
    if (activeCategory !== 'tutti') {
      const currentCat = dbCategories.find((c) => c.slug === activeCategory)
      if (currentCat) {
        const children = dbCategories.filter((c) => c.parent_id === currentCat.id)
        if (children.length > 0) {
          const childSlugs = children.map((c) => c.slug)
          list = list.filter((p) => childSlugs.includes(p.category))
        } else {
          list = list.filter((p) => p.category === activeCategory)
        }
      } else {
        list = list.filter((p) => p.category === activeCategory)
      }
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((p) => {
        const catLabel = dbCategories.find((c) => c.slug === p.category)?.name?.toLowerCase() || ''
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          catLabel.includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
        )
      })
    }
    return list
  }, [allProducts, activeCategory, search, dbCategories])

  const clearCategory = () => {
    searchParams.delete('cat')
    setSearchParams(searchParams)
  }

  const handleAdd = (product) => {
    addItem(product, 1)
    setAddedIds((prev) => new Set(prev).add(product.id))
    setTimeout(() => {
      setAddedIds((prev) => { const n = new Set(prev); n.delete(product.id); return n })
    }, 1400)
  }

  const rememberProduct = (id) => {
    try { sessionStorage.setItem('lastProduct', id) } catch {}
  }

  const navType = useNavigationType()
  const restored = useRef(false)

  // Al ritorno "indietro" riporta in vista l'ultimo prodotto aperto
  useLayoutEffect(() => {
    if (loading || restored.current) return
    restored.current = true
    if (navType !== 'POP') return

    let pid = null
    try { pid = sessionStorage.getItem('lastProduct') } catch {}
    if (!pid) return

    let tries = 0
    const run = () => {
      const el = document.getElementById(`card-${pid}`)
      if (el) {
        el.scrollIntoView({ block: 'center' })
        tries++
        if (tries < 8) setTimeout(run, 120)
      } else if (tries < 40) {
        tries++
        setTimeout(run, 50)
      }
    }
    run()
  }, [loading, navType])

  return (
    <main className={styles.page}>
      <Seo
  title={
    activeCategory !== 'tutti' && activeCategoryData
      ? `${activeCategoryData.name} — Smart-Shop.it`
      : 'Shop — Smart-Shop.it'
  }
  description={
    activeCategory !== 'tutti' && activeCategoryData
      ? `Scopri la categoria ${activeCategoryData.name} su Smart-Shop.it: creazioni fatte a mano, spedizione sempre gratuita.`
      : 'Tutti i prodotti di Smart-Shop.it: creazioni handmade e selezione di accessori, borse e idee regalo. Spedizione sempre gratuita.'
  }
  url={
    activeCategory !== 'tutti'
      ? `https://www.smart-shop.it/shop?cat=${activeCategory}`
      : 'https://www.smart-shop.it/shop'
  }
/>
     <div className={styles.pageHead}>
  <div
    className={styles.pageHeadInner}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 20,
      flexWrap: 'wrap',
    }}
  >
    <div>
    <h1 className={styles.pageTitle} style={headlineCss}>{headline}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <p className={styles.pageCount}>
          {loading ? '...' : `${products.length} prodott${products.length === 1 ? 'o' : 'i'}`}
        </p>

        {activeCategory !== 'tutti' && (
          <button
            onClick={clearCategory}
            style={{
              border: '1px solid #C86B3C',
              color: '#C86B3C',
              background: 'transparent',
              borderRadius: 999,
              padding: '6px 14px',
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            {activeCategoryName} ✕
          </button>
        )}
      </div>
    </div>

    <div className={styles.searchWrap} style={{ width: 280, maxWidth: '100%' }}>
      <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
      </svg>
      <input
        type="text"
        className={styles.searchInput}
        placeholder="Cerca..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {search && <button className={styles.searchClear} onClick={() => setSearch('')}>✕</button>}
    </div>
  </div>
</div>









      <div className={styles.layout} style={{ display: 'block' }}>
        <section className={styles.grid}>
          {error && <div className={styles.empty}><span className={styles.emptyIcon}>⚠️</span><p>Errore: {error}</p></div>}
          {loading && !error && Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}


         {!loading && !error && products.length === 0 && (
  search.trim() ? (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>🔍</span>
      <p>Nessun prodotto trovato per "{search}".</p>
      <button className="btn btn-outline" onClick={() => setSearch('')}>Cancella ricerca</button>
    </div>
  ) : (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>📌</span>
      <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, fontWeight: 500, margin: '0 0 8px' }}>
        Prodotti in arrivo
      </h2>
      <p>
        Pss...ehi, tu! Si, proprio tu!.<br />
        Appuntati questa pagina: a breve arriveranno tante novità!
      </p>
      {activeCategory !== 'tutti' && (
        <button className="btn btn-outline" onClick={clearCategory}>Scopri tutti i prodotti</button>
      )}
    </div>
  )
)}
          {!loading && !error && products.map((product) => {
            const added = addedIds.has(product.id)
            const imgUrl = product.images?.[0]
            return (
              <article key={product.id} id={`card-${product.id}`} className={styles.card}>
                <Link to={`/product/${product.id}`} className={styles.cardImgLink}
                  onClick={() => rememberProduct(product.id)}>
                  <div
                    className={styles.cardImg}
                    style={{ background: product.color || '#F0EAE0', overflow: 'hidden', aspectRatio: '1 / 1' }}
                    onMouseMove={(e) => {
                      const img = e.currentTarget.querySelector('img')
                      if (!img) return
                      const r = e.currentTarget.getBoundingClientRect()
                      const x = ((e.clientX - r.left) / r.width) * 100
                      const y = ((e.clientY - r.top) / r.height) * 100
                      img.style.transformOrigin = `${x}% ${y}%`
                      img.style.transform = 'scale(2)'
                    }}
                    onMouseLeave={(e) => {
                      const img = e.currentTarget.querySelector('img')
                      if (img) img.style.transform = 'scale(1)'
                    }}
                  >
                    {imgUrl
                      ? <img src={imgUrl} alt={product.name} className={styles.cardImgReal}
                          style={{ transition: 'transform 0.15s ease-out' }} />
                      : <span className={styles.cardEmoji}>{product.emoji || '📌'}</span>
                    }
                    {product.badge && <span className={styles.cardBadge}>{product.badge}</span>}
                  </div>
                </Link>
                <div className={styles.cardBody}>
                  <p className={styles.cardCat}>{product.category}</p>
                  <Link to={`/product/${product.id}`} onClick={() => rememberProduct(product.id)}>
                    <h3 className={styles.cardName}>{product.name}</h3>
                  </Link>
                  <p className={styles.cardDesc}>{product.description?.slice(0, 70)}…</p>
                  <div className={styles.cardFooter}>
                    <span className={styles.cardPrice}>{fmt(product.price)}</span>
                    <button
                      className={`${styles.addBtn} ${added ? styles.addBtnAdded : ''}`}
                      onClick={() => handleAdd(product)}
                      disabled={product.stock === 0}
                    >
                      {added ? '✓' : '+'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      </div>
    </main>
  )
}

export default ShopPage