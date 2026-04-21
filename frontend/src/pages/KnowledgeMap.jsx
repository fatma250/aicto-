import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { FaMapMarkerAlt, FaChartBar, FaTrophy } from 'react-icons/fa'

const arabCountries = [
  { name: 'United Arab Emirates', lat: 24.7136, lng: 55.2708, projects: 45 },
  { name: 'Saudi Arabia', lat: 24.7136, lng: 46.6753, projects: 62 },
  { name: 'Egypt', lat: 30.0444, lng: 31.2357, projects: 78 },
  { name: 'Morocco', lat: 33.5731, lng: -7.5898, projects: 35 },
  { name: 'Qatar', lat: 25.3548, lng: 51.1839, projects: 28 },
  { name: 'Kuwait', lat: 29.3759, lng: 47.9774, projects: 18 },
  { name: 'Jordan', lat: 31.9632, lng: 35.9304, projects: 22 },
  { name: 'Tunisia', lat: 36.8065, lng: 10.1815, projects: 30 },
  { name: 'Algeria', lat: 36.7378, lng: 3.0864, projects: 25 },
  { name: 'Oman', lat: 23.5880, lng: 58.3829, projects: 15 },
  { name: 'Bahrain', lat: 26.0667, lng: 50.5577, projects: 12 },
  { name: 'Lebanon', lat: 33.8886, lng: 35.4955, projects: 20 },
  { name: 'Iraq', lat: 33.3152, lng: 44.3661, projects: 16 },
  { name: 'Libya', lat: 32.8872, lng: 13.1913, projects: 8 },
  { name: 'Syria', lat: 33.5138, lng: 36.2765, projects: 10 },
  { name: 'Palestine', lat: 31.9426, lng: 35.2049, projects: 14 },
  { name: 'Yemen', lat: 15.3525, lng: 44.2077, projects: 6 },
  { name: 'Mauritania', lat: 18.0793, lng: -15.9758, projects: 5 },
  { name: 'Sudan', lat: 15.5657, lng: 32.5335, projects: 12 },
  { name: 'Somalia', lat: 2.0469, lng: 45.3182, projects: 4 },
  { name: 'Djibouti', lat: 11.5721, lng: 43.1456, projects: 3 },
  { name: 'Comoros', lat: -11.6455, lng: 43.3593, projects: 2 }
]

const createCustomIcon = (projects) => {
  const color = projects > 50 ? '#2563eb' : projects > 25 ? '#f59e0b' : '#059669'
  const size = Math.max(24, Math.min(50, 20 + projects))
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 11px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      border: 3px solid white;
    ">${projects}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  })
}

function KnowledgeMap() {
  const mapRef = useRef(null)
  const centerPosition = [25.0, 45.0]

  const sortedCountries = [...arabCountries].sort((a, b) => b.projects - a.projects)

  return (
    <div className="knowledge-map">
      <section className="page-hero">
        <div className="page-hero-bg"></div>
        <div className="container">
          <div className="page-hero-content">
            <h1>Interactive Knowledge Map</h1>
            <p>Explore AI activity and initiatives across the Arab region</p>
          </div>
        </div>
      </section>

      <section className="map-content section">
        <div className="container">
          <div className="map-layout">
            <div className="map-main">
              <div className="map-container">
                <MapContainer
                  center={centerPosition}
                  zoom={4}
                  style={{ height: '100%', width: '100%' }}
                  ref={mapRef}
                  className="leaflet-map"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {arabCountries.map((country, index) => (
                    <Marker
                      key={index}
                      position={[country.lat, country.lng]}
                      icon={createCustomIcon(country.projects)}
                    >
                      <Popup>
                        <div className="popup-content">
                          <h4>{country.name}</h4>
                          <p><strong>{country.projects}</strong> AI projects</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </div>

            <div className="map-sidebar">
              <div className="sidebar-card stats-card">
                <div className="sidebar-header">
                  <FaChartBar />
                  <h3>Regional Overview</h3>
                </div>
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-number">22</span>
                    <span className="stat-label">Countries</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-number">475</span>
                    <span className="stat-label">Total Projects</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-number">150+</span>
                    <span className="stat-label">Stakeholders</span>
                  </div>
                </div>
              </div>

              <div className="sidebar-card ranking-card">
                <div className="sidebar-header">
                  <FaTrophy />
                  <h3>Top Countries</h3>
                </div>
                <div className="ranking-list">
                  {sortedCountries.slice(0, 8).map((country, index) => (
                    <div key={index} className="ranking-item">
                      <span className="rank" style={{
                        background: index === 0 ? '#f59e0b' : index === 1 ? '#9ca3af' : index === 2 ? '#d97706' : 'var(--gray-200)',
                        color: index < 3 ? 'white' : 'var(--gray-600)'
                      }}>
                        {index + 1}
                      </span>
                      <div className="rank-info">
                        <span className="rank-name">{country.name}</span>
                        <div className="rank-bar">
                          <div className="rank-progress" style={{
                            width: `${(country.projects / sortedCountries[0].projects) * 100}%`,
                            background: index === 0 ? '#2563eb' : index === 1 ? '#059669' : '#7c3aed'
                          }}></div>
                        </div>
                      </div>
                      <span className="rank-count">{country.projects}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="legend-section">
            <h3>Activity Level</h3>
            <div className="legend-items">
              <div className="legend-item">
                <span className="legend-dot high"></span>
                <span>High (50+ projects)</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot medium"></span>
                <span>Medium (25-50 projects)</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot low"></span>
                <span>Low (&lt;25 projects)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .page-hero {
          position: relative;
          padding: 80px 0;
          background: var(--gray-900);
          overflow: hidden;
        }
        .page-hero-bg {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 60% 80% at 50% 100%, rgba(5, 150, 105, 0.2), transparent);
        }
        .page-hero-content {
          position: relative;
          z-index: 1;
          text-align: center;
        }
        .page-hero h1 {
          font-size: 3rem;
          font-weight: 800;
          color: white;
          margin-bottom: 16px;
        }
        .page-hero p {
          font-size: 1.2rem;
          color: var(--gray-400);
          max-width: 600px;
          margin: 0 auto;
        }

        .map-content {
          margin-top: -40px;
          padding-bottom: 80px;
        }
        .map-layout {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 24px;
        }
        .map-main {
          background: var(--white);
          border-radius: 24px;
          overflow: hidden;
          box-shadow: var(--shadow-lg);
        }
        .map-container {
          height: 600px;
        }
        .leaflet-map {
          border-radius: 24px;
        }
        .map-sidebar {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .sidebar-card {
          background: var(--white);
          border-radius: 20px;
          padding: 24px;
          box-shadow: var(--shadow);
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--gray-100);
          color: var(--primary-color);
        }
        .sidebar-header h3 {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--gray-800);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .stat-item {
          text-align: center;
          padding: 16px;
          background: var(--gray-50);
          border-radius: 12px;
        }
        .stat-number {
          display: block;
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--primary-color);
        }
        .stat-label {
          font-size: 0.8rem;
          color: var(--gray-500);
          font-weight: 500;
        }
        .ranking-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .ranking-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .rank {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .rank-info {
          flex: 1;
          min-width: 0;
        }
        .rank-name {
          display: block;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--gray-700);
          margin-bottom: 6px;
        }
        .rank-bar {
          height: 6px;
          background: var(--gray-100);
          border-radius: 3px;
          overflow: hidden;
        }
        .rank-progress {
          height: 100%;
          border-radius: 3px;
          transition: width 0.5s ease;
        }
        .rank-count {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--gray-600);
          flex-shrink: 0;
        }
        .legend-section {
          margin-top: 40px;
          padding: 24px;
          background: var(--white);
          border-radius: 16px;
          box-shadow: var(--shadow);
          display: flex;
          align-items: center;
          gap: 32px;
        }
        .legend-section h3 {
          font-size: 1rem;
          font-weight: 700;
          color: var(--gray-700);
          white-space: nowrap;
        }
        .legend-items {
          display: flex;
          gap: 32px;
          flex-wrap: wrap;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.9rem;
          color: var(--gray-600);
        }
        .legend-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
        }
        .legend-dot.high { background: #2563eb; }
        .legend-dot.medium { background: #f59e0b; }
        .legend-dot.low { background: #059669; }
        .popup-content h4 {
          margin-bottom: 8px;
          color: var(--gray-900);
        }
        .popup-content p {
          color: var(--gray-600);
        }

        @media (max-width: 1024px) {
          .map-layout {
            grid-template-columns: 1fr;
          }
          .map-sidebar {
            flex-direction: row;
          }
          .sidebar-card {
            flex: 1;
          }
        }
        @media (max-width: 768px) {
          .page-hero h1 {
            font-size: 2.25rem;
          }
          .map-sidebar {
            flex-direction: column;
          }
          .map-container {
            height: 450px;
          }
          .legend-section {
            flex-direction: column;
            gap: 16px;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  )
}

export default KnowledgeMap