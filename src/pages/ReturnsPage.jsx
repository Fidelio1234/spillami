import Seo from '../components/Seo'

const EMAIL = 'smartshop.ordini@gmail.com'

const box = { maxWidth: 760, margin: '0 auto', padding: '4rem 1.5rem 5rem', lineHeight: 1.8 }
const h2 = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 500, margin: '2.5rem 0 0.75rem' }
const p = { color: 'var(--ink-muted)', margin: '0 0 1rem' }

export default function ReturnsPage() {
  return (
    <main style={box}>
      <Seo
        title="Spedizioni e resi — Smart-Shop.it"
        description="Spedizione sempre gratuita in Italia, consegna in 3-5 giorni lavorativi e resi gratuiti entro 14 giorni."
        url="https://www.smart-shop.it/resi"
      />
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 500, marginBottom: '1rem' }}>
        Spedizioni e resi
      </h1>

      <h2 style={h2}>Spedizione</h2>
      <p style={p}>La spedizione è sempre gratuita, senza importo minimo d'ordine. Spediamo solo in Italia.</p>
      <p style={p}>La consegna avviene in 3-5 giorni lavorativi dall'ordine.</p>

      <h2 style={h2}>Resi</h2>
      <p style={p}>
        Puoi restituire un prodotto entro 14 giorni dalla consegna, anche senza motivo. Il costo della
        spedizione di ritorno è a nostro carico.
      </p>
      <p style={p}>
        Per avviare un reso scrivici a <a href={`mailto:${EMAIL}`}>{EMAIL}</a> indicando il numero dell'ordine
        e il prodotto: ti spiegheremo come restituirlo.
      </p>

      <p style={p}>
        Il rimborso viene effettuato entro 14 giorni dal momento in cui riceviamo il prodotto restituito,
        con lo stesso metodo di pagamento usato per l'acquisto.
      </p>
      
      <h2 style={h2}>Contatti</h2>
      <p style={p}>Per qualsiasi domanda scrivici a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
    </main>
  )
}