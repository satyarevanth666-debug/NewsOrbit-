export default function LoadingSkeleton() {
  return (
    <div className="skeleton-list">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-image" />
          <div className="skeleton-text">
            <div className="skeleton-line short" />
            <div className="skeleton-line medium" />
            <div className="skeleton-line" />
            <div className="skeleton-line smaller" />
          </div>
        </div>
      ))}
    </div>
  )
}
