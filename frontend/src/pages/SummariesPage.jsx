import { useEffect, useState } from 'react'
import NoResults from '../components/NoResults'

function SummariesPage() {
  const [savedSummaries, setSavedSummaries] = useState([])

  useEffect(() => {
    const stored = window.localStorage.getItem('news-dashboard-summaries')
    if (stored) {
      setSavedSummaries(JSON.parse(stored))
    }
  }, [])

  // Dev convenience: seed a sample summary when none exist so the page shows content
  useEffect(() => {
    const stored = window.localStorage.getItem('news-dashboard-summaries')
    if (!stored && import.meta.env.DEV) {
      const sample = [
        {
          id: 'https://example.com/sample',
          title: 'Sample: New climate initiative announced',
          source: 'Example News',
          image: 'https://via.placeholder.com/400x220?text=Sample',
          url: 'https://example.com/sample',
          summary: [
            'President announces new climate initiative with renewable targets.',
            'Plan aims to cut emissions ~40% by 2035 and expand solar/wind capacity.',
            'Includes funding for coastal resilience and green job training.'
          ],
          savedAt: new Date().toISOString()
        }
      ]
      window.localStorage.setItem('news-dashboard-summaries', JSON.stringify(sample))
      setSavedSummaries(sample)
    }
  }, [])

  const handleClear = () => {
    window.localStorage.removeItem('news-dashboard-summaries')
    setSavedSummaries([])
  }

  const handleShare = async (item) => {
    const shareText = `${item.title} — ${item.url}`
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: shareText, url: item.url })
      } else {
        await navigator.clipboard.writeText(item.url)
      }
    } catch {
      // ignore share cancellation
    }
  }

  return (
    <div className="summaries-page">
      <header className="summaries-hero">
        <div>
          <p className="eyebrow">Saved Notes</p>
          <h2>Your most important AI summaries in one place.</h2>
          <p className="hero-copy">Review the articles you summarized and keep your reading workflow fast and organized.</p>
        </div>
        <button className="button primary" type="button" onClick={handleClear} disabled={!savedSummaries.length}>
          Clear saved summaries
        </button>
      </header>

      {savedSummaries.length === 0 ? (
        <NoResults message="No summaries saved yet. Summarize an article from Home to begin." />
      ) : (
        <div className="summaries-grid">
          {savedSummaries.map((item) => (
            <article key={item.id} className="summary-card">
              <img src={item.image || 'https://via.placeholder.com/400x220?text=No+Image'} alt={item.title} loading="lazy" decoding="async" />
              <div className="summary-card-body">
                <div className="summary-card-meta">
                  <span>{item.source}</span>
                  <span>{new Date(item.savedAt).toLocaleDateString()}</span>
                </div>
                <h3>{item.title}</h3>
                {/* Normalize summary to an array in case older entries used a different shape */}
                {(() => {
                  const bullets = Array.isArray(item.summary)
                    ? item.summary
                    : Array.isArray(item.summary?.summary)
                    ? item.summary.summary
                    : typeof item.summary === 'string'
                    ? [item.summary]
                    : []
                  return (
                    <ul>
                      {bullets.map((point, index) => (
                        <li key={index}>{point}</li>
                      ))}
                    </ul>
                  )
                })()}
                <div className="article-actions">
                  <a className="button secondary" href={item.url} target="_blank" rel="noreferrer">
                    Open article
                  </a>
                  <button className="button secondary small" type="button" onClick={() => handleShare(item)}>
                    Share
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default SummariesPage
