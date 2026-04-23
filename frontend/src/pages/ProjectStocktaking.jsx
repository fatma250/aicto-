import { useState, useEffect } from 'react'
import { FaPlus, FaCheck, FaRocket, FaLightbulb, FaGlobeAmericas, FaMicrochip, FaHeart, FaCity } from 'react-icons/fa'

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

  useEffect(() => {
    fetchProjects()
    fetchCountries()
  }, [])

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
        headers: { 'Content-Type': 'application/json' },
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
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              <FaPlus /> Submit Project
            </button>
          </div>

          {showForm && (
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
            ) : projects.length === 0 ? (
              <p className="empty-message">No projects found. Submit the first project!</p>
            ) : (
              projects.map(p => (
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
              ))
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
          margin-bottom: 40px;
          flex-wrap: wrap;
          gap: 20px;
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
        .form-card {
          background: var(--white);
          border-radius: 24px;
          padding: 40px;
          margin-bottom: 48px;
          box-shadow: var(--shadow-xl);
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
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 24px;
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

        @media (max-width: 768px) {
          .page-hero h1 {
            font-size: 2.25rem;
          }
          .content-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .form-card {
            padding: 24px;
          }
          .projects-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}

export default ProjectStocktaking