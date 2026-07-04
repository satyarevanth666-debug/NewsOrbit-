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

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem('flux-news-theme', theme)
  }, [theme])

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

        <nav>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Home
          </NavLink>
          <NavLink to="/summaries" className={({ isActive }) => (isActive ? 'active' : '')}>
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
