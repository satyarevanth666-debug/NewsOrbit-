const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || '').trim()
const SUMMARY_ENDPOINT = BACKEND_URL ? `${BACKEND_URL.replace(/\/$/, '')}/api/summarize` : '/api/summarize'

function normalizeText(value) {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item : item?.text ?? ''))
      .filter(Boolean)
      .join(' ')
  }
  return normalizeText(value.text ?? value.content ?? value.output)
}

function parseSummaryText(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\-\*\u2022\s]+/, '').trim())
    .filter(Boolean)
    .slice(0, 3)
}

function buildFallbackSummary(article) {
  const title = article?.title?.trim() || 'This article is worth reading.'
  const description = article?.description?.trim() || article?.content?.trim() || ''
  const sourceName = article?.source?.name ? ` from ${article.source.name}` : ''

  const bullets = [
    `${title}`,
    description ? (description.length > 160 ? `${description.slice(0, 157)}...` : description) : `The story is developing quickly${sourceName}.`,
    `This update is important because it combines breaking context with real-time reporting${sourceName}.`
  ]

  return bullets.slice(0, 3)
}

export async function summarizeArticle(article) {
  const prompt = `Summarize the following article in 3 bullet points:\n\n${article.title}\n\n${article.description || ''}\n\nRead more: ${article.url}`

  try {
    if (!SUMMARY_ENDPOINT) {
      const bullets = buildFallbackSummary(article)
      return { summary: bullets, highlights: [], keyFacts: [], confidence: 'medium' }
    }

    const response = await fetch(SUMMARY_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt })
    })

    const data = await response.json()
    if (!response.ok || data.error) {
      throw new Error(data.error || 'Failed to summarize article.')
    }

    // If backend returned structured fields, preserve them
    if (data && typeof data === 'object') {
      if (Array.isArray(data.summary)) {
        return {
          summary: data.summary,
          highlights: Array.isArray(data.highlights) ? data.highlights : [],
          keyFacts: Array.isArray(data.keyFacts) ? data.keyFacts : (Array.isArray(data.key_facts) ? data.key_facts : []),
          confidence: data.confidence || 'medium'
        }
      }

      const rawText = normalizeText(data.summary ?? data.text ?? data.output ?? data.rawText ?? data)
      const parsed = parseSummaryText(rawText)
      if (parsed.length) {
        return { summary: parsed, highlights: [], keyFacts: [], confidence: 'medium' }
      }
    }
  } catch {
    // Fall back to a lightweight local summary so the experience still works.
  }

  const fallback = buildFallbackSummary(article)
  return { summary: fallback, highlights: [], keyFacts: [], confidence: 'medium' }
}
