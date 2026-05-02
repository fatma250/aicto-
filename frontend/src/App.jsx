import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import StakeholderDirectory from './pages/StakeholderDirectory'
import ProjectStocktaking from './pages/ProjectStocktaking'
import KnowledgeMap from './pages/KnowledgeMap'
import ResourceLibrary from './pages/ResourceLibrary'
import Analytics from './pages/Analytics'
import Profile from './pages/Profile'

function App() {
  return (
    <div className="app">
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 160px)' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/stakeholders" element={<StakeholderDirectory />} />
          <Route path="/projects" element={<ProjectStocktaking />} />
          <Route path="/map" element={<KnowledgeMap />} />
          <Route path="/resources" element={<ResourceLibrary />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App