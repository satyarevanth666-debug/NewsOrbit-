import { useCallback, useState } from 'react'
import axios from 'axios'

const GNEWS_API_BASE = 'https://gnews.io/api/v4'
const CACHE_KEY = 'newsDashboardCache'
const DEFAULT_COUNTRY = 'us'
const CATEGORIES = ['business', 'technology', 'sports', 'health', 'science', 'entertainment', 'general']

const COUNTRY_LANGUAGE_MAP = {
  us: 'en', gb: 'en', au: 'en', ca: 'en', nz: 'en', ie: 'en',
  de: 'de', at: 'de', ch: 'de',
  fr: 'fr', be: 'fr',
  es: 'es', mx: 'es', ar: 'es', cl: 'es', co: 'es',
  it: 'it',
  pt: 'pt', br: 'pt',
  nl: 'nl',
  pl: 'pl',
  ru: 'ru', ua: 'ru',
  ja: 'ja', jp: 'ja',
  zh: 'zh', cn: 'zh', tw: 'zh', hk: 'zh',
  ko: 'ko', kr: 'ko',
  in: 'en',
  id: 'id',
  th: 'th',
  vn: 'vi',
  tr: 'tr',
  sa: 'ar', ae: 'ar', il: 'en',
  eg: 'ar',
  za: 'en',
  ng: 'en',
  ke: 'en',
  my: 'en',
  ph: 'en',
  sg: 'en',
  pk: 'en',
  gr: 'el',
  se: 'sv',
  no: 'no'
}

function getCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function setCache(value) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(value))
  } catch {
    // ignore storage errors
  }
}

async function fetchWithFallback({ apiKey, language, country, query, category }) {
  const params = {
    lang: language,
    country,
    max: 18,
    apikey: apiKey
  }

  if (category) {
    const topHeadlinesResponse = await axios.get(`${GNEWS_API_BASE}/top-headlines`, {
      params: { ...params, category }
    })
    return Array.isArray(topHeadlinesResponse.data.articles) ? topHeadlinesResponse.data.articles : []
  }

  const searchResponse = await axios.get(`${GNEWS_API_BASE}/search`, {
    params: { ...params, q: query }
  })
  const items = Array.isArray(searchResponse.data.articles) ? searchResponse.data.articles : []

  if (items.length) {
    return items
  }

  const fallbackResponse = await axios.get(`${GNEWS_API_BASE}/top-headlines`, {
    params: { ...params, category: 'general' }
  })
  return Array.isArray(fallbackResponse.data.articles) ? fallbackResponse.data.articles : []
}

export default function useNewsApi() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [noResults, setNoResults] = useState(false)

  const fetchArticles = useCallback(async (query, country = DEFAULT_COUNTRY) => {
    const normalized = query?.trim()?.toLowerCase() || 'general'
    const cache = getCache()
    const cacheKey = `${country}-${normalized}`

    if (cache[cacheKey]) {
      setArticles(cache[cacheKey])
      setError(null)
      setNoResults(cache[cacheKey].length === 0)
      return
    }

    setLoading(true)
    setError(null)
    setNoResults(false)

    try {
      const apiKey = import.meta.env.VITE_GNEWS_API_KEY
      if (!apiKey) {
        throw new Error('GNews API key is missing. Add VITE_GNEWS_API_KEY to .env.local.')
      }

      const language = COUNTRY_LANGUAGE_MAP[country?.toLowerCase()] || 'en'
      const isCategory = CATEGORIES.includes(normalized)
      const items = await fetchWithFallback({
        apiKey,
        language,
        country: country?.toLowerCase() || DEFAULT_COUNTRY,
        query: query?.trim() || 'latest world news',
        category: isCategory ? normalized : undefined
      })

      if (!items.length) {
        setNoResults(true)
      }

      // Sort articles newest-first when possible (publishedAt or published)
      const parseDate = (it) => {
        const d = it?.publishedAt || it?.published || it?.published_at || it?.date
        return d ? new Date(d).getTime() : 0
      }

      const sorted = Array.isArray(items)
        ? [...items].sort((a, b) => parseDate(b) - parseDate(a))
        : items

      setArticles(sorted)
      setCache({
        ...cache,
        [cacheKey]: sorted
      })
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load news right now.')
      setArticles([])
    } finally {
      setLoading(false)
    }
  }, [])

  return { articles, loading, error, noResults, fetchArticles }
}
