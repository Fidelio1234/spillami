import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { supabase } from '../lib/supabase'
import styles from './HomePage.module.css'
import Seo from '../components/Seo'

const fmt = (n) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n)

// Per ogni foto: da che lato sta e come fluttua (sempre uguali)
const HERO_SIDES = ['left', 'left', 'right', 'right', 'left', 'right']
const HERO_MOTION = [
  { delay: 0,    float: 5.2 },
  { delay: 0.12, float: 6.1 },
  { delay: 0.24, float: 5.6 },
  { delay: 0.36, float: 6.4 },
  { delay: 0.48, float: 5.8 },
  { delay: 0.6,  float: 6.0 },
]

// Le scritte che prima scorrevano nella barra
const HERO_TAGS = [
  //{ side: 'left',  text: '🐶 Handmade',    delay: 0.2, float: 6.0 },
  //{ side: 'right', text: '🐾 Idee regalo', delay: 0.3, float: 5.8 },
]

// Disposizioni: a ogni cambio foto si passa alla successiva.
// x e y sono percentuali dentro la fascia del lato (sinistro o destro).
const HERO_LAYOUTS = [
  {
    slots: [
      { x: 6,  y: 6,  rot: -7, size: 1.1 },
      { x: 48, y: 50, rot: 6,  size: 0.95 },
      { x: 6,  y: 10, rot: 8,  size: 1.05 },
      { x: 46, y: 52, rot: -6, size: 0.95 },
      { x: 58, y: 4,  rot: 5,  size: 0.85 },
      { x: 6,  y: 66, rot: 7,  size: 0.9 },
    ],
    tags: [
      { x: 6,  y: 68, rot: 3 },
      { x: 58, y: 20, rot: 4 },
    ],
  },
  {
    slots: [
      { x: 4,  y: 44, rot: -6, size: 1.1 },
      { x: 54, y: 62, rot: 4,  size: 0.85 },
      { x: 8,  y: 38, rot: -7, size: 0.95 },
      { x: 50, y: 60, rot: 6,  size: 1.1 },
      { x: 40, y: 8,  rot: 6,  size: 1.0 },
      { x: 38, y: 4,  rot: 5,  size: 0.9 },
    ],
    tags: [
      { x: 2, y: 3,  rot: -4 },
      { x: 4, y: 82, rot: 3 },
    ],
  },
  {
    slots: [
      { x: 10, y: 56, rot: -8, size: 1.0 },
      { x: 52, y: 30, rot: -5, size: 1.05 },
      { x: 6,  y: 40, rot: 5,  size: 1.1 },
      { x: 48, y: 6,  rot: 4,  size: 1.0 },
      { x: 8,  y: 4,  rot: 7,  size: 0.9 },
      { x: 50, y: 68, rot: -6, size: 0.85 },
    ],
    tags: [
      { x: 52, y: 8,  rot: -3 },
      { x: 10, y: 86, rot: 4 },
    ],
  },
]

export default function HomePage() {
  const addItem = useCartStore((s) => s.addItem)
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [pool, setPool] = useState([])
  const [tick, setTick] = useState(0)

  useEffect(() => {
    supabase.from('products').select('*').eq('active', true)
      .order('created_at', { ascending: false }).limit(4)
      .then(({ data }) => { setFeatured(data || []); setLoading(false) })
  }, [])

  // Prodotti con foto per l'effetto nella hero, scelti a caso
  useEffect(() => {
    supabase.from('products').select('id, name, price, images').eq('active', true).limit(40)
      .then(({ data }) => {
        const list = (data || [])
          .filter((p) => p.images?.length)
          .sort(() => Math.random() - 0.5)
          .slice(0, 20)
        list.forEach((p) => { const im = new Image(); im.src = p.images[0] }) // precarica le foto
        setPool(list)
      })
  }, [])

  // Ogni 2,5 secondi cambiano prodotti e disposizione
  useEffect(() => {
    if (pool.length <= HERO_SIDES.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setTick((t) => t + 1), 2500)
    return () => clearInterval(id)
  }, [pool.length])

  const heroProduct = (i) =>
    pool.length ? pool[(tick * HERO_SIDES.length + i) % pool.length] : null

  const layout = HERO_LAYOUTS[tick % HERO_LAYOUTS.length]

  const handleAdd = (product, e) => {
    addItem(product, 1)
    const btn = e.currentTarget
    const original = btn.textContent
    btn.textContent = '✓'
    btn.style.background = 'var(--sage)'
    setTimeout(() => {
      btn.textContent = original
      btn.style.background = ''
    }, 1200)
  }

  const renderHeroProduct = (p) => (
    <Link key={p.id} to={`/product/${p.id}`} className={styles.heroSwap}>
      <span className={styles.heroCard}>
        <img src={p.images[0]} alt={p.name} />
      </span>
      <span className={styles.heroPrice}>{fmt(p.price)}</span>
    </Link>
  )

  return (
    <main>
      {/* ── HERO ─────────────────────────────── */}
      <section className={styles.hero}>
      <Seo
  title="Smart-Shop.it: creatività, idee e prodotti selezionati"
  description="Un mondo di creazioni handmade, accessori e articoli scelti con cura. Tante idee, spedizione sempre gratuita."
  url="https://www.smart-shop.it/"
/>
        {/* Lati sinistro e destro: prodotti che fluttuano + etichette */}
        {['left', 'right'].map((side) => (
          <div
            key={side}
            className={`${styles.heroSide} ${side === 'left' ? styles.heroSideLeft : styles.heroSideRight}`}
          >
            {HERO_SIDES.map((s, i) => {
              if (s !== side) return null
              const p = heroProduct(i)
              if (!p || i >= pool.length) return null
              const L = layout.slots[i]
              const m = HERO_MOTION[i]
              return (
                <div
                  key={i}
                  className={styles.heroItem}
                  style={{
                    [side]: `${L.x}%`,
                    top: `${L.y}%`,
                    '--rot': `${L.rot}deg`,
                    '--delay': `${m.delay}s`,
                    '--float': `${m.float}s`,
                    '--size': L.size,
                  }}
                >
                  <div className={styles.heroFloat}>{renderHeroProduct(p)}</div>
                </div>
              )
            })}

            {HERO_TAGS.map((t, j) => {
              if (t.side !== side) return null
              const L = layout.tags[j]
              return (
                <div
                  key={t.text}
                  className={styles.heroTag}
                  aria-hidden="true"
                  style={{
                    [side]: `${L.x}%`,
                    top: `${L.y}%`,
                    '--rot': `${L.rot}deg`,
                    '--delay': `${t.delay}s`,
                    '--float': `${t.float}s`,
                  }}
                >
                  <span>{t.text}</span>
                </div>
              )
            })}
          </div>
        ))}

        <div className={styles.heroContent}>

          <h1 className={styles.heroTitle}>
            Shop
            <em> Smart.</em><br />
           Expect
           <em> More.</em><br />
          </h1>

          <p className={styles.heroSub}>
          Smart Shop è un universo in continua evoluzione, dove creatività, selezione e nuove
          idee prendono forma.<br />

          Senza etichette. Senza schemi. Senza limiti.
          </p>
          <div className={styles.heroActions}>
            <Link to="/shop" className="btn btn-dark">Scopri il catalogo</Link>
             {/* <Link to="/shop?cat=collezione" className="btn btn-outline">Collezioni speciali</Link>*/}
          </div>
        </div>

        {/* Tablet e cellulare: fila di foto sotto il bottone */}
        <div className={styles.heroRow}>
          <div className={styles.heroRowCards}>
            {[0, 1, 2].map((i) => {
              const p = heroProduct(i)
              if (!p || i >= pool.length) return null
              const m = HERO_MOTION[i]
              return (
                <div
                  key={i}
                  className={styles.heroMini}
                  style={{ '--rot': `${HERO_LAYOUTS[0].slots[i].rot}deg`, '--delay': `${m.delay}s` }}
                >
                  <div
                    className={styles.heroFloat}
                    style={{ '--float': `${m.float}s`, '--delay': `${m.delay}s` }}
                  >
                    {renderHeroProduct(p)}
                  </div>
                </div>
              )
            })}
          </div>
          <div className={styles.heroRowTags}>
            {HERO_TAGS.map((t) => <span key={t.text}>{t.text}</span>)}
          </div>
        </div>
      </section>

      {/* ── MARQUEE (nascosta, si può riattivare togliendo il commento) ──
      <div className={styles.marqueeWrap} aria-hidden="true">
        <div className={styles.marquee}>
          {Array(3).fill([
            '📌 NUOVI ARRIVI',
            '🐾 IDEE REGALO',
            '🐶 HANDMADE',
            '🐱 SELEZIONATI CON CURA',
            '🌿 E TANTO ALTRO',
          ]).flat().map((t, i) => (
            <span key={i}>{t} · </span>
          ))}
        </div>
      </div>
      */}

      {/* ── PRODOTTI IN EVIDENZA ──────────────── */}
      <section className={styles.featured}>
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle}>In evidenza</h2>
            <p className={styles.sectionSub}>I preferiti del momento</p>
          </div>
          <Link to="/shop" className="btn btn-outline">Vedi tutti →</Link>
        </div>

        {loading ? (
          <div className={styles.grid}>
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <div className={styles.skeletonImg} />
                <div className={styles.skeletonBody}>
                  <div className={styles.skeletonLine} style={{ width: '40%' }} />
                  <div className={styles.skeletonLine} style={{ width: '75%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Nessun prodotto ancora — <Link to="/admin/products/new">aggiungine uno dall'admin</Link>.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {featured.map((product) => {
              const imgUrl = product.images?.[0]
              return (
                <article key={product.id} className={styles.card}>
                  <Link to={`/product/${product.id}`} className={styles.cardImgLink}>
                    <div className={styles.cardImg} style={{ background: product.color || '#F0EAE0' }}>
                      {imgUrl
                        ? <img src={imgUrl} alt={product.name} className={styles.cardImgReal} />
                        : <span className={styles.cardEmoji}>{product.emoji || '📌'}</span>
                      }
                      {product.badge && <span className={styles.cardBadge}>{product.badge}</span>}
                    </div>
                  </Link>
                  <div className={styles.cardBody}>
                    <p className={styles.cardCat}>{product.category}</p>
                    <Link to={`/product/${product.id}`}>
                      <h3 className={styles.cardName}>{product.name}</h3>
                    </Link>
                    <div className={styles.cardFooter}>
                      <span className={styles.cardPrice}>{fmt(product.price)}</span>
                      <button
                        className={styles.addBtn}
                        onClick={(e) => handleAdd(product, e)}
                        aria-label={`Aggiungi ${product.name} al carrello`}
                      >+</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* ── VALORI ────────────────────────────── 
      <section className={styles.values}>
        {[
          { icon: '✋', title: 'Fatto a mano', desc: 'Ogni spilla è smaltata e rifinita artigianalmente.' },
          { icon: '🌿', title: 'Materiali sicuri', desc: 'Smalti atossici, metalli nickel-free e chiusure sicure.' },
          { icon: '📦', title: 'Spedizioni veloci', desc: 'Spediamo in tutta Italia in 2–4 giorni lavorativi.' },
          { icon: '💛', title: 'Fatto con amore', desc: 'Ogni design nasce dall\'amore per gli animali.' },
        ].map(({ icon, title, desc }) => (
          <div key={title} className={styles.value}>
            <span className={styles.valueIcon}>{icon}</span>
            <h3 className={styles.valueTitle}>{title}</h3>
            <p className={styles.valueDesc}>{desc}</p>
          </div>
        ))}
      </section>*/}

      {/* ── CTA ───────────────────────────────── 
      <section className={styles.cta}>
        <h2 className={styles.ctaTitle}>Qual è il tuo animale del cuore?</h2>
        <p className={styles.ctaSub}>Trova la spilla perfetta per te o da regalare.</p>
        <div className={styles.ctaLinks}>
          {['cani','gatti','uccelli','conigli'].map((cat) => (
            <Link key={cat} to={`/shop?cat=${cat}`} className={styles.ctaChip}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Link>
          ))}
        </div>
      </section>*/}
    </main>
  )
}