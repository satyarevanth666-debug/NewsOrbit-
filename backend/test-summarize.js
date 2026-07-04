(async () => {
  try {
    const res = await fetch('http://localhost:5000/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Test fallback summary: company X announced growth of 20% in Q2 and will expand into new markets.' })
    })
    console.log('status', res.status)
    const text = await res.text()
    console.log(text)
  } catch (e) {
    console.error('error', e.message)
  }
})()
