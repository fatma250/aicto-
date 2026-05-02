import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaUser, FaBriefcase, FaMapMarkerAlt, FaGlobe, FaBuilding, FaIndustry,
  FaEnvelope, FaPhone, FaEdit, FaCog, FaRocket, FaShareAlt, FaSyncAlt,
  FaArrowRight, FaStar, FaSignOutAlt
} from 'react-icons/fa'

function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user')
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token')
    if (!token || !storedUser) {
      navigate('/')
      return
    }
    try {
      setUser(JSON.parse(storedUser))
    } catch {
      navigate('/')
    }
    setLoading(false)
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('token_type')
    localStorage.removeItem('user')
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('token_type')
    sessionStorage.removeItem('user')
    navigate('/')
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const initials = (user.organization_name || user.email || 'U').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
  const sectorTags = user.sector ? user.sector.split(/[,;]+/).map(s => s.trim()).filter(Boolean) : []

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-banner">
          <button className="profile-edit-btn" aria-label="Edit profile">
            <svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </div>

        <div className="profile-body">
          <div className="profile-avatar-wrap">
            {user.logo ? (
              <img src={user.logo} alt={user.organization_name} className="profile-avatar-img" />
            ) : (
              <div className="profile-avatar-placeholder">
                <svg viewBox="0 0 80 90" fill="none">
                  <ellipse cx="40" cy="28" rx="18" ry="18" fill="#94a3b8"/>
                  <ellipse cx="40" cy="80" rx="34" ry="24" fill="#94a3b8"/>
                </svg>
              </div>
            )}
          </div>

          <div className="profile-info-row">
            <div className="profile-info">
              <h1>{user.organization_name || 'Organization'}</h1>
              <p className="profile-org-type">{user.organization_type}</p>
              <p className="profile-location">
                {user.city && user.country ? `${user.city}, ${user.country}` : user.country || user.city || 'Not specified'}
              </p>
            </div>
            <div className="profile-role-block">
              <div className="profile-role-label">
                Current role
                <svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
              </div>
              <span className="profile-role-pill">{user.role === 'admin' ? 'Administrator' : 'Organization'}</span>
            </div>
          </div>

          <div className="profile-btn-row">
            <button className="profile-btn profile-btn-dark">
              <FaEdit size={14} /> Edit Profile
            </button>
            <button className="profile-btn profile-btn-outline">
              <FaCog size={14} /> Settings
            </button>
          </div>

          {sectorTags.length > 0 && (
            <>
              <div className="profile-skills-section">
                <div className="profile-skills-label">
                  <FaStar size={12} />
                  Sectors & Expertise
                </div>
                <div className="profile-skills-pills">
                  {sectorTags.map((tag, i) => (
                    <span key={i} className="profile-skill-pill">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="profile-divider"></div>
            </>
          )}

          <div className="profile-details-grid">
            <div className="profile-detail-item">
              <FaEnvelope className="profile-detail-icon" />
              <div>
                <span className="profile-detail-label">Email</span>
                <span className="profile-detail-value">{user.email || 'Not provided'}</span>
              </div>
            </div>
            <div className="profile-detail-item">
              <FaPhone className="profile-detail-icon" />
              <div>
                <span className="profile-detail-label">Phone</span>
                <span className="profile-detail-value">{user.phone || 'Not provided'}</span>
              </div>
            </div>
            {user.website && (
              <div className="profile-detail-item">
                <FaGlobe className="profile-detail-icon" />
                <div>
                  <span className="profile-detail-label">Website</span>
                  <span className="profile-detail-value">
                    <a href={user.website} target="_blank" rel="noopener noreferrer">{user.website}</a>
                  </span>
                </div>
              </div>
            )}
            {user.address && (
              <div className="profile-detail-item">
                <FaMapMarkerAlt className="profile-detail-icon" />
                <div>
                  <span className="profile-detail-label">Address</span>
                  <span className="profile-detail-value">{user.address}</span>
                </div>
              </div>
            )}
          </div>

          <div className="profile-divider"></div>

          <div className="profile-actions">
            <div className="profile-action-card">
              <div className="profile-action-icon-wrap">
                <FaRocket size={20} />
              </div>
              <h3>Ready for work</h3>
              <p>Show partners that you're open to collaboration.</p>
              <div className="profile-arrow-btn">
                <svg viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </div>
            </div>
            <div className="profile-action-card">
              <div className="profile-action-icon-wrap">
                <FaShareAlt size={20} />
              </div>
              <h3>Share posts</h3>
              <p>Share latest news to get connected with others.</p>
              <div className="profile-arrow-btn">
                <svg viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </div>
            </div>
            <div className="profile-action-card">
              <div className="profile-action-icon-wrap">
                <FaSyncAlt size={20} />
              </div>
              <h3>Update profile</h3>
              <p>Keep your profile updated so partners know you better.</p>
              <div className="profile-arrow-btn">
                <svg viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </div>
            </div>
          </div>

          <div className="profile-divider"></div>

          <button className="profile-logout-btn" onClick={handleLogout}>
            <FaSignOutAlt size={16} />
            Logout
          </button>
        </div>
      </div>

      <style>{`
        .profile-page {
          background: var(--gray-50);
          min-height: calc(100vh - 80px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .profile-loading {
          text-align: center;
          color: var(--gray-500);
        }
        .profile-loading .spinner {
          width: 36px;
          height: 36px;
          border: 3px solid var(--gray-200);
          border-top-color: var(--primary-color);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          margin: 0 auto 12px;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .profile-card {
          background: var(--white);
          border-radius: var(--radius, 20px);
          box-shadow: var(--shadow-md);
          width: 100%;
          max-width: 680px;
          overflow: hidden;
          animation: fadeUp 0.5s ease both;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .profile-banner {
          position: relative;
          height: 140px;
          background: linear-gradient(
            135deg,
            #2563eb 0%,
            #059669 25%,
            #06b6d4 45%,
            #8b5cf6 65%,
            #ec4899 85%,
            #f59e0b 100%
          );
        }
        .profile-edit-btn {
          position: absolute;
          top: 14px; right: 14px;
          width: 36px; height: 36px;
          background: rgba(255,255,255,0.25);
          backdrop-filter: blur(8px);
          border: 1.5px solid rgba(255,255,255,0.5);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: background 0.2s;
        }
        .profile-edit-btn:hover { background: rgba(255,255,255,0.45); }
        .profile-edit-btn svg { width: 16px; height: 16px; stroke: #fff; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .profile-body {
          padding: 0 24px 24px;
        }
        .profile-avatar-wrap {
          margin-top: -48px;
          margin-bottom: 12px;
        }
        .profile-avatar-img {
          width: 96px; height: 96px;
          border-radius: 50%;
          border: 4px solid #fff;
          box-shadow: 0 2px 12px rgba(0,0,0,0.12);
          object-fit: cover;
        }
        .profile-avatar-placeholder {
          width: 96px; height: 96px;
          border-radius: 50%;
          border: 4px solid #fff;
          box-shadow: 0 2px 12px rgba(0,0,0,0.12);
          background: #cbd5e1;
          display: flex; align-items: center; justify-content: center;
          overflow: hidden;
        }
        .profile-avatar-placeholder svg {
          width: 68px;
        }
        .profile-info-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }
        .profile-info h1 {
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--gray-900);
          line-height: 1.1;
          letter-spacing: -0.02em;
        }
        .profile-org-type {
          font-size: 0.875rem;
          color: var(--primary-color);
          font-weight: 600;
          margin-top: 3px;
        }
        .profile-location {
          font-size: 0.875rem;
          color: var(--gray-500);
          margin-top: 2px;
        }
        .profile-role-block {
          text-align: right;
          flex-shrink: 0;
        }
        .profile-role-label {
          font-size: 0.72rem;
          color: var(--gray-500);
          letter-spacing: 0.04em;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 4px;
          margin-bottom: 6px;
        }
        .profile-role-label svg { width: 13px; height: 13px; stroke: var(--gray-500); fill: none; stroke-width: 1.8; }
        .profile-role-pill {
          display: inline-block;
          background: var(--gray-100);
          border: 1.5px solid var(--gray-200);
          border-radius: 999px;
          padding: 6px 16px;
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--gray-900);
        }
        .profile-btn-row {
          display: flex;
          gap: 10px;
          margin-top: 18px;
        }
        .profile-btn {
          padding: 10px 22px;
          border-radius: 999px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          border: 2px solid transparent;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: transform 0.15s, box-shadow 0.15s;
          font-family: inherit;
        }
        .profile-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .profile-btn-dark { background: var(--gray-900); color: #fff; }
        .profile-btn-outline { background: #fff; color: var(--gray-900); border-color: var(--gray-200); }
        .profile-skills-section {
          margin-top: 20px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
        }
        .profile-skills-label {
          font-size: 0.72rem;
          color: var(--gray-500);
          letter-spacing: 0.04em;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .profile-skills-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: flex-end;
        }
        .profile-skill-pill {
          background: rgba(37, 99, 235, 0.08);
          border: 1.5px solid rgba(37, 99, 235, 0.2);
          border-radius: 999px;
          padding: 5px 14px;
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--primary-color);
        }
        .profile-divider { height: 1px; background: var(--gray-100); margin: 20px 0; }
        .profile-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .profile-detail-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .profile-detail-icon {
          width: 18px;
          height: 18px;
          color: var(--gray-400);
          flex-shrink: 0;
          margin-top: 2px;
        }
        .profile-detail-label {
          display: block;
          font-size: 0.72rem;
          color: var(--gray-500);
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .profile-detail-value {
          display: block;
          font-size: 0.875rem;
          color: var(--gray-800);
          font-weight: 500;
          margin-top: 2px;
          word-break: break-all;
        }
        .profile-detail-value a {
          color: var(--primary-color);
          text-decoration: none;
        }
        .profile-detail-value a:hover {
          text-decoration: underline;
        }
        .profile-actions {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .profile-action-card {
          background: var(--gray-50);
          border-radius: 14px;
          border: 1.5px solid var(--gray-200);
          padding: 14px 14px 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          cursor: pointer;
          transition: box-shadow 0.2s, transform 0.15s;
        }
        .profile-action-card:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(0,0,0,0.07); }
        .profile-action-icon-wrap {
          width: 36px;
          height: 36px;
          background: var(--white);
          border: 1.5px solid var(--gray-200);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gray-600);
          margin-bottom: 4px;
        }
        .profile-action-card h3 {
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--gray-900);
        }
        .profile-action-card p {
          font-size: 0.72rem;
          color: var(--gray-500);
          line-height: 1.4;
          flex: 1;
        }
        .profile-arrow-btn {
          width: 32px; height: 32px;
          background: #fff;
          border: 1.5px solid var(--gray-200);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          align-self: flex-end;
          margin-top: 4px;
        }
        .profile-arrow-btn svg { width: 14px; height: 14px; stroke: var(--gray-900); fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .profile-logout-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 12px;
          border-radius: 12px;
          border: 1.5px solid rgba(239, 68, 68, 0.2);
          background: rgba(239, 68, 68, 0.05);
          color: #ef4444;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
          font-family: inherit;
          margin-top: 8px;
        }
        .profile-logout-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.3);
        }
        @media (max-width: 640px) {
          .profile-page { padding: 16px; }
          .profile-body { padding: 0 16px 16px; }
          .profile-info-row { flex-direction: column; }
          .profile-role-block { text-align: left; }
          .profile-role-label { justify-content: flex-start; }
          .profile-details-grid { grid-template-columns: 1fr; }
          .profile-actions { grid-template-columns: 1fr; }
          .profile-info h1 { font-size: 1.3rem; }
        }
      `}</style>
    </div>
  )
}

export default Profile
