import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaBrain, FaBuilding, FaProjectDiagram, FaGlobeAmericas, FaBook, FaChartLine, FaArrowRight, FaCheckCircle, FaNetworkWired } from 'react-icons/fa'

function Home() {
  const [countries, setCountries] = useState([])

  useEffect(() => {
    fetch('http://localhost:8000/api/countries/')
      .then(res => res.json())
      .then(data => setCountries(data))
      .catch(err => console.error('Error fetching countries:', err))
  }, [])

  const stats = [
    { icon: <FaBuilding />, number: '150+', label: 'Stakeholders', color: '#2563eb' },
    { icon: <FaProjectDiagram />, number: '320+', label: 'Projects', color: '#059669' },
    { icon: <FaGlobeAmericas />, number: '22', label: 'Arab Countries', color: '#7c3aed' },
    { icon: <FaBook />, number: '500+', label: 'Resources', color: '#f59e0b' }
  ]

  const features = [
    {
      icon: <FaBuilding />,
      title: 'Stakeholder Directory',
      desc: 'Discover AI labs, startups, and government agencies across the Arab region.',
      link: '/stakeholders',
      color: '#2563eb'
    },
    {
      icon: <FaProjectDiagram />,
      title: 'Project Stocktaking',
      desc: 'Register and share AI projects aligned with the Arab Common AI Strategy.',
      link: '/projects',
      color: '#059669'
    },
    {
      icon: <FaGlobeAmericas />,
      title: 'Interactive Knowledge Map',
      desc: 'Visualize AI activity across the region with our geospatial mapping tool.',
      link: '/map',
      color: '#7c3aed'
    },
    {
      icon: <FaBook />,
      title: 'Resource Library',
      desc: 'Access policy documents, white papers, research reports, and datasets.',
      link: '/resources',
      color: '#f59e0b'
    },
    {
      icon: <FaChartLine />,
      title: 'Analytics Dashboard',
      desc: 'Track regional AI maturity trends and impact metrics.',
      link: '/analytics',
      color: '#ec4899'
    }
  ]

  const benefits = [
    { icon: <FaNetworkWired />, title: 'Networking', desc: 'Connect with AI stakeholders across the region' },
    { icon: <FaCheckCircle />, title: 'Standards', desc: 'Align with international AI ethical standards' },
    { icon: <FaBrain />, title: 'Innovation', desc: 'Discover best practices and case studies' }
  ]

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-gradient"></div>
          <div className="hero-pattern"></div>
        </div>
        <div className="container hero-content">
          <div className="hero-badge">
            <span className="badge-dot"></span>
            AICTO Initiative
          </div>
          <h1 className="hero-title">
            Stocktaking of Arab Regional
            <span className="hero-title-gradient"> AI Initiatives</span>
          </h1>
          <p className="hero-desc">
            A central hub for mapping, documenting, and promoting the Artificial Intelligence
            ecosystem within the Arab region. Inspired by the ITU Stocktaking model.
          </p>
          <div className="hero-actions">
            <Link to="/projects" className="btn btn-primary btn-lg">
              Submit Your Project
              <FaArrowRight />
            </Link>
            <Link to="/map" className="btn btn-secondary btn-lg">
              Explore the Map
            </Link>
          </div>
          <div className="hero-stats">
            {stats.map((stat, index) => (
              <div key={index} className="hero-stat">
                <div className="hero-stat-icon" style={{ color: stat.color }}>
                  {stat.icon}
                </div>
                <div className="hero-stat-info">
                  <span className="hero-stat-number">{stat.number}</span>
                  <span className="hero-stat-label">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-scroll">
          <div className="scroll-indicator"></div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits section">
        <div className="container">
          <div className="benefits-grid">
            {benefits.map((benefit, index) => (
              <div key={index} className="benefit-card">
                <div className="benefit-icon">{benefit.icon}</div>
                <div className="benefit-content">
                  <h3>{benefit.title}</h3>
                  <p>{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Platform Modules</span>
            <h2 className="section-title">Everything You Need to Navigate Arab AI</h2>
            <p className="section-desc">
              Comprehensive tools and resources to explore, contribute, and grow within the Arab AI ecosystem.
            </p>
          </div>
          <div className="grid grid-3">
            {features.map((feature, index) => (
              <Link to={feature.link} key={index} className="feature-card">
                <div className="feature-icon-wrapper" style={{ background: `${feature.color}15`, color: feature.color }}>
                  <div className="feature-icon">{feature.icon}</div>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
                <div className="feature-link">
                  Learn More <FaArrowRight />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {/* Section 1 : Pays / Drapeaux */}
      <section
  style={{
    backgroundColor: "#1a2535",
    padding: "5rem 2rem",
    width: "100%",
  }}
>
  <div
    style={{
      maxWidth: "1100px",
      margin: "0 auto",
    }}
  >
    {/* Header */}
    <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
      <h2
        style={{
          fontSize: "2rem",
          fontWeight: "800",
          color: "#ffffff",
          textTransform: "uppercase",
          letterSpacing: "3px",
          marginBottom: "0.75rem",
        }}
      >
        Explore Country Data
      </h2>
      <p style={{ color: "#8899aa", fontSize: "1rem", margin: 0 }}>
        Access an in-depth, country-specific data for deeper insights.
      </p>
    </div>

    {/* Rows */}
    {[
      countries.slice(0, 8),
      countries.slice(8, 16),
      countries.slice(16, 23),
    ].map((row, rowIndex) => (
      <div
        key={rowIndex}
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "1.75rem",
          marginBottom: rowIndex < 2 ? "2.5rem" : "0",
          flexWrap: "wrap",
        }}
      >
        {row.map((country, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.65rem",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.querySelector("div").style.transform =
                "translateY(-5px) scale(1.07)";
              e.currentTarget.querySelector("div").style.boxShadow =
                "0 10px 30px rgba(0,0,0,0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.querySelector("div").style.transform =
                "translateY(0) scale(1)";
              e.currentTarget.querySelector("div").style.boxShadow =
                "0 4px 18px rgba(0,0,0,0.35)";
            }}
          >
            {/* Flag circle */}
            <div
              style={{
                width: "88px",
                height: "88px",
                borderRadius: "22px",
                overflow: "hidden",
                boxShadow: "0 4px 18px rgba(0,0,0,0.35)",
                transition: "transform 0.25s ease, box-shadow 0.25s ease",
                flexShrink: 0,
              }}
            >
              <img
                src={country.icon_url}
                alt={`${country.country} flag`}
                title={country.country}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </div>

            {/* Country name */}
            <span
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#a0b0c0",
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                textAlign: "center",
                maxWidth: "88px",
                lineHeight: "1.3",
              }}
            >
              {country.country}
            </span>
          </div>
        ))}
      </div>
    ))}
  </div>
</section>


{/* Section 2 : Join CTA */}
<section className="cta section">
  <div className="container">
    <div className="cta-card">
      <div className="cta-bg"></div>
      <div className="cta-content">
        <h2>Join the Arab AI Community</h2>
        <p>Be part of the regional initiative to accelerate AI adoption and innovation across the Arab world.</p>
        <div className="cta-actions">
          <Link to="/stakeholders" className="btn btn-primary btn-lg">
            Get Started
          </Link>
        </div>
      </div>
    </div>
  </div>
</section>

      <style>{`
        /* Hero Section */
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          overflow: hidden;
          padding: 120px 0 80px;
        }
        .hero-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
        }
        .hero-gradient {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse 80% 50% at 50% -20%, rgba(37, 99, 235, 0.15), transparent);
        }
        .hero-pattern {
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232563eb' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
          opacity: 0.5;
        }
        .hero-content {
          position: relative;
          z-index: 1;
          text-align: center;
          max-width: 900px;
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(37, 99, 235, 0.1);
          border: 1px solid rgba(37, 99, 235, 0.2);
          padding: 10px 24px;
          border-radius: 50px;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--primary-color);
          margin-bottom: 32px;
        }
        .badge-dot {
          width: 8px;
          height: 8px;
          background: var(--primary-color);
          border-radius: 50%;
          animation: pulse-glow 2s infinite;
        }
        .hero-title {
          font-size: 3.75rem;
          font-weight: 800;
          color: var(--gray-900);
          line-height: 1.15;
          margin-bottom: 24px;
          letter-spacing: -1px;
        }
        .hero-title-gradient {
          display: block;
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-desc {
          font-size: 1.25rem;
          color: var(--gray-600);
          line-height: 1.8;
          margin-bottom: 40px;
          max-width: 700px;
          margin-left: auto;
          margin-right: auto;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
          justify-content: center;
          margin-bottom: 60px;
        }
        .btn-lg {
          padding: 18px 36px;
          font-size: 1rem;
        }
        .hero-stats {
          display: flex;
          justify-content: center;
          gap: 48px;
          flex-wrap: wrap;
        }
        .hero-stat {
          display: flex;
          align-items: center;
          gap: 16px;
          background: var(--white);
          padding: 20px 28px;
          border-radius: 16px;
          box-shadow: var(--shadow-md);
          transition: var(--transition);
        }
        .hero-stat:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
        }
        .hero-stat-icon {
          font-size: 2rem;
        }
        .hero-stat-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .hero-stat-number {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--gray-900);
        }
        .hero-stat-label {
          font-size: 0.85rem;
          color: var(--gray-500);
          font-weight: 500;
        }
        .hero-scroll {
          position: absolute;
          bottom: 40px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 1;
        }
        .scroll-indicator {
          width: 28px;
          height: 48px;
          border: 2px solid var(--gray-300);
          border-radius: 20px;
          position: relative;
        }
        .scroll-indicator::before {
          content: '';
          position: absolute;
          top: 8px;
          left: 50%;
          transform: translateX(-50%);
          width: 4px;
          height: 8px;
          background: var(--gray-400);
          border-radius: 2px;
          animation: scrollBounce 2s infinite;
        }
        @keyframes scrollBounce {
          0%, 100% { transform: translateX(-50%) translateY(0); opacity: 1; }
          50% { transform: translateX(-50%) translateY(12px); opacity: 0.3; }
        }

        /* Benefits Section */
        .benefits {
          padding: 60px 0;
          margin-top: -40px;
        }
        .benefits-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
          max-width: 1000px;
          margin: 0 auto;
        }
        .benefit-card {
          display: flex;
          align-items: center;
          gap: 20px;
          background: var(--white);
          padding: 28px;
          border-radius: 16px;
          box-shadow: var(--shadow);
          border: 1px solid var(--gray-100);
          transition: var(--transition);
        }
        .benefit-card:hover {
          transform: translateX(8px);
          box-shadow: var(--shadow-md);
        }
        .benefit-icon {
          width: 56px;
          height: 56px;
          background: var(--gradient-primary);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 1.4rem;
          flex-shrink: 0;
        }
        .benefit-content h3 {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 4px;
        }
        .benefit-content p {
          font-size: 0.9rem;
          color: var(--gray-500);
        }

        /* Features Section */
        .feature-card {
          background: var(--white);
          padding: 36px;
          border-radius: 24px;
          box-shadow: var(--shadow);
          border: 1px solid var(--gray-100);
          transition: var(--transition);
          text-align: center;
          color: inherit;
        }
        .feature-card:hover {
          transform: translateY(-12px);
          box-shadow: var(--shadow-xl);
          border-color: transparent;
        }
        .feature-icon-wrapper {
          width: 72px;
          height: 72px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          font-size: 2rem;
          transition: var(--transition);
        }
        .feature-card:hover .feature-icon-wrapper {
          transform: scale(1.1) rotate(5deg);
        }
        .feature-card h3 {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 12px;
        }
        .feature-card p {
          color: var(--gray-500);
          line-height: 1.7;
          margin-bottom: 20px;
        }
        .feature-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--primary-color);
          font-weight: 600;
          font-size: 0.95rem;
          transition: var(--transition);
        }
        .feature-link svg {
          transition: transform 0.3s;
        }
        .feature-card:hover .feature-link svg {
          transform: translateX(6px);
        }
        .feature-card:hover .feature-link {
          color: var(--primary-dark);
        }

        /* CTA Section */
        .cta-card {
          position: relative;
          background: var(--gradient-primary);
          border-radius: 32px;
          padding: 60px;
          overflow: hidden;
        }
        .cta-bg {
          position: absolute;
          inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='50' cy='50' r='40' fill='none' stroke='white' stroke-opacity='0.1' stroke-width='0.5'/%3E%3Ccircle cx='50' cy='50' r='30' fill='none' stroke='white' stroke-opacity='0.1' stroke-width='0.5'/%3E%3Ccircle cx='50' cy='50' r='20' fill='none' stroke='white' stroke-opacity='0.1' stroke-width='0.5'/%3E%3C/svg%3E") center/200px repeat;
          opacity: 0.5;
        }
        .cta-content {
          position: relative;
          z-index: 1;
          text-align: center;
          max-width: 600px;
          margin: 0 auto;
        }
        .cta-content h2 {
          font-size: 2.25rem;
          font-weight: 800;
          color: white;
          margin-bottom: 16px;
        }
        .cta-content p {
          color: rgba(255, 255, 255, 0.9);
          font-size: 1.1rem;
          margin-bottom: 32px;
        }
        .cta .btn-primary {
          background: white;
          color: var(--primary-color);
        }
        .cta .btn-primary:hover {
          background: var(--gray-100);
        }

        .country-flags {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
          margin-bottom: 32px;
        }

        .country-flag {
          width: 64px;
          height: 48px;
          border-radius: 4px;
          object-fit: cover;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .country-flag:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
        }

        @media (max-width: 768px) {
        @media (max-width: 1024px) {
          .hero-title {
            font-size: 2.75rem;
          }
          .hero-stats {
            gap: 24px;
          }
        }
        @media (max-width: 768px) {
          .hero {
            padding: 100px 0 60px;
          }
          .hero-title {
            font-size: 2.25rem;
          }
          .hero-desc {
            font-size: 1.1rem;
          }
          .hero-actions {
            flex-direction: column;
            align-items: center;
          }
          .hero-stats {
            flex-direction: column;
            align-items: center;
          }
          .hero-stat {
            width: 100%;
            max-width: 280px;
          }
          .cta-card {
            padding: 40px 24px;
          }
        }
      `}</style>
    </div>
  )
}

export default Home