export default function FeatureCard({ title, value, description, icon }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <div>
        <p className="feature-label">{title}</p>
        <h3>{value}</h3>
        <p className="feature-description">{description}</p>
      </div>
    </div>
  )
}
