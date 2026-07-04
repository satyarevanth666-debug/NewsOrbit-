export default function ArticleCard({ article, onClick, onBookmarkToggle, bookmarked }) {
  const imageUrl = article.image || article.imageUrl || article.urlToImage || article.thumbnail || 'https://via.placeholder.com/260x160?text=No+Image'

  const handleBookmark = (event) => {
    event.stopPropagation()
    onBookmarkToggle?.(article)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick?.()
        }
      }}
      className="article-card"
    >
      <div className="article-card-media">
        <img src={imageUrl} alt={article.title} loading="lazy" decoding="async" />
      </div>
      <div className="article-card-content">
        <p className="article-card-channel">{article.source?.name || 'Unknown source'}</p>
        <h3 className="article-card-title">{article.title}</h3>
        <p className="article-card-excerpt">{article.description || 'A quick summary of the article will appear here.'}</p>
        <div className="article-card-footer">
          <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
          <button type="button" className={`bookmark-pill ${bookmarked ? 'active' : ''}`} onClick={handleBookmark}>
            {bookmarked ? '★ Saved' : '☆ Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
