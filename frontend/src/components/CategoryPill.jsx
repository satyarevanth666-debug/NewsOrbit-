export default function CategoryPill({ label, active, onClick, categoryKey }) {
  return (
    <button
      className={`category-pill category-${categoryKey ?? ''} ${active ? 'active' : ''}`}
      type="button"
      onClick={onClick}
    >
      {label}
    </button>
  )
}
