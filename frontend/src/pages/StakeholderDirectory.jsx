import { useState } from 'react'
import { FaUniversity, FaBriefcase, FaBuilding, FaFlask, FaSearch, FaGlobeAmericas, FaExternalLinkAlt } from 'react-icons/fa'
import SearchBar from '../components/SearchBar'

const stakeholders = [
  { id: 1, name: 'Dubai AI Center', type: 'Research Lab', country: 'UAE', category: 'Research', description: 'Leading AI research center focusing on computer vision and NLP.', website: 'https://dubaiai.ae' },
  { id: 2, name: 'Cairo University AI Lab', type: 'University', country: 'Egypt', category: 'Education', description: 'Academic research lab specializing in machine learning.', website: 'https://cu.edu.eg' },
  { id: 3, name: 'Saudi Data Authority', type: 'Government', country: 'Saudi Arabia', category: 'Government', description: 'National authority for data and AI governance.', website: 'https://sda.gov.sa' },
  { id: 4, name: 'TechVenture Morocco', type: 'Startup', country: 'Morocco', category: 'Private', description: 'AI startup focused on FinTech solutions.', website: 'https://techventure.ma' },
  { id: 5, name: 'Jordan AI Association', type: 'NGO', country: 'Jordan', category: 'Civil Society', description: 'Promoting AI adoption across industries in Jordan.', website: 'https://joai.org' },
  { id: 6, name: 'Qatar Computing Research Institute', type: 'Research Lab', country: 'Qatar', category: 'Research', description: 'World-class research center in computing.', website: 'https://qatar.tamu.edu' },
  { id: 7, name: 'Kuwait AI Initiative', type: 'Government', country: 'Kuwait', category: 'Government', description: 'National AI strategy implementation body.', website: 'https://ai.gov.kw' },
  { id: 8, name: 'Tunisian AI Hub', type: 'Startup', country: 'Tunisia', category: 'Private', description: 'AI innovation hub and accelerator.', website: 'https://tunisia-ai.com' },
  { id: 9, name: 'Emirates AI Lab', type: 'Research Lab', country: 'UAE', category: 'Research', description: 'Advanced AI research laboratory.', website: 'https://emiratesailab.ae' },
  { id: 10, name: 'Alexandria University AI Center', type: 'University', country: 'Egypt', category: 'Education', description: 'AI research and education center.', website: 'https://alexu.edu.eg' },
  { id: 11, name: 'Riyadh AI Hub', type: 'Startup', country: 'Saudi Arabia', category: 'Private', description: 'AI startup incubator and accelerator.', website: 'https://riyadh.ai' },
  { id: 12, name: 'Beirut Digital District', type: 'Government', country: 'Lebanon', category: 'Government', description: 'Digital transformation hub.', website: 'https://bdd.gov.lb' }
]

const categories = ['All', 'Research Lab', 'University', 'Government', 'Startup', 'NGO']
const countries = ['All', 'UAE', 'Egypt', 'Saudi Arabia', 'Morocco', 'Jordan', 'Qatar', 'Kuwait', 'Tunisia', 'Lebanon', 'Oman', 'Bahrain', 'Iraq', 'Palestine']

function StakeholderDirectory() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedCountry, setSelectedCountry] = useState('All')

  const getIcon = (type) => {
    switch (type) {
      case 'Research Lab': return <FaFlask />
      case 'University': return <FaUniversity />
      case 'Government': return <FaBuilding />
      case 'Startup': return <FaBriefcase />
      default: return <FaBuilding />
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'Research Lab': return '#7c3aed'
      case 'University': return '#2563eb'
      case 'Government': return '#059669'
      case 'Startup': return '#f59e0b'
      case 'NGO': return '#ec4899'
      default: return '#6b7280'
    }
  }

  const filtered = stakeholders.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                        s.description.toLowerCase().includes(search.toLowerCase())
    const matchCategory = selectedCategory === 'All' || s.type === selectedCategory
    const matchCountry = selectedCountry === 'All' || s.country === selectedCountry
    return matchSearch && matchCategory && matchCountry
  })

  return (
    <div className="stakeholder-directory">
      <section className="page-hero">
        <div className="page-hero-bg"></div>
        <div className="container">
          <div className="page-hero-content">
            <h1>Stakeholder Directory</h1>
            <p>Discover AI labs, startups, government agencies, and NGOs across the Arab region</p>
          </div>
        </div>
      </section>

      <section className="directory-content section">
        <div className="container">
          <div className="filters-card">
            <div className="filters-header">
              <FaSearch className="search-icon" />
              <h3>Search & Filter</h3>
            </div>
            <div className="filters-body">
              <div className="filter-group">
                <label>Search</label>
                <SearchBar value={search} onChange={setSearch} placeholder="Search stakeholders..." />
              </div>
              <div className="filter-row">
                <div className="filter-group">
                  <label>Type</label>
                  <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="filter-group">
                  <label>Country</label>
                  <select value={selectedCountry} onChange={(e) => setSelectedCountry(e.target.value)}>
                    {countries.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="results-header">
            <span className="results-count">{filtered.length} stakeholders found</span>
          </div>

          <div className="stakeholders-grid">
            {filtered.map(s => (
              <div key={s.id} className="stakeholder-card">
                <div className="stakeholder-header">
                  <div className="stakeholder-icon" style={{ background: `${getTypeColor(s.type)}15`, color: getTypeColor(s.type) }}>
                    {getIcon(s.type)}
                  </div>
                  <span className="stakeholder-type" style={{ background: `${getTypeColor(s.type)}15`, color: getTypeColor(s.type) }}>
                    {s.type}
                  </span>
                </div>
                <h3>{s.name}</h3>
                <p className="stakeholder-desc">{s.description}</p>
                <div className="stakeholder-meta">
                  <span className="meta-item">
                    <FaGlobeAmericas />
                    {s.country}
                  </span>
                  <span className="meta-item category">
                    {s.category}
                  </span>
                </div>
                <a href={s.website} target="_blank" rel="noopener noreferrer" className="stakeholder-link">
                  Visit Website <FaExternalLinkAlt />
                </a>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="no-results">
              <div className="no-results-icon">🔍</div>
              <h3>No stakeholders found</h3>
              <p>Try adjusting your search or filter criteria</p>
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
          background: radial-gradient(ellipse 60% 80% at 50% 100%, rgba(37, 99, 235, 0.2), transparent);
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

        .directory-content {
          margin-top: -40px;
        }
        .filters-card {
          background: var(--white);
          border-radius: 24px;
          box-shadow: var(--shadow-lg);
          padding: 32px;
          margin-bottom: 40px;
        }
        .filters-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--gray-100);
        }
        .filters-header .search-icon {
          color: var(--primary-color);
          font-size: 1.2rem;
        }
        .filters-header h3 {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--gray-800);
        }
        .filter-group {
          margin-bottom: 20px;
        }
        .filter-group label {
          display: block;
          font-weight: 600;
          color: var(--gray-700);
          margin-bottom: 8px;
          font-size: 0.9rem;
        }
        .filter-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }
        .filter-group select {
          width: 100%;
          padding: 14px 18px;
          border: 2px solid var(--gray-200);
          border-radius: 12px;
          font-size: 1rem;
          background: var(--white);
          cursor: pointer;
          transition: var(--transition);
        }
        .filter-group select:focus {
          outline: none;
          border-color: var(--primary-color);
        }
        .results-header {
          margin-bottom: 24px;
        }
        .results-count {
          font-size: 1rem;
          color: var(--gray-600);
          font-weight: 500;
        }
        .stakeholders-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 24px;
        }
        .stakeholder-card {
          background: var(--white);
          border-radius: 20px;
          padding: 28px;
          box-shadow: var(--shadow);
          border: 1px solid var(--gray-100);
          transition: var(--transition);
        }
        .stakeholder-card:hover {
          transform: translateY(-6px);
          box-shadow: var(--shadow-xl);
          border-color: transparent;
        }
        .stakeholder-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .stakeholder-icon {
          width: 56px;
          height: 56px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
        }
        .stakeholder-type {
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }
        .stakeholder-card h3 {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 12px;
        }
        .stakeholder-desc {
          color: var(--gray-500);
          line-height: 1.7;
          margin-bottom: 20px;
          font-size: 0.95rem;
        }
        .stakeholder-meta {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .meta-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.9rem;
          color: var(--gray-600);
        }
        .meta-item.category {
          background: var(--gray-100);
          padding: 4px 12px;
          border-radius: 8px;
        }
        .stakeholder-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--primary-color);
          font-weight: 600;
          font-size: 0.95rem;
          transition: var(--transition);
        }
        .stakeholder-link:hover {
          color: var(--primary-dark);
          gap: 12px;
        }
        .no-results {
          text-align: center;
          padding: 80px 20px;
          color: var(--gray-500);
        }
        .no-results-icon {
          font-size: 4rem;
          margin-bottom: 20px;
        }
        .no-results h3 {
          font-size: 1.5rem;
          color: var(--gray-700);
          margin-bottom: 8px;
        }

        @media (max-width: 768px) {
          .page-hero h1 {
            font-size: 2.25rem;
          }
          .filters-card {
            padding: 24px;
          }
          .stakeholders-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}

export default StakeholderDirectory