import styles from './LegalPage.module.css'

export default function ChiSiamoPage() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>Chi siamo</h1>

        <section className={styles.section}>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#1E1C18' }}>
            Siamo mani che creano e occhi che scelgono: filati, tessuti, pietre e accessori. Ci piace dare forma alle idee, scoprire nuovi dettagli e lasciarci sorprendere da tutto ciò che ci circinda.
          </p>
        </section>

        <section className={styles.section}>
          <h2>La nostra storia</h2>
          <p>Tutto comincia da un filo che gira tra le dita, da un colore che cattura lo sguardo, da un'espressione buffa di un amico a quettro zampe che strappa un sorriso. Da lì, un'idea dopo l'altra, ha preso forma il nostro mondo.</p>
        </section>

        <section className={styles.section}>
          <h2>Cosa trovi qui.</h2>
          <p>*AmArte Handmade* Borse e creazoni che prendono vita punto dopo punto, nodo dopo nodo. *AmArte Seleione* Bijoux, accessori e idee per la casa, scelti con cura e attenzione ai dettagli.</p>
        </section>

        <section className={styles.section}>
          <h2>Il nostro impegno</h2>
          <p>Il viaggio fino a te è incluso nel prezzo. E se cambi idea, hai 30 giorni per effettuareil reso, secondo le condizioni previste.</p>
        </section>

       

        <section className={styles.section}>
          <h2>Scrivici.</h2>
          <p>Cerchi un regalo o qualcosa di particolare? Hai un'idea da condividere? <br/>Raccontacelo:{' '}
            <a href="mailto:smartshop.ordini@gmail.com" style={{ color: '#C86B3C', fontWeight: '600', textDecoration: 'none' }}>
              smartshop.ordini@gmail.com
            </a>
          </p>
        </section>

        <section className={styles.section}>
          <h2>Guardalinda vicino.</h2>
          <p>Vuoi scoprire le nostre creazioni, curiosare tra le novità e dare un'occhiata al nostro mondo? Ti aspettiamo ache su TikTok: smartshop.it.</p>
        </section>
        
      </div>
    </main>
  )
}