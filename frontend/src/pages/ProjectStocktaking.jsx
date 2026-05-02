import { useState, useEffect } from 'react'
import { FaPlus, FaCheck, FaRocket, FaLightbulb, FaGlobeAmericas, FaMicrochip, FaHeart, FaCity, FaFilter, FaTimes } from 'react-icons/fa'

const API_BASE = 'http://localhost:8000'

const sectors = ['Health', 'EduTech', 'AgriTech', 'Finance', 'Transportation', 'Energy', 'Environment', 'Security']
const technologies = ['NLP', 'Computer Vision', 'Robotics', 'Machine Learning', 'Deep Learning', 'Speech Recognition']
const arabCountries = [
  'Algeria', 'Bahrain', 'Comoros', 'Djibouti', 'Egypt', 'Iraq',
  'Jordan', 'Kuwait', 'Lebanon', 'Libya', 'Mauritania', 'Morocco',
  'Oman', 'Palestine', 'Qatar', 'Saudi Arabia', 'Somalia', 'Sudan',
  'Syria', 'Tunisia', 'United Arab Emirates', 'Yemen'
]
const sdgs = [
  'SDG 1: Pas de pauvreté',
  'SDG 2: Faim zéro',
  'SDG 3: Bonne santé et bien-être',
  'SDG 4: Éducation de qualité',
  'SDG 5: Égalité entre les sexes',
  'SDG 6: Eau propre et assainissement',
  'SDG 7: Énergie propre et d\'un coût abordable',
  'SDG 8: Travail décent et croissance économique',
  'SDG 9: Industrie, innovation et infrastructure',
  'SDG 10: Inégalités réduites',
  'SDG 11: Villes et communautés durables',
  'SDG 12: Consommation et production responsables',
  'SDG 13: Mesures relatives à la lutte contre les changements climatiques',
  'SDG 14: Vie aquatique',
  'SDG 15: Vie terrestre',
  'SDG 16: Paix, justice et institutions efficaces',
  'SDG 17: Partenariats pour la réalisation des objectifs'
]

const getCountryName = (id, countriesList) => {
  const country = countriesList.find(c => c.id === id)
  return country ? country.country : `Country #${id}`
}

const getSectorIcon = (sector) => {
  switch (sector) {
    case 'Health': return <FaHeart />
    case 'EduTech': return <FaLightbulb />
    case 'AgriTech': return <FaGlobeAmericas />
    case 'Finance': return <FaCity />
    case 'Transportation': return <FaRocket />
    case 'Energy': return <FaLightbulb />
    default: return <FaMicrochip />
  }
}

const getSectorColor = (sector) => {
  const colors = {
    'Health': '#ef4444',
    'EduTech': '#f59e0b',
    'AgriTech': '#059669',
    'Finance': '#7c3aed',
    'Transportation': '#2563eb',
    'Energy': '#ec4899',
    'Environment': '#14b8a6',
    'Security': '#6366f1'
  }
  return colors[sector] || '#6b7280'
}

function ProjectStocktaking() {
  const [projects, setProjects] = useState([])
  const [countries, setCountries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '', organization: '', sector: '', technology: '', sdg_alignment: '', country_id: '', description: ''
  })
  const [user, setUser] = useState(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filterCountry, setFilterCountry] = useState('')
  const [filterSector, setFilterSector] = useState('')
  const [filterSdg, setFilterSdg] = useState('')

  useEffect(() => {
    fetchProjects()
    fetchCountries()
    checkAuth()
  }, [])

  const checkAuth = () => {
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user')
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token')
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        setUser(null)
      }
    }
  }

  const fetchCountries = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/countries/`)
      if (response.ok) {
        const data = await response.json()
        setCountries(data)
      }
    } catch (err) {
      console.error('Failed to fetch countries:', err)
    }
  }

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/api/projects/`)
      if (!response.ok) throw new Error('Failed to fetch projects')
      const data = await response.json()
      setProjects(data)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token')
    if (!token) {
      alert('Please login to submit a project')
      return
    }
    try {
      const projectData = {
        title: formData.title,
        organization: formData.organization,
        country_id: parseInt(formData.country_id),
        sector: formData.sector,
        technology: formData.technology,
        status: 'active'
      }
      if (formData.sdg_alignment) projectData.sdg_alignment = formData.sdg_alignment
      if (formData.description) projectData.description = formData.description
      
      const response = await fetch(`${API_BASE}/api/projects/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(projectData)
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Failed to create project')
      }
      
      await response.json()
      setShowForm(false)
      setFormData({ title: '', organization: '', sector: '', technology: '', sdg_alignment: '', country_id: '', description: '' })
      fetchProjects()
    } catch (err) {
      console.error('Error creating project:', err)
      alert('Error: ' + err.message)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const clearFilters = () => {
    setFilterCountry('')
    setFilterSector('')
    setFilterSdg('')
  }

  const hasActiveFilters = filterCountry || filterSector || filterSdg

  const filteredProjects = projects.filter(p => {
    if (filterCountry && getCountryName(p.country_id, countries) !== filterCountry) return false
    if (filterSector && p.sector !== filterSector) return false
    if (filterSdg && p.sdg_alignment !== filterSdg) return false
    return true
  })

  return (
    <div className="project-stocktaking">
      <section className="page-hero">
        <div className="page-hero-bg"></div>
        <div className="container">
          <div className="page-hero-content">
            <h1>Project Stocktaking</h1>
            <p>Register and share AI projects aligned with the Arab Common AI Strategy</p>
          </div>
        </div>
      </section>

      <section className="projects-content section">
        <div className="container">
          <div className="content-header">
            <div className="header-info">
              <h2>Featured Projects</h2>
              <p>Discover innovative AI initiatives across the Arab region</p>
            </div>
            <div className="content-actions">
              {user && (
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                  <FaPlus /> Submit Project
                </button>
              )}
              <button className={`btn btn-ghost filter-toggle-btn ${filtersOpen ? 'active' : ''}`} onClick={() => setFiltersOpen(!filtersOpen)}>
                <FaFilter /> Filters
                {hasActiveFilters && <span className="filter-badge">{[filterCountry, filterSector, filterSdg].filter(Boolean).length}</span>}
              </button>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="active-filters-bar">
              {filterCountry && (
                <span className="filter-tag">
                  Country: {filterCountry}
                  <button onClick={() => setFilterCountry('')}><FaTimes size={10} /></button>
                </span>
              )}
              {filterSector && (
                <span className="filter-tag">
                  Sector: {filterSector}
                  <button onClick={() => setFilterSector('')}><FaTimes size={10} /></button>
                </span>
              )}
              {filterSdg && (
                <span className="filter-tag">
                  SDG: {filterSdg}
                  <button onClick={() => setFilterSdg('')}><FaTimes size={10} /></button>
                </span>
              )}
              <button className="clear-all-btn" onClick={clearFilters}>Clear all</button>
            </div>
          )}

          {filtersOpen && (
            <div className="filters-panel">
              <div className="filters-grid">
                <div className="filter-group">
                  <label>Country</label>
                  <select value={filterCountry} onChange={e => setFilterCountry(e.target.value)}>
                    <option value="">All countries</option>
                    {arabCountries.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="filter-group">
                  <label>Sector</label>
                  <select value={filterSector} onChange={e => setFilterSector(e.target.value)}>
                    <option value="">All sectors</option>
                    {sectors.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="filter-group">
                  <label>SDG</label>
                  <select value={filterSdg} onChange={e => setFilterSdg(e.target.value)}>
                    <option value="">All SDGs</option>
                    {sdgs.map(sdg => <option key={sdg} value={sdg}>{sdg}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {showForm && user && (
            <div className="form-card">
              <div className="form-header">
                <h3>Submit New Project</h3>
                <p>Share your AI project with the community</p>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Project Title *</label>
                    <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="Enter project title" />
                  </div>
                  <div className="form-group">
                    <label>Organization *</label>
                    <input type="text" name="organization" value={formData.organization} onChange={handleChange} required placeholder="Organization name" />
                  </div>
                  <div className="form-group">
                    <label>Country *</label>
                    <select name="country_id" value={formData.country_id} onChange={handleChange} required>
                      <option value="">Select country</option>
                      {countries.map(c => <option key={c.id} value={c.id}>{c.country}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Sector *</label>
                    <select name="sector" value={formData.sector} onChange={handleChange} required>
                      <option value="">Select sector</option>
                      {sectors.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>AI Technology *</label>
                    <select name="technology" value={formData.technology} onChange={handleChange} required>
                      <option value="">Select technology</option>
                      {technologies.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>SDG Alignment *</label>
                    <select name="sdg_alignment" value={formData.sdg_alignment} onChange={handleChange} required>
                      <option value="">Select SDG</option>
                      {sdgs.map(sdg => <option key={sdg} value={sdg}>{sdg}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group full-width">
                  <label>Description *</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} required rows="4" placeholder="Describe your project..."></textarea>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary"><FaCheck /> Submit Project</button>
                </div>
              </form>
            </div>
          )}

          <div className="projects-grid">
            {loading ? (
              <p className="loading-message">Loading projects...</p>
            ) : error ? (
              <p className="error-message">Error: {error}</p>
            ) : filteredProjects.length === 0 ? (
              <div className="empty-state">
                {hasActiveFilters ? (
                  <>
                    <FaFilter size={32} />
                    <h3>No projects match your filters</h3>
                    <p>Try adjusting your filter criteria</p>
                    <button className="btn btn-ghost" onClick={clearFilters}>Clear all filters</button>
                  </>
                ) : (
                  <>
                    <FaRocket size={32} />
                    <h3>No projects found</h3>
                    <p>{user ? 'Submit the first project!' : 'Sign in to submit a project'}</p>
                  </>
                )}
              </div>
            ) : (
              <>
                <p className="results-count">{filteredProjects.length} project{filteredProjects.length > 1 ? 's' : ''} found</p>
                {filteredProjects.map(p => (
                  <div key={p.id} className="project-card">
                    <div className="project-header">
                      <div className="project-icon" style={{ background: `${getSectorColor(p.sector)}15`, color: getSectorColor(p.sector) }}>
                        {getSectorIcon(p.sector)}
                      </div>
                      <span className="project-sector" style={{ background: `${getSectorColor(p.sector)}15`, color: getSectorColor(p.sector) }}>
                        {p.sector}
                      </span>
                    </div>
                    <h3>{p.title}</h3>
                    <p className="project-desc">{p.description}</p>
                    <div className="project-details">
                      <div className="detail-item">
                        <span className="detail-label">Organization</span>
                        <span className="detail-value">{p.organization}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Technology</span>
                        <span className="detail-value">{p.technology}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Country</span>
                        <span className="detail-value">{getCountryName(p.country_id, countries)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">SDG</span>
                        <span className="detail-value sdg">{p.sdg_alignment}</span>
                      </div>
                    </div>
                    <div className="project-footer">
                      <span className="project-status">Active</span>
                      <button className="btn btn-ghost">Learn More</button>
                    </div>
                  </div>
                ))}
              </>
            )}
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
          background: radial-gradient(ellipse 60% 80% at 50% 100%, rgba(124, 58, 237, 0.2), transparent);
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

        .projects-content {
          margin-top: -40px;
        }
        .content-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .header-info h2 {
          font-size: 2rem;
          font-weight: 800;
          color: var(--gray-900);
          margin-bottom: 8px;
        }
        .header-info p {
          color: var(--gray-500);
        }
        .content-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .filter-toggle-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 12px;
          border: 2px solid var(--gray-200);
          background: var(--white);
          color: var(--gray-600);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: var(--transition);
          font-family: inherit;
          position: relative;
        }
        .filter-toggle-btn:hover {
          border-color: var(--primary-color);
          color: var(--primary-color);
        }
        .filter-toggle-btn.active {
          border-color: var(--primary-color);
          color: var(--primary-color);
          background: rgba(37, 99, 235, 0.05);
        }
        .filter-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          width: 20px;
          height: 20px;
          background: var(--primary-color);
          color: #fff;
          border-radius: 50%;
          font-size: 0.65rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .active-filters-bar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 20px;
          padding: 14px 20px;
          background: var(--white);
          border-radius: 14px;
          border: 1.5px solid var(--gray-100);
          animation: filterSlideIn 0.3s ease both;
        }
        @keyframes filterSlideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .filter-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          background: rgba(37, 99, 235, 0.08);
          color: var(--primary-color);
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 600;
        }
        .filter-tag button {
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: var(--primary-color);
          cursor: pointer;
          padding: 2px;
          border-radius: 50%;
          transition: all 0.2s;
        }
        .filter-tag button:hover {
          background: rgba(37, 99, 235, 0.15);
        }
        .clear-all-btn {
          background: none;
          border: none;
          color: var(--gray-500);
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          padding: 6px 12px;
          border-radius: 8px;
          transition: all 0.2s;
          font-family: inherit;
        }
        .clear-all-btn:hover {
          background: var(--gray-100);
          color: var(--gray-700);
        }
        .filters-panel {
          background: var(--white);
          border-radius: 16px;
          padding: 20px 24px;
          margin-bottom: 28px;
          border: 1.5px solid var(--gray-100);
          box-shadow: var(--shadow);
          animation: filterSlideIn 0.3s ease both;
        }
        .filters-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .filter-group label {
          display: block;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--gray-500);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 8px;
        }
        .filter-group select {
          width: 100%;
          padding: 10px 14px;
          border: 1.5px solid var(--gray-200);
          border-radius: 10px;
          font-size: 0.9rem;
          color: var(--gray-700);
          background: var(--gray-50);
          font-family: inherit;
          outline: none;
          cursor: pointer;
          transition: var(--transition);
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 12px center;
          padding-right: 36px;
        }
        .filter-group select:focus {
          border-color: var(--primary-color);
          background-color: var(--white);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
        .form-card {
          background: var(--white);
          border-radius: 24px;
          padding: 40px;
          margin-bottom: 48px;
          box-shadow: var(--shadow-xl);
          animation: filterSlideIn 0.3s ease both;
        }
        .form-header {
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--gray-100);
        }
        .form-header h3 {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 8px;
        }
        .form-header p {
          color: var(--gray-500);
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
        }
        .form-group {
          margin-bottom: 24px;
        }
        .form-group.full-width {
          grid-column: 1 / -1;
        }
        .form-group label {
          display: block;
          font-weight: 600;
          color: var(--gray-700);
          margin-bottom: 10px;
          font-size: 0.95rem;
        }
        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 16px 20px;
          border: 2px solid var(--gray-200);
          border-radius: 12px;
          font-size: 1rem;
          transition: var(--transition);
          background: var(--gray-50);
        }
        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: var(--primary-color);
          background: var(--white);
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
        }
        .form-actions {
          display: flex;
          gap: 16px;
          justify-content: flex-end;
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid var(--gray-100);
        }
        .projects-grid {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .results-count {
          font-size: 0.85rem;
          color: var(--gray-500);
          font-weight: 500;
          margin-bottom: 4px;
        }
        .project-card {
          background: var(--white);
          border-radius: 24px;
          padding: 32px;
          box-shadow: var(--shadow);
          border: 1px solid var(--gray-100);
          transition: var(--transition);
        }
        .project-card:hover {
          transform: translateY(-8px);
          box-shadow: var(--shadow-xl);
          border-color: transparent;
        }
        .project-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .project-icon {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
        }
        .project-sector {
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }
        .project-card h3 {
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 12px;
        }
        .project-desc {
          color: var(--gray-500);
          line-height: 1.7;
          margin-bottom: 24px;
          font-size: 0.95rem;
        }
        .project-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 24px;
          padding: 20px;
          background: var(--gray-50);
          border-radius: 16px;
        }
        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .detail-label {
          font-size: 0.8rem;
          color: var(--gray-500);
          font-weight: 500;
        }
        .detail-value {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--gray-700);
        }
        .detail-value.sdg {
          color: var(--secondary-color);
        }
        .project-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 20px;
          border-top: 1px solid var(--gray-100);
        }
        .project-status {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(5, 150, 105, 0.1);
          color: var(--secondary-color);
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .project-status::before {
          content: '';
          width: 8px;
          height: 8px;
          background: var(--secondary-color);
          border-radius: 50%;
          animation: pulse-glow 2s infinite;
        }
        .empty-state {
          text-align: center;
          padding: 80px 20px;
          color: var(--gray-400);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .empty-state h3 {
          font-size: 1.25rem;
          color: var(--gray-600);
        }
        .empty-state p {
          font-size: 0.95rem;
        }
        .loading-message,
        .error-message {
          text-align: center;
          padding: 60px 20px;
          color: var(--gray-500);
        }
        .error-message {
          color: var(--red-500);
        }

        @media (max-width: 768px) {
          .page-hero h1 {
            font-size: 2.25rem;
          }
          .content-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .content-actions {
            width: 100%;
          }
          .content-actions .btn {
            flex: 1;
            justify-content: center;
          }
          .filters-grid {
            grid-template-columns: 1fr;
          }
          .form-card {
            padding: 24px;
          }
          .project-card {
            padding: 24px;
          }
        }
      `}</style>
    </div>
  )
}

export default ProjectStocktaking
