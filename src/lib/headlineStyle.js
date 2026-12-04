// Font disponibili per le frasi delle categorie
export const HEADLINE_FONTS = [
    { id: '', label: 'Predefinito del sito', css: '' },
    { id: 'Playfair Display', label: 'Playfair Display — elegante', css: "'Playfair Display', Georgia, serif" },
    { id: 'Cormorant Garamond', label: 'Cormorant Garamond — raffinato', css: "'Cormorant Garamond', Georgia, serif" },
    { id: 'Lora', label: 'Lora — classico', css: "'Lora', Georgia, serif" },
    { id: 'DM Sans', label: 'DM Sans — moderno', css: "'DM Sans', system-ui, sans-serif" },
    { id: 'Montserrat', label: 'Montserrat — deciso', css: "'Montserrat', system-ui, sans-serif" },
    { id: 'Dancing Script', label: 'Dancing Script — corsivo a mano', css: "'Dancing Script', cursive" },
    { id: 'Pacifico', label: 'Pacifico — allegro', css: "'Pacifico', cursive" },
    { id: 'Caveat', label: 'Caveat — scritto a mano', css: "'Caveat', cursive" },
  ]
  
  // Trasforma font, grandezza e corsivo in stile per il titolo
  export function headlineStyle({ font, size, italic } = {}) {
    const style = {}
    const f = HEADLINE_FONTS.find((x) => x.id === font)
    if (f?.css) {
      style.fontFamily = f.css
      style.fontStyle = italic ? 'italic' : 'normal'
    }
    if (size) {
      // Su schermi piccoli si riduce da sola
      style.fontSize = `clamp(${Math.round(size * 0.55)}px, 5.5vw, ${size}px)`
    }
    return style
  }