export default function BreakingTicker({ headlines = [] }) {
  if (!headlines.length) {
    return null
  }

  return (
    <section className="breaking-ticker">
      <div className="ticker-label">Breaking</div>
      <div className="ticker-track">
        <div className="ticker-marquee">
          {headlines.map((headline, index) => (
            <span key={index} className="ticker-item">
              {headline}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
