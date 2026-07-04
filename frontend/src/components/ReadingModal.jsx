export default function ReadingModal({ article, onClose }) {
  if (!article) return null

  const imageUrl = article.image || article.imageUrl || article.urlToImage || article.thumbnail || 'https://via.placeholder.com/1024x600?text=No+Image'

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
      document.documentElement.style.overflow = previousHtmlOverflow
    }
  }, [])

  return (
    <div className="reading-modal-backdrop" onClick={onClose}>
      <div className="reading-modal" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="reading-close" onClick={onClose} aria-label="Close reading view">
          ×
        </button>

        <div className="reading-hero">
          <img src={imageUrl} alt={article.title} loading="lazy" decoding="async" />
        </div>

        <div className="reading-content">
          <span className="detail-tag">{article.source?.name || 'Source unknown'}</span>
          <h2>{article.title}</h2>
          <div className="article-detail-meta">
            <span>{article.author || 'Author unknown'}</span>
            <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
          </div>
          <p className="article-detail-summary">{article.description || 'No description available for this story yet.'}</p>
          <a className="button primary" href={article.url} target="_blank" rel="noreferrer">
            Read full story
          </a>
        </div>
      </div>
    </div>
  )
}
