import { useState, useEffect } from 'react'
import { FaPlus, FaCheck, FaFilter, FaTimes, FaLightbulb, FaGlobeAmericas, FaHeart, FaCity, FaRocket, FaMicrochip, FaShieldAlt, FaLeaf } from 'react-icons/fa'

const API_BASE = 'http://localhost:8000'

const sectors = ['Health', 'EduTech', 'AgriTech', 'Finance', 'Transportation', 'Energy', 'Environment', 'Security']
const technologies = ['NLP', 'Computer Vision', 'Robotics', 'Machine Learning', 'Deep Learning', 'Speech Recognition']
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
const arabCountries = [
  'Algeria', 'Bahrain', 'Comoros', 'Djibouti', 'Egypt', 'Iraq',
  'Jordan', 'Kuwait', 'Lebanon', 'Libya', 'Mauritania', 'Morocco',
  'Oman', 'Palestine', 'Qatar', 'Saudi Arabia', 'Somalia', 'Sudan',
  'Syria', 'Tunisia', 'United Arab Emirates', 'Yemen'
]

const getCountryName = (id, countriesList) => {
  const country = countriesList.find(c => c.id === id)
  return country ? country.country : null
}

const getCountryRegion = (countryName) => {
  const regions = {
    'Morocco': 'Maghreb', 'Algeria': 'Maghreb', 'Tunisia': 'Maghreb', 'Libya': 'Maghreb', 'Mauritania': 'Maghreb',
    'Egypt': 'MENA', 'Sudan': 'East Africa', 'Somalia': 'East Africa', 'Djibouti': 'East Africa', 'Comoros': 'East Africa',
    'Saudi Arabia': 'Gulf', 'United Arab Emirates': 'Gulf', 'Qatar': 'Gulf', 'Kuwait': 'Gulf', 'Bahrain': 'Gulf', 'Oman': 'Gulf',
    'Jordan': 'Levant', 'Lebanon': 'Levant', 'Palestine': 'Levant', 'Syria': 'Levant', 'Iraq': 'Levant', 'Yemen': 'Levant'
  }
  return regions[countryName] || 'Arab Region'
}

const getSectorInfo = (sector) => {
  const map = {
    'Health':       { class: 'health', icon: <FaHeart /> },
    'EduTech':      { class: 'edu',    icon: <FaLightbulb /> },
    'AgriTech':     { class: 'agri',   icon: <FaGlobeAmericas /> },
    'Finance':      { class: 'fin',    icon: <FaCity /> },
    'Transportation': { class: 'trans',  icon: <FaRocket /> },
    'Energy':       { class: 'energy', icon: <FaLightbulb /> },
    'Environment':  { class: 'env',    icon: <FaLeaf /> },
    'Security':     { class: 'security', icon: <FaShieldAlt /> }
  }
  return map[sector] || { class: 'default', icon: <FaMicrochip /> }
}

const getSDGNumber = (sdgStr) => {
  if (!sdgStr) return ''
  const match = sdgStr.match(/SDG\s*(\d+)/)
  return match ? `SDG${match[1]}` : sdgStr.substring(0, 10)
}

function ProjectStocktaking() {
  const [projects, setProjects] = useState([])
  const [countries, setCountries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '', description: '', year_of_implementation: '', status: 'active',
    sector: '', technology: '', sdg_alignment: '',
    uploaded_documents: '', country_id: ''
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
      try { setUser(JSON.parse(storedUser)) } catch { setUser(null) }
    }
  }

  const fetchCountries = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/countries/`)
      if (response.ok) setCountries(await response.json())
    } catch (err) { console.error('Failed to fetch countries:', err) }
  }

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/api/projects/`)
      if (!response.ok) throw new Error('Failed to fetch projects')
      setProjects(await response.json())
      setError(null)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token')
    if (!token) { alert('Please login to submit a project'); return }
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user')
    let userId = null
    let userCountry = ''
    let userCity = ''
    let userOrg = ''
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser)
        userId = u.id
        userCountry = u.country || ''
        userCity = u.city || ''
        userOrg = u.organization_name || ''
      } catch {}
    }
    if (!userId) { alert('User info not found. Please login again.'); return }

    try {
      const projectData = {
        title: formData.title,
        organization: userOrg,
        country_id: formData.country_id ? parseInt(formData.country_id) : null,
        sector: formData.sector,
        technology: formData.technology,
        user_id: userId,
        status: formData.status || 'active',
        year_of_implementation: formData.year_of_implementation ? parseInt(formData.year_of_implementation) : null,
        uploaded_documents: formData.uploaded_documents || null,
      }
      if (formData.description) projectData.description = formData.description
      if (formData.sdg_alignment) projectData.sdg_alignment = formData.sdg_alignment
      
      const response = await fetch(`${API_BASE}/api/projects/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(projectData)
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        let message = 'Failed to create project'
        if (response.status === 422 && Array.isArray(errorData.detail)) {
          message = errorData.detail.map(e => `${e.loc?.join('.') || 'field'}: ${e.msg}`).join('\n')
        } else if (typeof errorData.detail === 'string') {
          message = errorData.detail
        }
        throw new Error(message)
      }

      await response.json()
      setShowForm(false)
      setFormData({
        title: '', description: '', year_of_implementation: '', status: 'active',
        sector: '', technology: '', sdg_alignment: '',
        uploaded_documents: '', country_id: ''
      })
      fetchProjects()
    } catch (err) {
      console.error('Error creating project:', err)
      alert('Error: ' + err.message)
    }
  }

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const clearFilters = () => { setFilterCountry(''); setFilterSector(''); setFilterSdg('') }

  const hasActiveFilters = filterCountry || filterSector || filterSdg

  const filteredProjects = projects.filter(p => {
    const countryName = getCountryName(p.country_id, countries)
    if (filterCountry && countryName !== filterCountry) return false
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
          <div className="projects-page-header">
            <div>
              <div className="projects-page-title">Projects</div>
              <div className="projects-page-count">{filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''} found</div>
            </div>
            <div className="projects-header-actions">
              {user && (
                <button className="submit-project-btn" onClick={() => setShowForm(!showForm)}>
                  <FaPlus /> Submit Project
                </button>
              )}
              <button className={`filter-toggle-btn ${filtersOpen ? 'active' : ''}`} onClick={() => setFiltersOpen(!filtersOpen)}>
                <FaFilter /> Filters
                {hasActiveFilters && <span className="filter-badge">{[filterCountry, filterSector, filterSdg].filter(Boolean).length}</span>}
              </button>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="active-filters-bar">
              {filterCountry && (
                <span className="filter-tag">Country: {filterCountry} <button onClick={() => setFilterCountry('')}><FaTimes size={10} /></button></span>
              )}
              {filterSector && (
                <span className="filter-tag">Sector: {filterSector} <button onClick={() => setFilterSector('')}><FaTimes size={10} /></button></span>
              )}
              {filterSdg && (
                <span className="filter-tag">SDG: {filterSdg} <button onClick={() => setFilterSdg('')}><FaTimes size={10} /></button></span>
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

              <div className="user-info-bar">
                <div className="user-info-item">
                  <span className="user-info-label">Organization</span>
                  <span className="user-info-value">{user.organization_name || 'N/A'}</span>
                </div>
                <div className="user-info-item">
                  <span className="user-info-label">Country</span>
                  <span className="user-info-value">{user.country || 'N/A'}</span>
                </div>
                <div className="user-info-item">
                  <span className="user-info-label">City</span>
                  <span className="user-info-value">{user.city || 'N/A'}</span>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Project Title *</label>
                    <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="Enter project title" />
                  </div>
                  <div className="form-group">
                    <label>Year of Implementation</label>
                    <input type="number" name="year_of_implementation" value={formData.year_of_implementation} onChange={handleChange} placeholder="2025" min="2020" max="2030" />
                  </div>
                  <div className="form-group">
                    <label>Project Status</label>
                    <select name="status" value={formData.status} onChange={handleChange}>
                      <option value="active">Ongoing</option>
                      <option value="completed">Completed</option>
                      <option value="planned">Planned</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <select name="country_id" value={formData.country_id} onChange={handleChange}>
                      <option value="">Select country (optional)</option>
                      {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Sector *</label>
                    <select name="sector" value={formData.sector} onChange={handleChange} required>
                      <option value="">Select sector</option>
                      <option value="Health">Health</option>
                      <option value="Agriculture">Agriculture</option>
                      <option value="Education">Education</option>
                      <option value="Finance">Finance</option>
                      <option value="SmartCities">Smart Cities</option>
                      <option value="Industry">Industry</option>
                      <option value="Environment">Environment</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>AI Technology *</label>
                    <select name="technology" value={formData.technology} onChange={handleChange} required>
                      <option value="">Select technology</option>
                      <option value="Machine Learning">Machine Learning</option>
                      <option value="Deep Learning">Deep Learning</option>
                      <option value="NLP">NLP</option>
                      <option value="Computer Vision">Computer Vision</option>
                      <option value="Robotics">Robotics</option>
                      <option value="Reinforcement Learning">Reinforcement Learning</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>SDG Alignment</label>
                    <select name="sdg_alignment" value={formData.sdg_alignment} onChange={handleChange}>
                      <option value="">Select SDG</option>
                      {sdgs.map(sdg => <option key={sdg} value={sdg}>{sdg}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Project Description *</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} required rows="4" placeholder="Describe your project in detail..."></textarea>
                </div>

                 <div className="form-group full-width">
                  <label>Upload Documents (PDF, Whitepapers, Images)</label>
                  <input type="text" name="uploaded_documents" value={formData.uploaded_documents} onChange={handleChange} placeholder="Document URLs or descriptions" />
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary"><FaCheck /> Submit Project</button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="projects-loading"><div className="spinner"></div><p>Loading projects...</p></div>
          ) : error ? (
            <p className="projects-error">Error: {error}</p>
          ) : filteredProjects.length === 0 ? (
            <div className="projects-empty">
              <FaRocket size={32} />
              <h3>No projects found</h3>
              <p>{hasActiveFilters ? 'Try adjusting your filters' : user ? 'Submit the first project!' : 'Sign in to submit a project'}</p>
              {hasActiveFilters && <button className="clear-all-btn-inline" onClick={clearFilters}>Clear all filters</button>}
            </div>
          ) : (
            <div className="projects-grid">
              {filteredProjects.map((p, i) => {
                const info = getSectorInfo(p.sector)
                const countryName = getCountryName(p.country_id, countries) || 'Unknown'
                const region = getCountryRegion(countryName)
                return (
                  <div key={p.id} className="project-card-new" style={{ animationDelay: `${Math.min(i * 0.05, 0.35)}s` }}>
                    <div className="card-top-row">
                      <div className={`card-sector-icon ${info.class}`}>{info.icon}</div>
                      <span className={`card-sector-badge ${info.class}`}>{p.sector}</span>
                    </div>
                    <h3 className="card-project-title">{p.title}</h3>
                    <p className="card-project-org">{p.organization} · {countryName}</p>
                    <div className="card-stats">
                      <div className="card-stat">
                        <div className="card-stat-label">Technology</div>
                        <div className="card-stat-value">{p.technology}</div>
                      </div>
                      <div className="card-stat">
                        <div className="card-stat-label">SDG</div>
                        <div className="card-stat-value sdg-color">{getSDGNumber(p.sdg_alignment)}</div>
                      </div>
                      <div className="card-stat">
                        <div className="card-stat-label">Status</div>
                        <div className="card-stat-value status-active">{p.status || 'Active'}</div>
                      </div>
                      <div className="card-stat">
                        <div className="card-stat-label">Region</div>
                        <div className="card-stat-value">{region}</div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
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
          padding: 32px 0 60px;
        }

        .projects-page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 16px;
          position: relative;
          z-index: 1;
        }
        .projects-page-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--gray-900);
          letter-spacing: -0.02em;
        }
        .projects-page-count {
          font-size: 0.85rem;
          color: var(--gray-500);
          margin-top: 2px;
        }
        .projects-header-actions {
          display: flex;
          gap: 10px;
          align-items: center;
          flex-shrink: 0;
        }
        .submit-project-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 12px;
          background: var(--primary-color);
          color: #fff;
          border: none;
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
        }
        .submit-project-btn:hover {
          background: var(--primary-dark);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.35);
          transform: translateY(-1px);
        }
        .submit-project-btn:active {
          transform: translateY(0);
        }
        .filter-toggle-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 10px 18px;
          border-radius: 12px;
          border: 1.5px solid var(--gray-200);
          background: var(--white);
          color: var(--gray-600);
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
          position: relative;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .filter-toggle-btn:hover {
          border-color: var(--gray-300);
          color: var(--gray-800);
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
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
          gap: 8px;
          margin-bottom: 16px;
          padding: 12px 16px;
          background: var(--white);
          border-radius: 12px;
          border: 1px solid var(--gray-100);
          animation: filterSlideIn 0.3s ease both;
        }
        @keyframes filterSlideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .filter-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          background: rgba(37, 99, 235, 0.08);
          color: var(--primary-color);
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 600;
        }
        .filter-tag button {
          display: flex;
          align-items: center;
          background: none;
          border: none;
          color: var(--primary-color);
          cursor: pointer;
          padding: 2px;
          border-radius: 50%;
          transition: all 0.2s;
        }
        .filter-tag button:hover { background: rgba(37, 99, 235, 0.15); }
        .clear-all-btn {
          background: none;
          border: none;
          color: var(--gray-400);
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 10px;
          border-radius: 6px;
          transition: all 0.2s;
          font-family: inherit;
          margin-left: auto;
        }
        .clear-all-btn:hover { background: var(--gray-100); color: var(--gray-700); }
        .clear-all-btn-inline {
          background: var(--white);
          border: 1.5px solid var(--gray-200);
          color: var(--gray-600);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          padding: 10px 20px;
          border-radius: 12px;
          transition: all 0.2s;
          font-family: inherit;
          margin-top: 8px;
        }
        .clear-all-btn-inline:hover {
          border-color: var(--primary-color);
          color: var(--primary-color);
        }

        .filters-panel {
          background: var(--white);
          border-radius: 14px;
          padding: 18px 20px;
          margin-bottom: 20px;
          border: 1px solid var(--gray-100);
          box-shadow: var(--shadow);
          animation: filterSlideIn 0.3s ease both;
        }
        .filters-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }
        .filter-group label {
          display: block;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--gray-400);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 6px;
        }
        .filter-group select {
          width: 100%;
          padding: 9px 12px;
          border: 1.5px solid var(--gray-200);
          border-radius: 8px;
          font-size: 0.85rem;
          color: var(--gray-700);
          background: var(--gray-50);
          font-family: inherit;
          outline: none;
          cursor: pointer;
          transition: all 0.2s;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          padding-right: 32px;
        }
        .filter-group select:focus {
          border-color: var(--primary-color);
          background-color: var(--white);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
        }

        .form-card {
          background: var(--white);
          border-radius: 20px;
          padding: 32px;
          margin-bottom: 36px;
          box-shadow: var(--shadow-lg);
          animation: filterSlideIn 0.3s ease both;
        }
        .user-info-bar {
          display: flex;
          gap: 24px;
          flex-wrap: wrap;
          margin-bottom: 24px;
          padding: 16px 20px;
          background: var(--gray-50);
          border-radius: 12px;
          border: 1px solid var(--gray-100);
        }
        .user-info-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .user-info-label {
          font-size: 10px;
          font-weight: 600;
          color: var(--gray-400);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .user-info-value {
          font-size: 13px;
          font-weight: 600;
          color: var(--gray-800);
        }
        .form-header { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px solid var(--gray-100); }
        .form-header h3 { font-size: 1.3rem; font-weight: 700; color: var(--gray-900); margin-bottom: 6px; }
        .form-header p { color: var(--gray-500); font-size: 0.9rem; }
        .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
        .form-group { margin-bottom: 20px; }
        .form-group.full-width { grid-column: 1 / -1; }
        .form-group label { display: block; font-weight: 600; color: var(--gray-700); margin-bottom: 8px; font-size: 0.9rem; }
        .form-group input, .form-group select, .form-group textarea {
          width: 100%; padding: 14px 16px; border: 2px solid var(--gray-200); border-radius: 10px;
          font-size: 0.95rem; transition: all 0.2s; background: var(--gray-50); font-family: inherit;
        }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
          outline: none; border-color: var(--primary-color); background: var(--white);
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.08);
        }
        .form-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 28px; padding-top: 20px; border-top: 1px solid var(--gray-100); }

        /* ── NEW PROJECT CARDS ── */
        .projects-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .project-card-new {
          background: var(--white);
          border: 1px solid rgba(0,0,0,0.07);
          border-radius: 16px;
          padding: 16px;
          cursor: pointer;
          transition: box-shadow 0.2s, border-color 0.2s, transform 0.2s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          animation: fadeUp 0.4s ease both;
        }
        .project-card-new:hover {
          box-shadow: 0 6px 20px rgba(0,0,0,0.08);
          border-color: rgba(0,0,0,0.14);
          transform: translateY(-2px);
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .card-top-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
        }
        .card-sector-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
        }
        .card-sector-badge {
          font-size: 11px;
          font-weight: 600;
          padding: 4px 11px;
          border-radius: 999px;
          letter-spacing: 0.02em;
        }
        .card-project-title {
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 3px;
          line-height: 1.3;
        }
        .card-project-org {
          font-size: 0.78rem;
          color: var(--gray-500);
          margin-bottom: 14px;
        }
        .card-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
          border-top: 1px solid rgba(0,0,0,0.07);
          padding-top: 12px;
        }
        .card-stat {
          background: var(--gray-50);
          border-radius: 10px;
          padding: 8px 10px;
        }
        .card-stat-label {
          font-size: 10px;
          font-weight: 500;
          color: var(--gray-400);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 3px;
        }
        .card-stat-value {
          font-size: 12px;
          font-weight: 600;
          color: var(--gray-800);
        }
        .card-stat-value.sdg-color {
          color: var(--secondary-color);
        }
        .card-stat-value.status-active {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #639922;
        }
        .card-stat-value.status-active::before {
          content: '';
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #639922;
          flex-shrink: 0;
        }

        /* ── Sector Colors ── */
        .edu    { background: #FAEEDA; color: #633806; }
        .agri   { background: #E1F5EE; color: #085041; }
        .health { background: #FAECE7; color: #712B13; }
        .fin    { background: #E6F1FB; color: #0C447C; }
        .trans  { background: #FFF3E0; color: #E65100; }
        .energy { background: #FFFDE7; color: #F57F17; }
        .env    { background: #E8F5E9; color: #2E7D32; }
        .security { background: #EEEDFE; color: #3C3489; }
        .default { background: var(--gray-100); color: var(--gray-700); }

        .projects-loading {
          text-align: center;
          padding: 80px 20px;
          color: var(--gray-500);
        }
        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--gray-200);
          border-top-color: var(--primary-color);
          border-radius: 50%;
          animation: pSpin 0.8s linear infinite;
          margin: 0 auto 16px;
        }
        @keyframes pSpin { to { transform: rotate(360deg); } }
        .projects-error { text-align: center; padding: 60px 20px; color: #ef4444; }
        .projects-empty {
          text-align: center;
          padding: 80px 20px;
          color: var(--gray-400);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .projects-empty h3 { font-size: 1.2rem; color: var(--gray-600); }

        @media (max-width: 900px) {
          .projects-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .projects-grid { grid-template-columns: 1fr; }
          .filters-grid { grid-template-columns: 1fr; }
          .projects-page-header { flex-direction: column; align-items: flex-start; }
          .projects-header-actions { width: 100%; }
          .projects-header-actions > * { flex: 1; justify-content: center; }
          .form-card { padding: 20px; }
        }
      `}</style>
    </div>
  )
}

export default ProjectStocktaking
