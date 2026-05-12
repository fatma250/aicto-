import { useState } from 'react'
import { FaSearch, FaArrowRight, FaFilter, FaInfoCircle, FaExternalLinkAlt } from 'react-icons/fa'

const SDG_DATA = [
  { id: 1, number: 1, name: "No Poverty", color: "#E5243B", description: "End poverty in all its forms everywhere.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-01-1024x1024.png" },
  { id: 2, number: 2, name: "Zero Hunger", color: "#DDA63A", description: "End hunger, achieve food security and improved nutrition.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-02-1024x1024.png" },
  { id: 3, number: 3, name: "Good Health", color: "#4C9F38", description: "Ensure healthy lives and promote well-being for all.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-03-1024x1024.png" },
  { id: 4, number: 4, name: "Quality Education", color: "#C5192D", description: "Ensure inclusive and equitable quality education.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-04-1024x1024.png" },
  { id: 5, number: 5, name: "Gender Equality", color: "#FF3A21", description: "Achieve gender equality and empower all women and girls.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-05-1024x1024.png" },
  { id: 6, number: 6, name: "Clean Water", color: "#26BDE2", description: "Ensure availability and sustainable management of water.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-06-1024x1024.png" },
  { id: 7, number: 7, name: "Clean Energy", color: "#FCC30B", description: "Ensure access to affordable, reliable, sustainable energy.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-07-1024x1024.png" },
  { id: 8, number: 8, name: "Decent Work", color: "#A21942", description: "Promote inclusive and sustainable economic growth.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-08-1024x1024.png" },
  { id: 9, number: 9, name: "Industry & Innovation", color: "#FD6925", description: "Build resilient infrastructure and foster innovation.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-09-1024x1024.png" },
  { id: 10, number: 10, name: "Reduced Inequality", color: "#DD1367", description: "Reduce inequality within and among countries.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-10-1024x1024.png" },
  { id: 11, number: 11, name: "Sustainable Cities", color: "#FD9D24", description: "Make cities and human settlements inclusive and safe.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-11-1024x1024.png" },
  { id: 12, number: 12, name: "Responsible Consumption", color: "#BF8B2E", description: "Ensure sustainable consumption and production patterns.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-12-1024x1024.png" },
  { id: 13, number: 13, name: "Climate Action", color: "#3F7E44", description: "Take urgent action to combat climate change.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-13-1024x1024.png" },
  { id: 14, number: 14, name: "Life Below Water", color: "#0A97D9", description: "Conserve and sustainably use the oceans and seas.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-14-1024x1024.png" },
  { id: 15, number: 15, name: "Life on Land", color: "#56C02B", description: "Protect, restore and promote terrestrial ecosystems.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-15-1024x1024.png" },
  { id: 16, number: 16, name: "Peace & Justice", color: "#00689D", description: "Promote peaceful and inclusive societies for development.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-16-1024x1024.png" },
  { id: 17, number: 17, name: "Partnerships", color: "#19486A", description: "Strengthen the means of implementation for the Goals.", icon: "https://www.un.org/sustainabledevelopment/wp-content/uploads/2019/08/E-Goal-17-1024x1024.png" }
]

function SDGDirectory() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGoal, setSelectedGoal] = useState(SDG_DATA[0])

  const filteredSDGs = SDG_DATA.filter(sdg => 
    sdg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sdg.number.toString() === searchTerm
  )

  return (
    <div className="sdg-dashboard">
      <header className="dashboard-header">
        <div className="header-container">
          <div className="title-section">
            <div className="breadcrumb">Framework / Global Goals</div>
            <h1>Sustainable Development <span className="text-accent">Goals</span></h1>
          </div>
          
          <div className="header-actions">
            <div className="search-pill">
              <FaSearch size={14} />
              <input 
                type="text" 
                placeholder="Find a goal..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="btn-icon" title="Toggle Filters">
              <FaFilter size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="container">
          <div className="layout-grid">
            {/* Left Column: The Mosaic Grid */}
            <div className="mosaic-section">
              <div className="mosaic-grid">
                {filteredSDGs.map(sdg => (
                  <button 
                    key={sdg.id} 
                    className={`mosaic-item ${selectedGoal?.id === sdg.id ? 'active' : ''}`}
                    onClick={() => setSelectedGoal(sdg)}
                    style={{ '--sdg-color': sdg.color }}
                  >
                    <img src={sdg.icon} alt={sdg.name} />
                    <div className="mosaic-overlay">
                      <span className="goal-num">{sdg.number}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Detail / Info Panel */}
            <div className="info-section">
              {selectedGoal ? (
                <div className="goal-detail-card" style={{ '--sdg-color': selectedGoal.color }}>
                  <div className="goal-header">
                    <div className="goal-identity">
                      <span className="goal-tag">Goal {selectedGoal.number}</span>
                      <h2>{selectedGoal.name}</h2>
                    </div>
                    <div className="goal-icon-large">
                      <img src={selectedGoal.icon} alt={selectedGoal.name} />
                    </div>
                  </div>
                  
                  <p className="goal-description">{selectedGoal.description}</p>
                  
                  <div className="goal-stats">
                    <div className="stat-item">
                      <span className="stat-val">24</span>
                      <span className="stat-label">Active Projects</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-val">12</span>
                      <span className="stat-label">Partnerships</span>
                    </div>
                  </div>

                  <div className="goal-actions">
                    <button className="btn-primary-sdg">
                      Explore Aligned Projects <FaArrowRight size={12} />
                    </button>
                    <button className="btn-secondary-sdg">
                      <FaExternalLinkAlt size={12} /> UN Progress Report
                    </button>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <FaInfoCircle size={32} />
                  <h3>No Results Found</h3>
                  <p>Try adjusting your search criteria to find specific goals.</p>
                  <button className="btn-link" onClick={() => setSearchTerm('')}>Reset Search</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .sdg-dashboard {
          background: #fbfbfb;
          min-height: 100vh;
          font-family: 'Inter', -apple-system, system-ui, sans-serif;
          color: #1d1d1f;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* Header Styles */
        .dashboard-header {
          background: #fff;
          border-bottom: 1px solid #e5e5e5;
          padding: 20px 0;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .header-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .breadcrumb {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #86868b;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .title-section h1 {
          font-size: 1.5rem;
          font-weight: 800;
          margin: 0;
          letter-spacing: -0.02em;
        }

        .text-accent {
          color: #2563eb;
        }

        .header-actions {
          display: flex;
          gap: 12px;
        }

        .search-pill {
          display: flex;
          align-items: center;
          background: #f5f5f7;
          border-radius: 12px;
          padding: 8px 16px;
          width: 260px;
          border: 1px solid transparent;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .search-pill:focus-within {
          background: #fff;
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.08);
        }

        .search-pill input {
          border: none;
          background: transparent;
          outline: none;
          margin-left: 10px;
          font-size: 14px;
          width: 100%;
          font-weight: 500;
        }

        .btn-icon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #424245;
          transition: all 0.2s;
        }

        .btn-icon:hover {
          background: #f5f5f7;
          border-color: #d2d2d7;
        }

        /* Main Layout */
        .dashboard-content {
          padding: 48px 0;
        }

        .layout-grid {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 48px;
          align-items: start;
        }

        /* Mosaic Grid */
        .mosaic-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
          gap: 16px;
        }

        .mosaic-item {
          aspect-ratio: 1;
          padding: 0;
          border: none;
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          position: relative;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          background: #fff;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }

        .mosaic-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .mosaic-item:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 40px rgba(0,0,0,0.12);
          z-index: 10;
        }

        .mosaic-item:hover img {
          transform: scale(1.1);
        }

        .mosaic-item.active {
          transform: translateY(-8px) scale(1.05);
          outline: 4px solid var(--sdg-color);
          outline-offset: 4px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.15);
          z-index: 11;
        }

        .mosaic-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
        }

        .goal-num {
          font-size: 28px;
          font-weight: 900;
          color: white;
          opacity: 0;
          transform: scale(0.5);
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          text-shadow: 0 2px 10px rgba(0,0,0,0.3);
        }

        .mosaic-item:hover .mosaic-overlay {
          background: rgba(0,0,0,0.3);
        }

        .mosaic-item:hover .goal-num {
          opacity: 1;
          transform: scale(1);
        }

        /* Info Section */
        .info-section {
          position: sticky;
          top: 120px;
        }

        .goal-detail-card {
          background: #fff;
          border-radius: 32px;
          padding: 40px;
          border: 1px solid #e5e5e5;
          box-shadow: 0 10px 40px rgba(0,0,0,0.06);
          animation: cardAppear 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes cardAppear {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .goal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
        }

        .goal-tag {
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--sdg-color);
          background: rgba(0,0,0,0.04);
          padding: 6px 12px;
          border-radius: 8px;
          letter-spacing: 0.5px;
        }

        .goal-identity h2 {
          font-size: 2rem;
          font-weight: 800;
          margin: 16px 0 0 0;
          line-height: 1.1;
          letter-spacing: -0.03em;
        }

        .goal-icon-large {
          width: 80px;
          height: 80px;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #f0f0f0;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
          background: #fff;
        }

        .goal-icon-large img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .goal-description {
          font-size: 16px;
          line-height: 1.6;
          color: #424245;
          margin-bottom: 40px;
          font-weight: 400;
        }

        .goal-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 40px;
          padding: 24px 0;
          border-top: 1px solid #f5f5f7;
          border-bottom: 1px solid #f5f5f7;
        }

        .stat-val {
          display: block;
          font-size: 24px;
          font-weight: 800;
          color: #1d1d1f;
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 13px;
          font-weight: 500;
          color: #86868b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .goal-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .btn-primary-sdg {
          width: 100%;
          padding: 16px;
          border-radius: 14px;
          background: var(--sdg-color);
          color: white;
          border: none;
          font-weight: 700;
          font-size: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .btn-primary-sdg:hover {
          filter: brightness(1.1);
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        }

        .btn-secondary-sdg {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          background: #f5f5f7;
          color: #1d1d1f;
          border: 1px solid #e5e5e5;
          font-weight: 600;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-secondary-sdg:hover {
          background: #fff;
          border-color: #d2d2d7;
        }

        .empty-state {
          text-align: center;
          padding: 80px 40px;
          background: #fff;
          border-radius: 32px;
          border: 2px dashed #e5e5e5;
          color: #86868b;
        }

        .empty-state h3 {
          color: #1d1d1f;
          margin: 20px 0 10px;
          font-weight: 700;
        }

        .btn-link {
          background: none;
          border: none;
          color: #2563eb;
          font-weight: 600;
          text-decoration: underline;
          cursor: pointer;
          margin-top: 16px;
        }

        @media (max-width: 1024px) {
          .layout-grid {
            grid-template-columns: 1fr;
          }
          .info-section {
            position: static;
            order: -1;
            margin-bottom: 32px;
          }
        }

        @media (max-width: 640px) {
          .title-section h1 { font-size: 1.2rem; }
          .search-pill { width: 100%; }
          .mosaic-grid {
            grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
            gap: 10px;
          }
        }
      `}</style>
    </div>
  )
}

export default SDGDirectory
