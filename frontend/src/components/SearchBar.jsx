export default function SearchBar({ value, onChange, onSubmit, recentSearches, onSelectRecentSearch }) {
  return (
    <div className="search-panel-wrap">
      <form
        className="search-panel"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <input
          type="text"
          placeholder="Search top news..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Search news"
          autoComplete="off"
          inputMode="search"
        />
        <button type="submit" className="button primary">
          Search
        </button>
      </form>

      {recentSearches?.length ? (
        <div className="recent-search-chips">
          {recentSearches.map((item) => (
            <button key={item} type="button" className="recent-search-chip" onClick={() => onSelectRecentSearch(item)}>
              {item}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
