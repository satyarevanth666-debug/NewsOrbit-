import { useEffect, useMemo, useState } from 'react'
import ArticleCard from '../components/ArticleCard'
import ArticleDetail from '../components/ArticleDetail'
import BreakingTicker from '../components/BreakingTicker'
import FeatureCard from '../components/FeatureCard'
import CategoryPill from '../components/CategoryPill'
import LoadingSkeleton from '../components/LoadingSkeleton'
import NoResults from '../components/NoResults'
import SearchBar from '../components/SearchBar'
import WorldMapPanel from '../components/WorldMapPanel'
import CountrySelector, { COUNTRIES } from '../components/CountrySelector'
import ReadingModal from '../components/ReadingModal'
import useNewsApi from '../hooks/useNewsApi'

function HomePage({ categories, selectedCategory, setSelectedCategory }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('us')
  const [activeArticle, setActiveArticle] = useState(null)
  const [promptError, setPromptError] = useState(null)
  const [summary, setSummary] = useState(null)
  const [savedSummaries, setSavedSummaries] = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [recentSearches, setRecentSearches] = useState([])
  const [readingArticle, setReadingArticle] = useState(null)
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [followedTopics, setFollowedTopics] = useState([])
  const [readingHistory, setReadingHistory] = useState([])
  const [watchlistKeywords, setWatchlistKeywords] = useState([])
  const [watchlistInput, setWatchlistInput] = useState('')

  const { articles, loading, error, fetchArticles, noResults } = useNewsApi()

  const topHeadlines = articles.slice(0, 4).map((article) => article.title)

  const filteredArticles = useMemo(() => {
    const base = articles.filter((article) => {
      const title = article.title?.toLowerCase() || ''
      const description = article.description?.toLowerCase() || ''
      const matchesSearch = !searchTerm || title.includes(searchTerm.toLowerCase()) || description.includes(searchTerm.toLowerCase())
      const matchesFilter = selectedFilter === 'all' || (selectedFilter === 'bookmarked' && bookmarks.some((item) => item.url === article.url))
      return matchesSearch && matchesFilter
    })

    return base
  }, [articles, searchTerm, selectedFilter, bookmarks])

  // Ensure the active article appears at the top of the list
  const displayedArticles = useMemo(() => {
    if (!activeArticle) return filteredArticles
    return [activeArticle, ...filteredArticles.filter((a) => a.url !== activeArticle.url)]
  }, [filteredArticles, activeArticle])

  useEffect(() => {
    if (!activeArticle) return
    try {
      const id = `article-${encodeURIComponent(activeArticle.url)}`
      const el = document.getElementById(id)
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    } catch (e) {
      // ignore scroll errors
    }
  }, [activeArticle])

  const summaryCountLabel = savedSummaries.length === 1 ? '1 saved summary' : `${savedSummaries.length} saved summaries`
  const selectedCountryLabel = COUNTRIES.find((country) => country.code === selectedCountry)?.label || selectedCountry.toUpperCase()
  const selectedCategoryLabel = categories.find((category) => category.key === selectedCategory)?.label || selectedCategory
  const regionLabel = `${selectedCountryLabel} focus`
  const liveCountLabel = loading ? 'Refreshing live feed…' : `${filteredArticles.length} live articles`
  const isFollowingCurrentTopic = followedTopics.includes(selectedCategory)

  useEffect(() => {
    fetchArticles(selectedCategory, selectedCountry)
  }, [selectedCategory, selectedCountry, fetchArticles])

  useEffect(() => {
    const storedSummaries = window.localStorage.getItem('news-dashboard-summaries')
    if (storedSummaries) {
      setSavedSummaries(JSON.parse(storedSummaries))
    }

    const storedBookmarks = window.localStorage.getItem('news-dashboard-bookmarks')
    if (storedBookmarks) {
      setBookmarks(JSON.parse(storedBookmarks))
    }

    const storedSearches = window.localStorage.getItem('news-dashboard-recent-searches')
    if (storedSearches) {
      setRecentSearches(JSON.parse(storedSearches))
    }

    const storedTopics = window.localStorage.getItem('news-dashboard-followed-topics')
    if (storedTopics) {
      setFollowedTopics(JSON.parse(storedTopics))
    }

    const storedHistory = window.localStorage.getItem('news-dashboard-reading-history')
    if (storedHistory) {
      setReadingHistory(JSON.parse(storedHistory))
    }

    const storedWatchlist = window.localStorage.getItem('news-dashboard-watchlist')
    if (storedWatchlist) {
      setWatchlistKeywords(JSON.parse(storedWatchlist))
    }
  }, [])

  useEffect(() => {
    if (filteredArticles.length > 0) {
      setActiveArticle((prev) => {
        if (!prev || !filteredArticles.some((article) => article.url === prev.url)) {
          return filteredArticles[0]
        }
        return prev
      })
    }
  }, [filteredArticles])

  useEffect(() => {
    if (!activeArticle) return

    const nextHistory = [activeArticle, ...readingHistory.filter((item) => item.url !== activeArticle.url)].slice(0, 5)
    setReadingHistory(nextHistory)
    window.localStorage.setItem('news-dashboard-reading-history', JSON.stringify(nextHistory))
  }, [activeArticle])

  const handleCategoryClick = (categoryKey) => {
    setSummary(null)
    setPromptError(null)
    setActiveArticle(null)
    setSelectedCategory(categoryKey)
  }

  const handleSearchSubmit = (termOverride) => {
    const query = (termOverride ?? searchTerm).trim()
    if (query) {
      const nextSearches = [query, ...recentSearches.filter((item) => item !== query)].slice(0, 6)
      setRecentSearches(nextSearches)
      window.localStorage.setItem('news-dashboard-recent-searches', JSON.stringify(nextSearches))
    }
    fetchArticles(query || selectedCategory, selectedCountry)
  }

  const handleBookmarkToggle = (article) => {
    const exists = bookmarks.some((item) => item.url === article.url)
    const next = exists ? bookmarks.filter((item) => item.url !== article.url) : [...bookmarks, { ...article, bookmarkedAt: new Date().toISOString() }]
    setBookmarks(next)
    window.localStorage.setItem('news-dashboard-bookmarks', JSON.stringify(next))
  }

  const handleShareArticle = async (article) => {
    const shareText = `${article.title} — ${article.url}`
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, text: shareText, url: article.url })
      } else {
        await navigator.clipboard.writeText(article.url)
      }
    } catch {
      // ignore share cancellation
    }
  }

  const recommendedArticles = useMemo(() => {
    return filteredArticles.slice(0, 3)
  }, [filteredArticles])

  const regionInsights = useMemo(() => {
    const stopWords = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'over', 'after', 'about', 'on', 'of', 'to', 'in', 'a', 'an', 'is', 'are', 'was', 'were', 'how', 'what', 'who', 'that', 'this', 'news', 'latest', 'new', 'top', 'world', 'live', 'global', 'by', 'be'])
    const words = filteredArticles.flatMap((article) => {
      return (article.title || '')
        .split(/\s+/)
        .map((word) => word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase())
        .filter((word) => word && word.length > 3 && !stopWords.has(word))
    })

    const counts = words.reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1
      return acc
    }, {})

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([word]) => `#${word}`)
  }, [filteredArticles])

  const toggleFollowTopic = (topicKey) => {
    const next = followedTopics.includes(topicKey)
      ? followedTopics.filter((item) => item !== topicKey)
      : [...followedTopics, topicKey]

    setFollowedTopics(next)
    window.localStorage.setItem('news-dashboard-followed-topics', JSON.stringify(next))
  }

  const dailyBriefing = useMemo(() => {
    const sample = filteredArticles.slice(0, 3)
    if (!sample.length) {
      return `Today’s ${selectedCategoryLabel.toLowerCase()} briefing is being prepared for ${selectedCountryLabel}.`
    }

    const headlines = sample.map((article) => article.title).join(' • ')
    return `Today in ${selectedCountryLabel}, the ${selectedCategoryLabel.toLowerCase()} briefing highlights: ${headlines}`
  }, [filteredArticles, selectedCategoryLabel, selectedCountryLabel])

  const watchlistMatches = useMemo(() => {
    if (!watchlistKeywords.length) return []

    const lower = watchlistKeywords.map((keyword) => keyword.toLowerCase())
    return filteredArticles.filter((article) => {
      const haystack = `${article.title || ''} ${article.description || ''}`.toLowerCase()
      return lower.some((keyword) => haystack.includes(keyword))
    })
  }, [filteredArticles, watchlistKeywords])

  const handleAddWatchlistKeyword = (event) => {
    event.preventDefault()
    const nextKeyword = watchlistInput.trim()
    if (!nextKeyword) return

    const next = [...watchlistKeywords.filter((keyword) => keyword.toLowerCase() !== nextKeyword.toLowerCase()), nextKeyword]
    setWatchlistKeywords(next)
    setWatchlistInput('')
    window.localStorage.setItem('news-dashboard-watchlist', JSON.stringify(next))
  }

  const handleRemoveWatchlistKeyword = (keyword) => {
    const next = watchlistKeywords.filter((item) => item !== keyword)
    setWatchlistKeywords(next)
    window.localStorage.setItem('news-dashboard-watchlist', JSON.stringify(next))
  }

  const handleSaveSummary = (article, summaryPoints) => {
    const entry = {
      id: article.url,
      title: article.title,
      source: article.source?.name || 'Unknown source',
      image: article.image || article.imageUrl || article.urlToImage || article.thumbnail,
      url: article.url,
      summary: Array.isArray(summaryPoints)
        ? summaryPoints
        : (summaryPoints?.summary && Array.isArray(summaryPoints.summary))
        ? summaryPoints.summary
        : [],
      savedAt: new Date().toISOString()
    }
    const next = [entry, ...(savedSummaries.filter((item) => item.id !== entry.id))]
    setSavedSummaries(next)
    window.localStorage.setItem('news-dashboard-summaries', JSON.stringify(next))
  }

  return (
    <div className="home-page">
      <BreakingTicker headlines={topHeadlines} />

      <section className="hero-panel">
        <div className="hero-copy-block">
          <p className="eyebrow">NewsOrbit</p>
          <h2>A polished command center for live headlines and smart briefings.</h2>
          <p className="hero-copy">Track global stories, surface key themes, and turn fast-moving news into clear, professional summaries without the clutter.</p>

          <div className="feature-grid">
            <FeatureCard title="Instant Summaries" value="AI-driven" description="Summarize articles in seconds." icon="✨" />
            <FeatureCard title="Smart Search" value="Keyword-ready" description="Find stories with live filters." icon="🔍" />
            <FeatureCard title="Saved Notes" value="Offline-ready" description="Store your summaries locally." icon="📌" />
          </div>
        </div>

        <div className="hero-panel-visual">
          <div className="hero-image-card">
            <div className="hero-stats">
              <span>Today’s spotlight</span>
              <strong>{articles[0]?.title || 'Latest stories from around the world'}</strong>
              <p className="hero-card-caption">Focused on {selectedCategoryLabel} coverage for {selectedCountryLabel}.</p>
            </div>
            <div className="hero-circle" />
          </div>
          <SearchBar
            value={searchTerm}
            onChange={(value) => setSearchTerm(value)}
            onSubmit={() => handleSearchSubmit()}
            recentSearches={recentSearches}
            onSelectRecentSearch={(item) => {
              setSearchTerm(item)
              handleSearchSubmit(item)
            }}
          />
        </div>
      </section>

      <section className="category-tabs" aria-label="News categories">
        {categories.map((category) => (
          <CategoryPill
            key={category.key}
            categoryKey={category.key}
            label={category.label}
            active={selectedCategory === category.key}
            onClick={() => handleCategoryClick(category.key)}
          />
        ))}
        <button type="button" className={`topic-alert-toggle ${isFollowingCurrentTopic ? 'active' : ''}`} onClick={() => toggleFollowTopic(selectedCategory)}>
          {isFollowingCurrentTopic ? '★ Following' : '☆ Follow'} {categories.find((category) => category.key === selectedCategory)?.label}
        </button>
      </section>

      <section className="insight-strip">
        <div className="insight-card">
          <span className="insight-kicker">Live coverage</span>
          <strong>{liveCountLabel}</strong>
          <p>Curated headlines from your selected channel and region.</p>
        </div>
        <div className="insight-card">
          <span className="insight-kicker">Reading mode</span>
          <strong>{regionLabel}</strong>
          <p>Switch countries instantly to explore local and global stories.</p>
        </div>
        <div className="insight-card">
          <span className="insight-kicker">Saved notes</span>
          <strong>{summaryCountLabel}</strong>
          <p>Everything you summarize is stored for fast follow-up later.</p>
        </div>
      </section>

      <section className="map-summary-row">
        <WorldMapPanel
          country={selectedCountry}
          headline={articles[0]?.title}
          onCountrySelect={setSelectedCountry}
        />
      </section>

      <section className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <CountrySelector country={selectedCountry} onChange={setSelectedCountry} />

          <div className="stats-card">
            <h3>What’s trending</h3>
            <p>{loading ? 'Discovering latest stories...' : `${filteredArticles.length} live articles`}</p>
            <p className="small-text">Current topic: {selectedCategory}</p>
            <div className="filter-row">
              <button className={`filter-chip ${selectedFilter === 'all' ? 'active' : ''}`} onClick={() => setSelectedFilter('all')} type="button">All</button>
              <button className={`filter-chip ${selectedFilter === 'bookmarked' ? 'active' : ''}`} onClick={() => setSelectedFilter('bookmarked')} type="button">Saved</button>
            </div>
          </div>

          <div className="saved-card">
            <h3>Saved summaries</h3>
            <p>{summaryCountLabel}</p>
            <p className="small-text">Open My Summaries to review your AI notes anytime.</p>
          </div>

          <div className="saved-card">
            <h3>Topic alerts</h3>
            <p>{followedTopics.length ? `${followedTopics.length} topics followed` : 'Follow topics to personalize your feed.'}</p>
            <div className="topic-chip-row">
              {categories.map((category) => (
                <button key={category.key} type="button" className={`topic-chip ${followedTopics.includes(category.key) ? 'active' : ''}`} onClick={() => toggleFollowTopic(category.key)}>
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <div className="saved-card">
            <h3>Daily briefing</h3>
            <p>{dailyBriefing}</p>
          </div>

          <div className="saved-card">
            <h3>Watchlist alerts</h3>
            <form className="watchlist-form" onSubmit={handleAddWatchlistKeyword}>
              <input
                type="text"
                value={watchlistInput}
                onChange={(event) => setWatchlistInput(event.target.value)}
                placeholder="Type keyword"
                aria-label="Add keyword watchlist"
              />
              <button type="submit" className="button small primary">Add</button>
            </form>
            <div className="topic-chip-row">
              {watchlistKeywords.map((keyword) => (
                <button key={keyword} type="button" className="topic-chip active" onClick={() => handleRemoveWatchlistKeyword(keyword)}>
                  {keyword} ×
                </button>
              ))}
            </div>
            <p className="small-text">{watchlistMatches.length ? `${watchlistMatches.length} live alerts match your keywords` : 'Add keywords to receive instant alerts.'}</p>
          </div>

          <div className="saved-card">
            <h3>Recommended for you</h3>
            <ul className="recommendation-list">
              {recommendedArticles.map((article) => (
                <li key={article.url}>
                  <button type="button" onClick={() => setActiveArticle(article)}>
                    {article.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="saved-card">
            <h3>{selectedCountryLabel} insights</h3>
            <ul className="recommendation-list">
              {regionInsights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="saved-card">
            <h3>Reading history</h3>
            <ul className="recommendation-list">
              {readingHistory.map((item) => (
                <li key={item.url}>
                  <button type="button" onClick={() => setActiveArticle(item)}>
                    {item.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="content-grid">
          <div className="articles-panel">
            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <div className="error-panel">{error}</div>
            ) : noResults ? (
              <NoResults message="No articles found for this search." />
            ) : (
              displayedArticles.map((article) => (
                <div
                  id={`article-${encodeURIComponent(article.url)}`}
                  key={article.url}
                  className={`article-item ${activeArticle?.url === article.url ? 'active' : ''}`}
                >
                  <ArticleCard
                    article={article}
                    bookmarked={bookmarks.some((item) => item.url === article.url)}
                    onBookmarkToggle={handleBookmarkToggle}
                    onClick={() => {
                      setActiveArticle(article)
                      setSummary(null)
                      setPromptError(null)
                    }}
                  />
                </div>
              ))
            )}
          </div>

          <div className="detail-panel">
            {activeArticle ? (
              <ArticleDetail
                article={activeArticle}
                summary={summary}
                promptError={promptError}
                onSummarize={setSummary}
                onError={setPromptError}
                onSaveSummary={handleSaveSummary}
                onBookmarkToggle={handleBookmarkToggle}
                bookmarked={bookmarks.some((item) => item.url === activeArticle.url)}
                onOpenReadingMode={setReadingArticle}
                onShareArticle={handleShareArticle}
              />
            ) : (
              <NoResults message="Select an article to preview and summarize." />
            )}
          </div>
        </div>
      </section>

      {readingArticle ? <ReadingModal article={readingArticle} onClose={() => setReadingArticle(null)} /> : null}
    </div>
  )
}

export default HomePage
