import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts'

const sectorData = [
  { name: 'Health', value: 85, color: '#ef4444' },
  { name: 'EduTech', value: 72, color: '#f59e0b' },
  { name: 'Finance', value: 68, color: '#7c3aed' },
  { name: 'Agriculture', value: 54, color: '#059669' },
  { name: 'Transportation', value: 45, color: '#2563eb' },
  { name: 'Energy', value: 38, color: '#ec4899' },
  { name: 'Security', value: 32, color: '#6366f1' },
  { name: 'Environment', value: 28, color: '#14b8a6' }
]

const techData = [
  { name: 'Machine Learning', value: 156 },
  { name: 'Computer Vision', value: 124 },
  { name: 'NLP', value: 98 },
  { name: 'Deep Learning', value: 87 },
  { name: 'Robotics', value: 45 },
  { name: 'Speech Recognition', value: 32 }
]

const trendData = [
  { year: '2020', projects: 45, startups: 12 },
  { year: '2021', projects: 78, startups: 28 },
  { year: '2022', projects: 145, startups: 52 },
  { year: '2023', projects: 245, startups: 89 },
  { year: '2024', projects: 380, startups: 142 }
]

const countryActivity = [
  { country: 'Egypt', activity: 92, color: '#2563eb' },
  { country: 'UAE', activity: 88, color: '#059669' },
  { country: 'Saudi Arabia', activity: 85, color: '#7c3aed' },
  { country: 'Qatar', activity: 72, color: '#f59e0b' },
  { country: 'Morocco', activity: 68, color: '#ef4444' },
  { country: 'Jordan', activity: 58, color: '#ec4899' }
]

const COLORS = ['#2563eb', '#059669', '#f59e0b', '#ef4444', '#7c3aed', '#ec4899', '#6366f1', '#14b8a6']

function Analytics() {
  const kpis = [
    { label: 'Total Projects', value: '415', change: '+32%', icon: '📊', color: '#2563eb' },
    { label: 'Active Startups', value: '142', change: '+28%', icon: '🚀', color: '#059669' },
    { label: 'Research Labs', value: '48', change: '+15%', icon: '🔬', color: '#7c3aed' },
    { label: 'Countries', value: '22', change: '+0', icon: '🌍', color: '#f59e0b' }
  ]

  return (
    <div className="analytics">
      <section className="page-hero">
        <div className="page-hero-bg"></div>
        <div className="container">
          <div className="page-hero-content">
            <h1>Analytics Dashboard</h1>
            <p>Regional AI maturity trends and impact metrics</p>
          </div>
        </div>
      </section>

      <section className="analytics-content section">
        <div className="container">
          <div className="kpi-grid grid grid-4">
            {kpis.map((kpi, index) => (
              <div key={index} className="kpi-card">
                <div className="kpi-icon" style={{ background: `${kpi.color}15`, color: kpi.color }}>
                  {kpi.icon}
                </div>
                <div className="kpi-value">{kpi.value}</div>
                <div className="kpi-label">{kpi.label}</div>
                <div className={`kpi-change ${kpi.change.startsWith('+') ? 'positive' : 'neutral'}`}>
                  {kpi.change} vs last year
                </div>
              </div>
            ))}
          </div>

          <div className="charts-grid">
            <div className="chart-card large">
              <div className="chart-header">
                <h3>Growth Trend (2020-2024)</h3>
                <p>Projects and startups over time</p>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorStartups" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="projects" stroke="#2563eb" fillOpacity={1} fill="url(#colorProjects)" strokeWidth={3} name="Projects" />
                  <Area type="monotone" dataKey="startups" stroke="#059669" fillOpacity={1} fill="url(#colorStartups)" strokeWidth={3} name="Startups" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <div className="chart-header">
                <h3>Projects by Sector</h3>
                <p>Distribution across industries</p>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={sectorData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={true} vertical={false} />
                  <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                  <YAxis dataKey="name" type="category" width={110} stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {sectorData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <div className="chart-header">
                <h3>Technology Distribution</h3>
                <p>Most used AI technologies</p>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={techData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {techData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="chart-legend">
                {techData.map((item, index) => (
                  <div key={index} className="legend-item">
                    <span className="legend-dot" style={{ background: COLORS[index % COLORS.length] }}></span>
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="chart-card">
              <div className="chart-header">
                <h3>Top Countries by Activity</h3>
                <p>AI ecosystem maturity</p>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={countryActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis dataKey="country" stroke="#9ca3af" fontSize={11} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Bar dataKey="activity" radius={[8, 8, 0, 0]}>
                    {countryActivity.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="insights-section">
            <div className="insights-header">
              <h2>Key Insights</h2>
              <p>Important findings from the Arab AI ecosystem analysis</p>
            </div>
            <div className="insights-grid">
              <div className="insight-card">
                <div className="insight-icon">📈</div>
                <h4>Growing Ecosystem</h4>
                <p>The Arab AI ecosystem has grown by <strong>155%</strong> since 2020, with increasing participation from the private sector.</p>
              </div>
              <div className="insight-card">
                <div className="insight-icon">🎯</div>
                <h4>Health Sector Focus</h4>
                <p>Healthcare AI represents <strong>20%</strong> of all regional initiatives, driven by pandemic response and digital health transformation.</p>
              </div>
              <div className="insight-card">
                <div className="insight-icon">🌍</div>
                <h4>Geographic Distribution</h4>
                <p><strong>5 countries</strong> account for 70% of AI activity, with Egypt and UAE leading in project count.</p>
              </div>
              <div className="insight-card">
                <div className="insight-icon">💡</div>
                <h4>Technology Leaders</h4>
                <p><strong>Machine Learning</strong> dominates with 38% of all projects, followed by Computer Vision at 30%.</p>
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
          background: radial-gradient(ellipse 60% 80% at 50% 100%, rgba(236, 72, 153, 0.2), transparent);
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

        .analytics-content {
          margin-top: -40px;
        }
        .kpi-grid {
          margin-bottom: 40px;
        }
        .kpi-card {
          background: var(--white);
          border-radius: 20px;
          padding: 28px;
          text-align: center;
          box-shadow: var(--shadow);
          border: 1px solid var(--gray-100);
          transition: var(--transition);
        }
        .kpi-card:hover {
          transform: translateY(-6px);
          box-shadow: var(--shadow-xl);
        }
        .kpi-icon {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          margin: 0 auto 16px;
        }
        .kpi-value {
          font-size: 2.5rem;
          font-weight: 800;
          color: var(--gray-900);
          margin-bottom: 4px;
        }
        .kpi-label {
          font-size: 0.95rem;
          color: var(--gray-500);
          margin-bottom: 12px;
        }
        .kpi-change {
          display: inline-block;
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .kpi-change.positive {
          background: rgba(5, 150, 105, 0.1);
          color: var(--secondary-color);
        }
        .kpi-change.neutral {
          background: var(--gray-100);
          color: var(--gray-500);
        }

        .charts-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          margin-bottom: 48px;
        }
        .chart-card {
          background: var(--white);
          border-radius: 20px;
          padding: 28px;
          box-shadow: var(--shadow);
          border: 1px solid var(--gray-100);
        }
        .chart-card.large {
          grid-column: 1 / -1;
        }
        .chart-header {
          margin-bottom: 24px;
        }
        .chart-header h3 {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 4px;
        }
        .chart-header p {
          font-size: 0.9rem;
          color: var(--gray-500);
        }
        .chart-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 20px;
          justify-content: center;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          color: var(--gray-600);
        }
        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .insights-section {
          background: var(--white);
          border-radius: 24px;
          padding: 48px;
          box-shadow: var(--shadow);
        }
        .insights-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .insights-header h2 {
          font-size: 2rem;
          font-weight: 800;
          color: var(--gray-900);
          margin-bottom: 8px;
        }
        .insights-header p {
          color: var(--gray-500);
        }
        .insights-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
        }
        .insight-card {
          padding: 28px;
          background: var(--gray-50);
          border-radius: 16px;
          transition: var(--transition);
        }
        .insight-card:hover {
          background: var(--gray-100);
          transform: translateY(-4px);
        }
        .insight-icon {
          font-size: 2rem;
          margin-bottom: 16px;
        }
        .insight-card h4 {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: 12px;
        }
        .insight-card p {
          color: var(--gray-600);
          line-height: 1.7;
          font-size: 0.95rem;
        }
        .insight-card strong {
          color: var(--primary-color);
        }

        @media (max-width: 1024px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 768px) {
          .page-hero h1 {
            font-size: 2.25rem;
          }
          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .insights-section {
            padding: 32px 24px;
          }
        }
      `}</style>
    </div>
  )
}

export default Analytics