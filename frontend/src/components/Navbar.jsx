import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaBrain, FaBars, FaTimes, FaChevronDown } from 'react-icons/fa'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/stakeholders', label: 'Stakeholders' },
    { path: '/projects', label: 'Projects' },
    { path: '/map', label: 'Map' },
    { path: '/resources', label: 'Resources' },
    { path: '/analytics', label: 'Analytics' }
  ]

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <FaBrain />
          </div>
          <div className="logo-text">
            <span className="logo-main">SARAI</span>
            <span className="logo-sub">Arab AI Initiative</span>
          </div>
        </Link>

        <div className="nav-center">
          <ul className="nav-links">
            {navLinks.map(link => (
              <li key={link.path}>
                <Link to={link.path} className="nav-link">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="nav-actions">
          <button className="btn btn-secondary nav-cta">
            Submit Project
          </button>
          <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      <style>{`
        .navbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }
        .navbar-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo-icon {
          width: 48px;
          height: 48px;
          background: var(--gradient-primary);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 1.5rem;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }
        .logo-text {
          display: flex;
          flex-direction: column;
        }
        .logo-main {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--gray-900);
          letter-spacing: -0.5px;
        }
        .logo-sub {
          font-size: 0.7rem;
          color: var(--gray-500);
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .nav-center {
          display: flex;
          align-items: center;
        }
        .nav-links {
          display: flex;
          list-style: none;
          gap: 8px;
        }
        .nav-link {
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: 500;
          color: var(--gray-600);
          transition: var(--transition);
          font-size: 0.95rem;
        }
        .nav-link:hover {
          background: var(--gray-100);
          color: var(--primary-color);
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .nav-cta {
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
        }
        .mobile-toggle {
          display: none;
          background: none;
          border: none;
          font-size: 1.4rem;
          cursor: pointer;
          color: var(--gray-700);
          padding: 8px;
        }
        @media (max-width: 1024px) {
          .nav-center {
            display: none;
          }
          .nav-cta {
            display: none;
          }
          .mobile-toggle {
            display: flex;
          }
        }
        @media (max-width: 768px) {
          .navbar-content {
            padding: 12px 16px;
          }
          .logo-sub {
            display: none;
          }
        }
      `}</style>
    </nav>
  )
}

export default Navbar