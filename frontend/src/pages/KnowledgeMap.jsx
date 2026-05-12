import { useState, useEffect } from 'react'
import { MapContainer, GeoJSON, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { FaGlobeAmericas, FaRocket, FaChartBar, FaArrowRight, FaTimes } from 'react-icons/fa'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import L from 'leaflet'

const API_BASE = 'http://localhost:8000'

// Color scale for choropleth
const getMapColor = (count) => {
  if (count === 0) return '#f1f5f9'
  if (count <= 2) return '#bfdbfe'
  if (count <= 4) return '#3b82f6'
  return '#1e3a8a'
}

function KnowledgeMap() {
  const [geoData, setGeoData] = useState(null)
  const [mapData, setMapData] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [hoveredCountry, setHoveredCountry] = useState(null)

  useEffect(() => {
    // Load GeoJSON and Stats in parallel
    Promise.all([
      fetch('https://raw.githubusercontent.com/datasets/geo-boundaries-world-110m/master/countries.geojson').then(r => r.json()),
      fetch(`${API_BASE}/api/analytics/map-data`).then(r => r.json())
    ]).then(([geo, stats]) => {
      setGeoData(geo)
      setMapData(stats)
      setLoading(false)
    }).catch(err => {
      console.error('Error loading data:', err)
      setLoading(false)
    })
  }, [])

  const arabCountryNames = mapData.map(d => d.country.toLowerCase())
  
  const getCountryStats = (name) => {
    return mapData.find(d => d.country.toLowerCase() === name.toLowerCase())
  }

  const geojsonStyle = (feature) => {
    const name = feature.properties.NAME || feature.properties.name
    const stats = getCountryStats(name)
    const isArab = arabCountryNames.includes(name.toLowerCase())

    return {
      fillColor: isArab ? getMapColor(stats?.project_count || 0) : '#f8fafc',
      fillOpacity: isArab ? 0.85 : 0.4,
      color: 'transparent',
      weight: 0,
    }
  }

  const onEachFeature = (feature, layer) => {
    const name = feature.properties.NAME || feature.properties.name
    const stats = getCountryStats(name)
    const isArab = arabCountryNames.includes(name.toLowerCase())

    if (isArab) {
      layer.on({
        mouseover: (e) => {
          const l = e.target
          l.setStyle({ fillOpacity: 1, fillColor: '#2563eb' })
          setHoveredCountry({ name, count: stats?.project_count || 0 })
        },
        mouseout: (e) => {
          const l = e.target
          l.setStyle({ fillOpacity: 0.85, fillColor: getMapColor(stats?.project_count || 0) })
          setHoveredCountry(null)
        },
        click: () => {
          setSelectedCountry(stats)
        }
      })
    }
  }

  if (loading) return (
    <div className="map-loading-screen">
      <div className="spinner"></div>
      <p>Loading Interactive Regional Data...</p>
      <style>{`
        .map-loading-screen { height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fff; gap: 20px; font-family: 'Inter', sans-serif; }
        .spinner { width: 50px; height: 50px; border: 5px solid #f3f3f3; border-top: 5px solid #2563eb; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )

  return (
    <div className="interactive-map-page">
      <div className="map-container-wrapper">
        {/* Centered Floating Header */}
        <div className="map-floating-header">
          <div className="badge">Ecosystem Heatmap</div>
          <h1>Arab AI Activity <span className="text-primary">Map</span></h1>
          <p>Hover over a country to see initiatives, click for detailed report.</p>
        </div>

        <MapContainer
          center={[24, 35]}
          zoom={4}
          className="main-leaflet-map"
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', background: '#f8fafc' }}
        >
          {geoData && (
            <GeoJSON 
              data={geoData} 
              style={geojsonStyle} 
              onEachFeature={onEachFeature}
            />
          )}
        </MapContainer>

        {/* Hover Tooltip - Follows Mouse/Static Top */}
        {hoveredCountry && (
          <div className="map-hover-tooltip">
            <div className="tooltip-content">
              <strong>{hoveredCountry.name}</strong>
              <span className="tooltip-divider">|</span>
              <span className="tooltip-val">{hoveredCountry.count} Projects</span>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="map-legend">
          <h4>Activity Intensity</h4>
          <div className="legend-items">
            <div className="legend-item"><span className="dot" style={{ background: '#f1f5f9' }}></span> 0 projects</div>
            <div className="legend-item"><span className="dot" style={{ background: '#bfdbfe' }}></span> 1-2 projects</div>
            <div className="legend-item"><span className="dot" style={{ background: '#3b82f6' }}></span> 3-4 projects</div>
            <div className="legend-item"><span className="dot" style={{ background: '#1e3a8a' }}></span> 5+ projects</div>
          </div>
        </div>
      </div>

      {/* Country Detail Panel - Absolute Overlay */}
      <div className={`country-panel ${selectedCountry ? 'open' : ''}`}>
        {selectedCountry && (
          <div className="panel-content">
            <button className="close-panel" onClick={() => setSelectedCountry(null)}>
              <FaTimes />
            </button>

            <header className="panel-header">
              <div className="header-main">
                <FaGlobeAmericas className="globe-icon" />
                <h2>{selectedCountry.country}</h2>
              </div>
              <p className="panel-subtitle">Regional AI Intelligence Report</p>
            </header>

            <div className="panel-stats-grid">
              <div className="panel-stat">
                <span className="label">Projects</span>
                <span className="value">{selectedCountry.project_count}</span>
              </div>
              <div className="panel-stat">
                <span className="label">Stakeholders</span>
                <span className="value">{selectedCountry.stakeholder_count}</span>
              </div>
            </div>

            <div className="panel-section">
              <h3><FaRocket /> Project Status</h3>
              <div className="mini-chart-box">
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Ongoing', value: selectedCountry.ongoing_projects },
                        { name: 'Completed', value: selectedCountry.completed_projects }
                      ]}
                      cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={5} dataKey="value"
                    >
                      <Cell fill="#f59e0b" />
                      <Cell fill="#10b981" />
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mini-legend">
                  <div className="ml-item"><span className="d" style={{ background: '#f59e0b' }}></span> Ongoing ({selectedCountry.ongoing_projects})</div>
                  <div className="ml-item"><span className="d" style={{ background: '#10b981' }}></span> Completed ({selectedCountry.completed_projects})</div>
                </div>
              </div>
            </div>

            <div className="panel-section">
              <h3><FaChartBar /> Sector Breakdown</h3>
              <div className="mini-chart-box">
                {selectedCountry.sector_distribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={selectedCountry.sector_distribution} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis dataKey="sector" type="category" width={100} fontSize={10} stroke="#64748b" />
                      <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
                      <RechartsTooltip />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="no-data-msg">No sector data available.</p>
                )}
              </div>
            </div>

            <div className="panel-info-list">
              <div className="info-item">
                <span className="il">Top Sector</span>
                <span className="iv">{selectedCountry.top_sector || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="il">Dominant Tech</span>
                <span className="iv">{selectedCountry.top_ai_technology || 'N/A'}</span>
              </div>
            </div>

            <Link to={`/projects?country=${encodeURIComponent(selectedCountry.country)}`} className="view-projects-btn">
              Explore All Projects <FaArrowRight />
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .interactive-map-page { height: 100vh; width: 100%; position: relative; overflow: hidden; font-family: 'Inter', sans-serif; background: #f8fafc; }
        
        .map-container-wrapper { width: 100%; height: 100%; position: relative; }
        
        .map-floating-header { 
          position: absolute; 
          top: 30px; 
          left: 50%; 
          transform: translateX(-50%); 
          z-index: 1000; 
          text-align: center;
          width: 100%;
          pointer-events: none; 
        }
        .map-floating-header .badge { display: inline-block; padding: 4px 12px; background: rgba(37, 99, 235, 0.1); backdrop-filter: blur(4px); color: #2563eb; border-radius: 100px; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-bottom: 8px; border: 1px solid rgba(37, 99, 235, 0.2); }
        .map-floating-header h1 { font-size: 2.25rem; font-weight: 800; color: #0f172a; margin: 0 0 4px; letter-spacing: -1px; text-shadow: 0 2px 10px rgba(255,255,255,0.8); }
        .map-floating-header p { color: #64748b; font-size: 1rem; font-weight: 500; }
        .text-primary { color: #2563eb; }

        .map-hover-tooltip {
          position: absolute;
          top: 140px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 1000;
          pointer-events: none;
          animation: fadeIn 0.2s ease-out;
        }
        .tooltip-content {
          background: #0f172a;
          color: #fff;
          padding: 10px 20px;
          border-radius: 100px;
          font-size: 14px;
          font-weight: 600;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid rgba(255,255,255,0.1);
        }
        .tooltip-divider { opacity: 0.3; }
        .tooltip-val { color: #3b82f6; }

        @keyframes fadeIn { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }

        .map-legend { position: absolute; bottom: 30px; left: 30px; z-index: 1000; background: #fff; padding: 16px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); border: 1px solid #f1f5f9; }
        .map-legend h4 { margin: 0 0 12px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
        .legend-items { display: flex; flex-direction: column; gap: 8px; }
        .legend-item { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #1e293b; font-weight: 600; }
        .legend-item .dot { width: 12px; height: 12px; border-radius: 3px; }

        /* Side Panel */
        .country-panel { 
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 420px; 
          background: #fff; 
          box-shadow: -10px 0 30px rgba(0,0,0,0.05);
          transform: translateX(100%); 
          transition: 0.6s cubic-bezier(0.16, 1, 0.3, 1); 
          z-index: 2000; 
          overflow-y: auto; 
          border-left: 1px solid #f1f5f9;
        }
        .country-panel.open { transform: translateX(0); }

        .close-panel { position: absolute; top: 30px; right: 30px; background: #f8fafc; border: none; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #64748b; transition: 0.3s; }
        .close-panel:hover { background: #fee2e2; color: #ef4444; }

        .panel-content { padding: 40px; }
        .panel-header { margin-bottom: 32px; }
        .header-main { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
        .header-main h2 { font-size: 1.75rem; font-weight: 800; color: #0f172a; margin: 0; }
        .globe-icon { color: #2563eb; font-size: 1.5rem; }
        .panel-subtitle { color: #64748b; font-size: 0.9rem; font-weight: 500; }

        .panel-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 32px; }
        .panel-stat { background: #f8fafc; padding: 20px; border-radius: 16px; text-align: center; }
        .panel-stat .label { display: block; font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 700; margin-bottom: 4px; }
        .panel-stat .value { font-size: 1.5rem; font-weight: 800; color: #2563eb; }

        .panel-section { margin-bottom: 32px; }
        .panel-section h3 { font-size: 0.9rem; font-weight: 700; color: #0f172a; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
        .mini-chart-box { background: #fff; border: 1px solid #f1f5f9; border-radius: 16px; padding: 16px; min-height: 100px; display: flex; flex-direction: column; justify-content: center; }
        .no-data-msg { text-align: center; color: #94a3b8; font-size: 0.85rem; margin: 0; }

        .mini-legend { display: flex; justify-content: center; gap: 16px; margin-top: 12px; }
        .ml-item { font-size: 10px; font-weight: 700; color: #64728b; display: flex; align-items: center; gap: 4px; }
        .ml-item .d { width: 8px; height: 8px; border-radius: 50%; }

        .panel-info-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 32px; }
        .info-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f1f5f9; }
        .info-item .il { font-size: 0.85rem; color: #64748b; font-weight: 600; }
        .info-item .iv { font-size: 0.85rem; color: #0f172a; font-weight: 700; }

        .view-projects-btn { display: flex; align-items: center; justify-content: center; gap: 12px; width: 100%; padding: 16px; background: #0f172a; color: #fff; border-radius: 14px; font-weight: 700; text-decoration: none; transition: 0.3s; text-align: center; }
        .view-projects-btn:hover { background: #2563eb; transform: translateY(-2px); }

        @media (max-width: 768px) {
          .map-floating-header h1 { font-size: 1.5rem; }
          .country-panel { width: 100%; height: 75%; top: auto; transform: translateY(100%); border-left: none; border-top: 1px solid #f1f5f9; }
          .country-panel.open { transform: translateY(0); }
          .map-hover-tooltip { top: 110px; }
        }
      `}</style>
    </div>
  )
}

export default KnowledgeMap
