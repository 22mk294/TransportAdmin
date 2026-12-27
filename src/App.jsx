import { Navigate, Route, Routes } from 'react-router-dom'
import LayoutAdmin from './components/LayoutAdmin'
import { useAuth } from './context/AuthContext'
import PageChauffeurs from './pages/PageChauffeurs'
import PageConnexion from './pages/PageConnexion'
import PageDetailMission from './pages/PageDetailMission'
import PageMissions from './pages/PageMissions'
import PageNouvelleMission from './pages/PageNouvelleMission'
import PagePannes from './pages/PagePannes'
import PageStatistiques from './pages/PageStatistiques'
import PageTableauDeBord from './pages/PageTableauDeBord'
import PageVehicules from './pages/PageVehicules'

function RouteProtegee({ children }) {
  const { utilisateur, chargement } = useAuth()
  if (chargement) return <p className="p-8">Chargement…</p>
  if (!utilisateur) return <Navigate to="/connexion" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/connexion" element={<PageConnexion />} />
      <Route
        path="/"
        element={
          <RouteProtegee>
            <LayoutAdmin />
          </RouteProtegee>
        }
      >
        <Route index element={<PageTableauDeBord />} />
        <Route path="chauffeurs" element={<PageChauffeurs />} />
        <Route path="vehicules" element={<PageVehicules />} />
        <Route path="missions" element={<PageMissions />} />
        <Route path="missions/nouvelle" element={<PageNouvelleMission />} />
        <Route path="missions/:id" element={<PageDetailMission />} />
        <Route path="pannes" element={<PagePannes />} />
        <Route path="statistiques" element={<PageStatistiques />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
