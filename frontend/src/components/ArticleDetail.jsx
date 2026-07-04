import { useState } from 'react'
import { summarizeArticle } from '../services/llmService'

export default function ArticleDetail({
  article,
  summary,
  promptError,
  onSummarize,
  onError,
  onSaveSummary,
  onBookmarkToggle,
  bookmarked,
  onOpenReadingMode,
  onShareArticle
}) {
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const imageUrl = article.image || article.imageUrl || article.urlToImage || article.thumbnail || 'https://via.placeholder.com/1024x450?text=No+Image'

  const handleSummarize = async () => {
    setLoading(true)
    onError(null)
    onSummarize(null)

    try {
      const summaryPoints = await summarizeArticle(article)
      onSummarize(summaryPoints)
      setSaved(false)
    } catch (err) {
      onError(err.message || 'Failed to summarize article.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = () => {
    if (!summary || summary.length === 0 || !onSaveSummary) return
    onSaveSummary(article, summary)
    setSaved(true)
  }

  const handleCopy = async () => {
    try {
      const text = Array.isArray(summary) ? summary.join('\n') : (summary.summary || []).join('\n')
      await navigator.clipboard.writeText(text)
    } catch (e) {
      // ignore
    }
  }

  const handleExport = () => {
    try {
      const payload = JSON.stringify(summary, null, 2)
      const blob = new Blob([payload], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${(article.title || 'summary').slice(0, 40).replace(/[^a-z0-9]+/gi, '_')}_summary.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      // ignore
    }
  }

  const handleShare = async () => {
    try {
      const text = Array.isArray(summary) ? summary.join('\n') : (summary.summary || []).join('\n')
      if (navigator.share) {
        await navigator.share({ title: article.title, text, url: article.url })
      } else {
        await navigator.clipboard.writeText(`${article.title}\n\n${text}\n\n${article.url}`)
      }
    } catch (e) {
      // ignore
    }
  }

  return (
    <div className="article-detail-card">
      <div className="detail-header">
        <div>
          <span className="detail-tag">{article.source?.name || 'Source unknown'}</span>
          <h2>{article.title}</h2>
        </div>
        <img src={imageUrl} alt={article.title} />
      </div>

      <div className="article-detail-meta">
        <span>{article.author || 'Author unknown'}</span>
        <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
      </div>

      <p className="article-detail-summary">{article.description || 'No description available.'}</p>

      <div className="article-actions">
        <a className="button secondary" href={article.url} target="_blank" rel="noreferrer">
          Read Full Article
        </a>
        <button className="button secondary small" type="button" onClick={() => onOpenReadingMode?.(article)}>
          Reading mode
        </button>
        <button className="button secondary small" type="button" onClick={() => onShareArticle?.(article)}>
          Share
        </button>
        <button className={`bookmark-pill ${bookmarked ? 'active' : ''}`} type="button" onClick={() => onBookmarkToggle?.(article)}>
          {bookmarked ? '★ Saved' : '☆ Save'}
        </button>
        <button className="button primary" type="button" onClick={handleSummarize} disabled={loading}>
          {loading ? 'Summarizing...' : 'Summarise'}
        </button>
      </div>

      {promptError ? <div className="error-panel">{promptError}</div> : null}

      {summary ? (
        <div className="summary-box">
          <div className="summary-header">
            <h3>AI Summary</h3>
            <div style={{display: 'flex', gap: 8, alignItems: 'center'}}>
              {onSaveSummary ? (
                <button className="button secondary small" type="button" onClick={handleSave} disabled={saved}>
                  {saved ? 'Saved' : 'Save summary'}
                </button>
              ) : null}
              <button className="button secondary small" type="button" onClick={handleCopy}>
                Copy
              </button>
              <button className="button secondary small" type="button" onClick={handleExport}>
                Export
              </button>
              <button className="button secondary small" type="button" onClick={handleShare}>
                Share
              </button>
            </div>
          </div>

          {/* Support both legacy array summaries and structured summary objects */}
          {Array.isArray(summary) || Array.isArray(summary?.summary) ? (
            <>
              <ul>
                {(Array.isArray(summary) ? summary : summary.summary).map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>

              {summary?.highlights || summary?.highlights?.length ? (
                <div className="summary-highlights">
                  <strong>Highlights:</strong>
                  <ul>
                    {(Array.isArray(summary) ? [] : (summary.highlights || [])).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {summary?.keyFacts || summary?.keyFacts?.length ? (
                <div className="summary-keyfacts">
                  <strong>Key facts:</strong>
                  <ul>
                    {(Array.isArray(summary) ? [] : (summary.keyFacts || [])).map((k, i) => (
                      <li key={i}>{k}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {summary?.confidence ? <div className="summary-confidence">Confidence: {summary.confidence}</div> : null}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
