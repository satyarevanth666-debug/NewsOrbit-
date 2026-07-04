export const COUNTRIES = [
  // Americas
  { code: 'us', label: 'United States', flag: '🇺🇸', region: 'Americas', coordinates: [-97, 39] },
  { code: 'ca', label: 'Canada', flag: '🇨🇦', region: 'Americas', coordinates: [-102, 56] },
  { code: 'mx', label: 'Mexico', flag: '🇲🇽', region: 'Americas', coordinates: [-102, 23] },
  { code: 'br', label: 'Brazil', flag: '🇧🇷', region: 'Americas', coordinates: [-51, -10] },
  { code: 'ar', label: 'Argentina', flag: '🇦🇷', region: 'Americas', coordinates: [-64, -38] },
  { code: 'cl', label: 'Chile', flag: '🇨🇱', region: 'Americas', coordinates: [-71, -30] },
  { code: 'co', label: 'Colombia', flag: '🇨🇴', region: 'Americas', coordinates: [-74, 4] },
  
  // Europe
  { code: 'gb', label: 'United Kingdom', flag: '🇬🇧', region: 'Europe', coordinates: [-1.5, 54] },
  { code: 'de', label: 'Germany', flag: '🇩🇪', region: 'Europe', coordinates: [10, 51] },
  { code: 'fr', label: 'France', flag: '🇫🇷', region: 'Europe', coordinates: [2, 46] },
  { code: 'it', label: 'Italy', flag: '🇮🇹', region: 'Europe', coordinates: [12, 43] },
  { code: 'es', label: 'Spain', flag: '🇪🇸', region: 'Europe', coordinates: [-3, 40] },
  { code: 'nl', label: 'Netherlands', flag: '🇳🇱', region: 'Europe', coordinates: [5, 52] },
  { code: 'be', label: 'Belgium', flag: '🇧🇪', region: 'Europe', coordinates: [4.5, 50.5] },
  { code: 'se', label: 'Sweden', flag: '🇸🇪', region: 'Europe', coordinates: [15, 60] },
  { code: 'ch', label: 'Switzerland', flag: '🇨🇭', region: 'Europe', coordinates: [8, 47] },
  { code: 'at', label: 'Austria', flag: '🇦🇹', region: 'Europe', coordinates: [14, 48] },
  { code: 'pl', label: 'Poland', flag: '🇵🇱', region: 'Europe', coordinates: [19, 52] },
  { code: 'ru', label: 'Russia', flag: '🇷🇺', region: 'Europe', coordinates: [105, 61] },
  { code: 'ua', label: 'Ukraine', flag: '🇺🇦', region: 'Europe', coordinates: [32, 49] },
  { code: 'gr', label: 'Greece', flag: '🇬🇷', region: 'Europe', coordinates: [22, 39] },
  { code: 'pt', label: 'Portugal', flag: '🇵🇹', region: 'Europe', coordinates: [-8, 40] },
  
  // Middle East & Africa
  { code: 'sa', label: 'Saudi Arabia', flag: '🇸🇦', region: 'Middle East', coordinates: [45, 24] },
  { code: 'ae', label: 'UAE', flag: '🇦🇪', region: 'Middle East', coordinates: [54, 24] },
  { code: 'il', label: 'Israel', flag: '🇮🇱', region: 'Middle East', coordinates: [35, 31] },
  { code: 'tr', label: 'Turkey', flag: '🇹🇷', region: 'Middle East', coordinates: [35, 39] },
  { code: 'eg', label: 'Egypt', flag: '🇪🇬', region: 'Africa', coordinates: [30, 26] },
  { code: 'za', label: 'South Africa', flag: '🇿🇦', region: 'Africa', coordinates: [24, -29] },
  { code: 'ng', label: 'Nigeria', flag: '🇳🇬', region: 'Africa', coordinates: [8, 9] },
  { code: 'ke', label: 'Kenya', flag: '🇰🇪', region: 'Africa', coordinates: [37, -1] },
  
  // Asia-Pacific
  { code: 'in', label: 'India', flag: '🇮🇳', region: 'Asia', coordinates: [78, 21] },
  { code: 'jp', label: 'Japan', flag: '🇯🇵', region: 'Asia', coordinates: [138, 36] },
  { code: 'cn', label: 'China', flag: '🇨🇳', region: 'Asia', coordinates: [105, 35] },
  { code: 'sg', label: 'Singapore', flag: '🇸🇬', region: 'Asia', coordinates: [104, 1] },
  { code: 'my', label: 'Malaysia', flag: '🇲🇾', region: 'Asia', coordinates: [102, 4] },
  { code: 'id', label: 'Indonesia', flag: '🇮🇩', region: 'Asia', coordinates: [113, -2] },
  { code: 'th', label: 'Thailand', flag: '🇹🇭', region: 'Asia', coordinates: [101, 15] },
  { code: 'ph', label: 'Philippines', flag: '🇵🇭', region: 'Asia', coordinates: [122, 12] },
  { code: 'vn', label: 'Vietnam', flag: '🇻🇳', region: 'Asia', coordinates: [106, 16] },
  { code: 'pk', label: 'Pakistan', flag: '🇵🇰', region: 'Asia', coordinates: [69, 30] },
  { code: 'kr', label: 'South Korea', flag: '🇰🇷', region: 'Asia', coordinates: [127, 37] },
  { code: 'tw', label: 'Taiwan', flag: '🇹🇼', region: 'Asia', coordinates: [121, 23] },
  { code: 'au', label: 'Australia', flag: '🇦🇺', region: 'Oceania', coordinates: [134, -25] },
  { code: 'nz', label: 'New Zealand', flag: '🇳🇿', region: 'Oceania', coordinates: [175, -40] },
  { code: 'hk', label: 'Hong Kong', flag: '🇭🇰', region: 'Asia', coordinates: [114, 22] }
]

import { useState } from 'react'

export default function CountrySelector({ country, onChange }) {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredCountries = COUNTRIES.filter((item) =>
    item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.region.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="country-selector-card">
      <div className="country-selector-header">
        <span className="eyebrow">Country</span>
        <strong>News by region</strong>
      </div>
      
      <div className="country-search-box">
        <input
          type="text"
          placeholder="Search countries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="country-search-input"
          aria-label="Search countries"
        />
        {searchTerm && (
          <button
            type="button"
            className="country-search-clear"
            onClick={() => setSearchTerm('')}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="country-grid">
        {filteredCountries.length > 0 ? (
          filteredCountries.map((item) => (
            <button
              key={item.code}
              type="button"
              className={`country-pill ${country === item.code ? 'active' : ''}`}
              onClick={() => onChange(item.code)}
              title={`${item.label} (${item.region})`}
            >
              <span className="country-pill-flag">{item.flag}</span>
              <span>{item.label}</span>
            </button>
          ))
        ) : (
          <div className="country-no-results">No countries found</div>
        )}
      </div>
    </div>
  )
}
