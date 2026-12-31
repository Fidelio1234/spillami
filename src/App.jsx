import { useState, useEffect, useLayoutEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { supabase } from './lib/supabase'
import { lazy, Suspense } from 'react'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'

import HomePage from './pages/HomePage'
import ShopPage from './pages/ShopPage'
import ProductPage from './pages/ProductPage'
import LoginPage from './pages/LoginPage'
import AccountPage from './pages/AccountPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderSuccessPage from './pages/OrderSuccessPage'
import ReturnsPage from './pages/ReturnsPage'
import TerminiPage from './pages/TerminiPage'
import PrivacyPage from './pages/PrivacyPage'
import ResiPage from './pages/ResiPage'
import SpedizioniPage from './pages/SpedizioniPage'
import FaqPage from './pages/FaqPage'
import ContattiPage from './pages/ContattiPage'
import ChiSiamoPage from './pages/ChiSiamoPage'
import WelcomeModal from './components/WelcomeModal'

const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

const MAINTENANCE = import.meta.env.VITE_MAINTENANCE === 'true'

function MaintenancePage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#F8F4ED',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{ textAlign: 'center', maxWidth: '520px' }}>
        <span style={{ fontSize: '48px', display: 'block', marginBottom: '2rem' }}>📌</span>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(32px, 5vw, 52px)',
          fontWeight: '500',
          lineHeight: '1.15',
          marginBottom: '1.5rem',
          color: '#1E1C18',
        }}>
          Stiamo preparando<br />
          qualcosa di <em style={{ fontStyle: 'italic', color: '#C86B3C' }}>speciale</em>
        </h1>
        <div style={{ width: '48px', height: '1.5px', background: '#C86B3C', margin: '0 auto 1.5rem', borderRadius: '2px' }} />
        <p style={{ fontSize: '16px', lineHeight: '1.8', color: '#6B6660', marginBottom: '2rem' }}>
          <br />
          Torna presto!
        </p>
        <span style={{
          display: 'inline-block',
          fontSize: '12px',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: '#A09890',
          border: '0.5px solid rgba(30,28,24,0.15)',
          padding: '6px 18px',
          borderRadius: '999px',
        }}>PROSSIMA APERTURA</span>
      </div>
    </div>
  )
}


function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const navType = useNavigationType()

  useLayoutEffect(() => {
    // Con "indietro" lascia fare allo Shop, con un'ancora (#) non muovere
    if (navType === 'POP' || hash) return
    window.scrollTo(0, 0)
  }, [pathname, hash, navType])

  return null
}

function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuthStore()
  if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}>Caricamento...</div>
  if (!user || !isAdmin) return <Navigate to="/login" replace />
  return children
}

// Non usa useAuthStore — stabile, non si rimonta mai
function AppLayout() {
  const [cartOpen, setCartOpen] = useState(false)
  return (
    <>
    <WelcomeModal />
    <ScrollToTop />
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <Routes>
        <Route path="/" element={<HomePage onCartOpen={() => setCartOpen(true)} />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
        <Route path="/resi" element={<ReturnsPage />} />
        <Route path="/termini" element={<TerminiPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/resi" element={<ResiPage />} />
        <Route path="/spedizioni" element={<SpedizioniPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contatti" element={<ContattiPage />} />
        <Route path="/chi-siamo" element={<ChiSiamoPage />} />
        <Route path="*" element={
          <main style={{ textAlign: 'center', padding: '8rem 2rem' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '48px', marginBottom: '1rem' }}>404</h1>
            <p style={{ color: 'var(--ink-muted)', marginBottom: '2rem' }}>Pagina non trovata</p>
            <a href="/" className="btn btn-dark">Torna alla home</a>
          </main>
        } />
      </Routes>
      <Footer />
    </>
  )
}
// Mostra la manutenzione OPPURE il sito — mai entrambi
function PublicArea() {
  const { isAdmin, loading } = useAuthStore()
  if (loading) return null
  if (MAINTENANCE && !isAdmin) return <MaintenancePage />
  return <AppLayout />
}

export default function App() {
  const init = useAuthStore((s) => s.init)

  useEffect(() => {
    init()
    supabase.from('products').select('id').limit(1).then(() => {})
  }, [init])

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/admin/*" element={
          <AdminRoute>
            <Suspense fallback={<div style={{ padding: '4rem', textAlign: 'center' }}>Caricamento admin...</div>}>
              <AdminPage />
            </Suspense>
          </AdminRoute>
        } />
        <Route path="*" element={<PublicArea />} />
      </Routes>
    </BrowserRouter>
  )
}