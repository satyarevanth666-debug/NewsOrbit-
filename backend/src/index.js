import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { MongoClient } from 'mongodb'
import { pathToFileURL } from 'url'

dotenv.config()

const app = express()
const DEFAULT_PORT = Number(process.env.PORT || 5000)
const PORT_FALLBACKS = [DEFAULT_PORT, 5001, 5002, 5003, 5004, 5005]
const mongoUri = process.env.MONGODB_URI
const GNEWS_API_BASE = 'https://gnews.io/api/v4'
const GEMINI_API_URL = process.env.GEMINI_API_URL || 'https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate'

app.disable('x-powered-by')
app.use(cors())
app.use(express.json())

function extractText(payload) {
  if (!payload) return ''
  if (typeof payload === 'string') return payload
  const direct = payload.summary ?? payload.text ?? payload.output ?? payload.content
  if (typeof direct === 'string') return direct
  if (Array.isArray(direct)) {
    return direct
      .map((item) => (typeof item === 'string' ? item : item?.text ?? ''))
      .filter(Boolean)
      .join(' ')
  }

  const prediction = payload.predictions?.[0] ?? payload.candidates?.[0] ?? payload.output?.[0]
  if (prediction) {
    return extractText(prediction)
  }

  return ''
}

let mongoClient

async function connectToDatabase() {
  if (!mongoUri) {
    console.warn('MONGODB_URI is not set; backend storage routes will remain unavailable.')
    return null
  }

  mongoClient = new MongoClient(mongoUri)
  await mongoClient.connect()
  console.log('Connected to MongoDB')
  return mongoClient.db(process.env.MONGODB_DB || 'news-dashboard')
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

function buildGeminiUrls(rawUrl) {
  const initialUrl = new URL(rawUrl)
  const normalizedPath = initialUrl.pathname.replace(/:predict$/, ':generate').replace(/:streaming$/, ':generate')
  const candidatePaths = [
    normalizedPath,
    normalizedPath.replace(/\/v1\/models\/.*$/, '/v1/models/text-bison-001:generate'),
    normalizedPath.replace(/\/v1beta2\/models\/.*$/, '/v1beta2/models/text-bison-001:generate'),
    '/v1/models/text-bison-001:generate',
    '/v1beta2/models/text-bison-001:generate'
  ]

  const candidateHosts = Array.from(new Set([
    initialUrl.hostname,
    'generativelanguage.googleapis.com',
    'gemini.googleapis.com'
  ]))

  const urls = []
  for (const hostname of candidateHosts) {
    for (const pathname of candidatePaths) {
      const url = new URL(initialUrl.toString())
      url.hostname = hostname
      url.pathname = pathname
      if (hostname === 'gemini.googleapis.com' && url.searchParams.has('key')) {
        url.searchParams.delete('key')
      }
      urls.push(url)
    }
  }

  return urls.filter((value, index, self) => self.findIndex((item) => item.toString() === value.toString()) === index)
}

function buildGeminiRequestBody(url, prompt) {
  // Use a higher token limit and low temperature for concise, factual summaries
  const requestBody = url.pathname.includes('/v1beta2/')
    ? {
        prompt: { text: prompt },
        temperature: 0.08,
        maxOutputTokens: 512
      }
    : {
        instances: [{ content: prompt }],
        temperature: 0.08,
        maxOutputTokens: 512
      }

  return requestBody
}

function buildSummarizePrompt(articleText) {
  const instruction = `You are an expert news editor. Produce a short, professional, and factual summary of the input article. Return ONLY a single JSON object (no surrounding text) with these fields:` +
    `\n - "bullets": an array of exactly 3 concise bullet strings (each <= 110 characters),` +
    `\n - "highlights": array of 1-2 one-line standout facts,` +
    `\n - "key_facts": array of up to 4 one-line facts,` +
    `\n - "confidence": one of "low","medium","high".` +
    `\nKeep language neutral, avoid hedging and opinion, and use short, direct sentences. Do not include citations or URLs.`

  const fewShot = `\n\nExample 1:\nText: The city council approved a new public transit plan that will add 12 bus routes and reduce commute times by 15%. Funding comes from a mix of federal grants and local bonds.\nOutput: {"bullets":["Council approves transit plan adding 12 bus routes","Commute times projected to fall ~15%","Funding from federal grants and local bonds"],"highlights":["12 new routes; ~15% faster commutes"],"key_facts":["12 routes added","~15% commute reduction","Funded by federal and local sources"],"confidence":"high"}\n\nExample 2:\nText: A startup released a lightweight battery that lasts twice as long. Lab tests show stable performance but independent reviews are pending.\nOutput: {"bullets":["Startup unveils battery with ~2x life in lab tests","Lab results show improved stability","Independent reviews pending"],"highlights":["~2x battery life shown in lab tests"],"key_facts":["~2x longevity in lab","Independent validation pending"],"confidence":"medium"}`

  return `${instruction}${fewShot}\n\nText: ${articleText}\nOutput:`
}

function tryParseJsonFromText(text) {
  if (!text || typeof text !== 'string') return null
  const trimmed = text.trim()

  // direct JSON
  try {
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) return JSON.parse(trimmed)
  } catch (e) {
    // fallthrough
  }

  // fenced JSON blocks ```json ... ```
  const fenceMatch = text.match(/```json\s*([\s\S]*?)```/i)
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1])
    } catch (e) {
      // ignore
    }
  }

  // attempt to extract first balanced JSON object
  const firstBrace = text.indexOf('{')
  if (firstBrace === -1) return null
  let depth = 0
  for (let i = firstBrace; i < text.length; i++) {
    const ch = text[i]
    if (ch === '{') depth++
    else if (ch === '}') depth--
    if (depth === 0) {
      const candidate = text.slice(firstBrace, i + 1)
      try {
        return JSON.parse(candidate)
      } catch (e) {
        break
      }
    }
  }

  return null
}

function buildLocalStructuredSummary(text) {
  if (!text || typeof text !== 'string') return { summary: [], highlights: [], keyFacts: [], confidence: 'low' }

  const cleaned = text.replace(/\s+\n/g, ' ').replace(/\s+/g, ' ').trim()
  const sentences = cleaned.split(/(?<=[\.\?\!])\s+/).map((s) => s.trim()).filter(Boolean)

  // Select up to 3 strongest sentences preferring those with numbers, named entities, or early placement
  const scored = sentences.map((s, i) => {
    let score = 1 / (i + 1)
    if (/[0-9]%|\b\d[\d,]*(?:\.\d+)?\b/.test(s)) score += 1.2
    if (/[A-Z][a-z]+ [A-Z][a-z]+/.test(s)) score += 0.4
    if (/\b(announces?|launches?|approves?|pledges?|expects?)\b/i.test(s)) score += 0.5
    return { s, i, score }
  })

  scored.sort((a, b) => b.score - a.score)
  const top = scored.slice(0, Math.min(3, scored.length)).sort((a, b) => a.i - b.i).map((x) => x.s)

  // Shorten and polish bullets to ~110 chars
  const bullets = top.map((s) => {
    let b = s.replace(/\s+/g, ' ').trim()
    if (b.length > 110) b = b.slice(0, 107).trim() + '...'
    // remove leading conjunctions
    b = b.replace(/^(And|But|However)\s+/i, '')
    // ensure no trailing fragments
    if (!/[\.\?\!]$/.test(b)) b = b.replace(/[,;:]?\s*$/, '.')
    return b
  })

  const highlights = []
  const nums = cleaned.match(/\b\d{1,3}%|\b\d[\d,]*(?:\.\d+)?\b/g)
  if (nums && nums.length) highlights.push(nums.slice(0, 2).join(' • '))
  if (!highlights.length && top[0]) highlights.push(top[0].slice(0, 120))

  const keyFacts = sentences.slice(0, 4).map((s) => (s.length > 120 ? s.slice(0, 117).trim() + '...' : s))

  return { summary: bullets, highlights, keyFacts, confidence: 'medium' }
}

function extractivePreprocess(text, { maxSentences = 6, maxChars = 2000 } = {}) {
  if (!text || typeof text !== 'string') return ''
  // normalize whitespace
  const normalized = text.replace(/\s+/g, ' ').trim()
  const sentences = normalized.split(/(?<=[\.\?\!])\s+/).map((s) => s.trim()).filter(Boolean)

  // score sentences: earlier sentences get small boost, presence of numbers/percentages is a strong signal
  const scored = sentences.map((s, idx) => {
    let score = 1 / (idx + 1)
    if (/[0-9]%|\b\d[\d,]*(?:\.\d+)?\b/.test(s)) score += 1.5
    if (s.length > 80) score += 0.3
    if (/[A-Z][a-z]+ [A-Z][a-z]+/.test(s)) score += 0.2 // possible named entity
    return { s, idx, score }
  })

  scored.sort((a, b) => b.score - a.score)
  const top = scored.slice(0, Math.max(3, Math.min(maxSentences, scored.length))).sort((a, b) => a.idx - b.idx).map((x) => x.s)

  let out = top.join(' ')
  if (out.length > maxChars) out = out.slice(0, maxChars - 3) + '...'
  return out
}

app.post('/api/summarize', async (req, res) => {
  const { prompt } = req.body
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required.' })
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key is missing on the server.' })
    }

    const candidateUrls = buildGeminiUrls(GEMINI_API_URL)
    const headers = {
      'Content-Type': 'application/json'
    }

    const isApiKey = typeof apiKey === 'string' && (apiKey.startsWith('AIza') || apiKey.startsWith('key=') || apiKey.includes('AIza'))
    if (!isApiKey) {
      headers.Authorization = `Bearer ${apiKey}`
    }

    let lastError
    let lastPayload

    for (const url of candidateUrls) {
      const requestUrl = url.toString()
      const outboundUrl = new URL(requestUrl)
      if (isApiKey) {
        outboundUrl.searchParams.set('key', apiKey)
      }

      // Preprocess the input to extract the most relevant sentences and keep prompt compact
      const prepped = extractivePreprocess(prompt, { maxSentences: 6, maxChars: 2000 })
      const promptBody = buildSummarizePrompt(prepped)
      const requestBody = buildGeminiRequestBody(outboundUrl, promptBody)
      console.log('Sending Gemini request to', outboundUrl.toString())
      const response = await fetch(outboundUrl.toString(), {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody)
      })

      const text = await response.text().catch(() => '')
      let payload = null
      try {
        payload = text ? JSON.parse(text) : null
      } catch (parseError) {
        console.error('Gemini response parse failed', parseError.message, text)
      }

      if (response.ok) {
        lastPayload = payload
        const rawText = text || extractText(payload)

        // Try to parse a structured JSON summary from the model output
        const structured = tryParseJsonFromText(rawText)
        if (structured) {
          const bullets = Array.isArray(structured.bullets) ? structured.bullets : []
          const highlights = Array.isArray(structured.highlights) ? structured.highlights : []
          const keyFacts = Array.isArray(structured.key_facts || structured.keyFacts) ? (structured.key_facts || structured.keyFacts) : (structured.keyFacts ? structured.keyFacts : [])
          const confidence = structured.confidence || 'medium'
          return res.json({ summary: bullets, highlights, keyFacts, confidence, rawText, payload, structured })
        }

        // Fallback: simple line-based bullets
        const summary = rawText
          .split(/\r?\n/)
          .map((line) => line.replace(/^[\-\*\u2022\s]+/, '').trim())
          .filter(Boolean)
          .slice(0, 3)

        return res.json({ summary, rawText, payload })
      }

      console.warn('Gemini request failed', outboundUrl.toString(), response.status, text)
      lastError = payload?.error?.message || payload?.error || `Gemini API request failed with status ${response.status}.`
      lastPayload = payload
      if (response.status !== 404 && response.status !== 400) {
        break
      }
    }

    // If external model failed, return a local heuristic summary so the UX remains functional
    console.warn('Gemini calls failed, returning local heuristic summary:', lastError)
    const fallback = buildLocalStructuredSummary(prompt)
    return res.json({ ...fallback, rawText: prompt, payload: lastPayload, note: 'local-fallback' })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error while summarizing.' })
  }
})

// Server-side proxy for GNews to keep API key secret and avoid exposing it in the client
app.get('/api/news', async (req, res) => {
  try {
    const apiKey = process.env.GNEWS_API_KEY || process.env.VITE_GNEWS_API_KEY
    if (!apiKey) return res.status(500).json({ error: 'GNews API key is missing on the server.' })

    const { q, country = 'us', category, max = 18, lang } = req.query

    const params = new URLSearchParams()
    if (lang) params.set('lang', lang)
    if (country) params.set('country', country)
    params.set('max', String(max))
    params.set('apikey', apiKey)

    let url
    if (category) {
      params.set('category', category)
      url = `${GNEWS_API_BASE}/top-headlines?${params.toString()}`
    } else if (q) {
      params.set('q', q)
      url = `${GNEWS_API_BASE}/search?${params.toString()}`
    } else {
      params.set('category', 'general')
      url = `${GNEWS_API_BASE}/top-headlines?${params.toString()}`
    }

    const response = await fetch(url)
    const text = await response.text().catch(() => '')
    let data = null
    try {
      data = text ? JSON.parse(text) : null
    } catch (e) {
      // fallthrough
    }

    if (!response.ok) {
      return res.status(response.status).json({ error: data?.message || text || 'GNews fetch failed' })
    }

    return res.json(data)
  } catch (err) {
    console.error('News proxy error', err)
    return res.status(500).json({ error: err.message || 'Server error fetching news.' })
  }
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Unexpected server error.' })
})

async function startServer() {
  try {
    await connectToDatabase()
  } catch (err) {
    console.error('MongoDB connection failed:', err.message)
  }

  for (const attemptPort of PORT_FALLBACKS) {
    try {
      await new Promise((resolve, reject) => {
        const server = app.listen(attemptPort, () => {
          console.log(`Backend listening on http://localhost:${attemptPort}`)
          resolve()
        })
        server.on('error', (error) => reject(error))
      })
      return
    } catch (err) {
      if (err.code === 'EADDRINUSE') {
        console.warn(`Port ${attemptPort} is in use, trying next port...`)
        continue
      }
      console.error('Server startup failed:', err.message)
      process.exit(1)
    }
  }

  console.error('Unable to start backend: no available ports found.')
  process.exit(1)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer()
}

export default app
