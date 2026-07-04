import { useEffect, useState } from 'react'
import { Routes, Route, NavLink } from 'react-router-dom'
import HomePage from './pages/HomePage'
import SummariesPage from './pages/SummariesPage'

const categories = [
  { key: 'business', label: 'Business' },
  { key: 'technology', label: 'Technology' },
  { key: 'sports', label: 'Sports' },
  { key: 'health', label: 'Health' },
  { key: 'science', label: 'Science' },
  { key: 'entertainment', label: 'Entertainment' }
]

function App() {
  const [selectedCategory, setSelectedCategory] = useState('business')
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light'
    return window.localStorage.getItem('flux-news-theme') || 'light'
  })
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem('flux-news-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">📰</span>
          <div>
            <h1>NewsOrbit</h1>
            <p>AI-powered global news dashboard</p>
          </div>
        </div>

        <button
          type="button"
          className="mobile-nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>

        <div className={`mobile-nav-overlay ${isMenuOpen ? 'open' : ''}`} onClick={closeMenu} />

        <nav className={`navbar-nav ${isMenuOpen ? 'open' : ''}`}>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/summaries" className={({ isActive }) => (isActive ? 'active' : '')} onClick={closeMenu}>
            My Summaries
          </NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={<HomePage categories={categories} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />}
          />
          <Route path="/summaries" element={<SummariesPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
