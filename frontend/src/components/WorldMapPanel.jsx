import { useEffect, useMemo, useState } from 'react'
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps'
import { COUNTRIES } from './CountrySelector'

const GEO_URL = 'https://unpkg.com/world-atlas@2/countries-110m.json'

const REGION_CONFIG = [
  { id: 'global', label: 'Global', icon: '🌐', description: 'Worldwide coverage', countries: ['us', 'gb', 'in', 'au'] },
  { id: 'americas', label: 'Americas', icon: '🌎', description: 'North and South America', countries: ['us', 'ca', 'br', 'mx'] },
  { id: 'europe', label: 'Europe', icon: '🇪🇺', description: 'Major European markets', countries: ['gb', 'de', 'fr', 'it'] },
  { id: 'middle-east', label: 'Middle East', icon: '🕌', description: 'Regional focus', countries: ['sa', 'ae', 'il', 'tr'] },
  { id: 'africa', label: 'Africa', icon: '🌍', description: 'Fast-growing stories', countries: ['eg', 'za', 'ng', 'ke'] },
  { id: 'asia', label: 'Asia', icon: '🏯', description: 'High-impact headlines', countries: ['in', 'jp', 'cn', 'sg'] },
  { id: 'oceania', label: 'Oceania', icon: '🌊', description: 'Pacific perspective', countries: ['au', 'nz', 'sg'] }
]

const REGION_LOOKUP = {
  Americas: 'americas',
  Europe: 'europe',
  'Middle East': 'middle-east',
  Africa: 'africa',
  Asia: 'asia',
  Oceania: 'oceania'
}

export default function WorldMapPanel({ country, headline, onCountrySelect }) {
  const [mapSize, setMapSize] = useState({ width: 620, height: 290 })
  const selected = COUNTRIES.find((item) => item.code === country) || COUNTRIES[0]
  const activeRegionId = selected?.region ? REGION_LOOKUP[selected.region] || 'global' : 'global'
  const activeRegion = REGION_CONFIG.find((item) => item.id === activeRegionId) || REGION_CONFIG[0]
  const regionCountries = activeRegion.countries
    .map((code) => COUNTRIES.find((item) => item.code === code))
    .filter(Boolean)

  const supportedCodes = useMemo(() => new Set(COUNTRIES.map((item) => item.code.toUpperCase())), [])
  const displayName = selected ? `${selected.flag} ${selected.label}` : 'Global'
  const effectiveHeadline = headline || `Browse ${activeRegion.label.toLowerCase()} stories with a single tap.`

  useEffect(() => {
    const updateSize = () => {
      if (typeof window === 'undefined') return
      const viewportWidth = window.innerWidth
      if (viewportWidth < 640) {
        setMapSize({ width: Math.max(280, viewportWidth - 52), height: Math.max(200, Math.round((viewportWidth - 52) * 0.5)) })
      } else if (viewportWidth < 960) {
        setMapSize({ width: Math.min(500, viewportWidth - 80), height: 260 })
      } else {
        setMapSize({ width: 620, height: 290 })
      }
    }

    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  const handleCountryClick = (geo) => {
    const code = geo.properties.ISO_A2?.toLowerCase()
    if (!code) return
    const matched = COUNTRIES.find((item) => item.code === code)
    if (matched) {
      onCountrySelect(matched.code)
    }
  }

  return (
    <section className="world-map-panel">
      <div className="world-map-header">
        <div>
          <span className="eyebrow">Live world map</span>
          <h3>Click a country to switch the feed</h3>
        </div>
        <div className="country-chip">{displayName}</div>
      </div>

      <div className="world-map-two-column">
        <div className="world-map-card">
          <div className="world-map-visual" aria-label="Interactive world map">
            <div className="map-glow" />
            <ComposableMap projectionConfig={{ scale: 110 }} width={mapSize.width} height={mapSize.height} className="world-map-svg">
              <ZoomableGroup center={[0, 20]} zoom={1.05}>
                <Geographies geography={GEO_URL}>
                  {({ geographies }) =>
                    geographies.map((geo) => {
                      const code = geo.properties.ISO_A2?.toLowerCase()
                      const isSelected = code === country
                      const isSupported = supportedCodes.has(code?.toUpperCase())

                      return (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          onClick={() => handleCountryClick(geo)}
                          className={`country-geo ${isSupported ? 'supported' : 'unsupported'} ${isSelected ? 'active' : ''}`}
                          style={{
                            default: {
                              outline: 'none'
                            },
                            hover: {
                              fill: '#60a5fa',
                              outline: 'none',
                              cursor: 'pointer'
                            },
                            pressed: {
                              outline: 'none'
                            }
                          }}
                        />
                      )
                    })
                  }
                </Geographies>
              </ZoomableGroup>
            </ComposableMap>
          </div>
        </div>

        <div className="world-map-card compact-region-card">
          <div className="region-spotlight">
            <div>
              <span className="region-spotlight-label">Region focus</span>
              <strong>{activeRegion.label}</strong>
              <p>{activeRegion.description}</p>
            </div>
            <div className="region-spotlight-badge">{displayName}</div>
          </div>

          <div className="world-region-grid">
            {REGION_CONFIG.map((region) => (
              <button
                key={region.id}
                type="button"
                className={`world-region-pill ${activeRegion.id === region.id ? 'active' : ''}`}
                onClick={() => onCountrySelect(region.countries[0])}
              >
                <span>{region.icon}</span>
                <span>{region.label}</span>
              </button>
            ))}
          </div>

          <div className="world-country-row">
            {regionCountries.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`world-country-chip ${country === item.code ? 'active' : ''}`}
                onClick={() => onCountrySelect(item.code)}
              >
                <span>{item.flag}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="world-map-body">
        <p>Top headline from this selection:</p>
        <strong>{effectiveHeadline}</strong>
      </div>
    </section>
  )
}
