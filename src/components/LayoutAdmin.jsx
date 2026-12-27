import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  AlertTriangle,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Moon,
  Route,
  Sun,
  Truck,
  Users,
  X
} from 'lucide-react'
import HeaderAdmin from './HeaderAdmin'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const liens = [
  { to: '/', label: 'Tableau de bord', end: true, icone: LayoutDashboard },
  { to: '/chauffeurs', label: 'Chauffeurs', icone: Users },
  { to: '/vehicules', label: 'Véhicules', icone: Truck },
  { to: '/missions', label: 'Missions', icone: Route },
  { to: '/pannes', label: 'Pannes', icone: AlertTriangle },
  { to: '/statistiques', label: 'Statistiques', icone: BarChart3 }
]

export default function LayoutAdmin() {
  const { utilisateur, deconnexion } = useAuth()
  const { estSombre, basculer } = useTheme()
  const [menuOuvert, setMenuOuvert] = useState(false)

  useEffect(() => {
    function onResize() {
      if (window.innerWidth >= 1024) setMenuOuvert(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOuvert ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOuvert])

  function fermerMenu() {
    setMenuOuvert(false)
  }

  return (
    <div className="layout-admin">
      {menuOuvert && <div className="sidebar-backdrop" onClick={fermerMenu} />}

      <aside className={`sidebar-admin ${menuOuvert ? 'sidebar-ouverte' : ''}`}>
        <div className="sidebar-haut">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-2xl font-bold tracking-tight text-[var(--accent)]">Transpo</p>
              <p className="text-sm text-[var(--muted)]">Navigation</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                className="btn btn-icon btn-secondary"
                onClick={basculer}
                title={estSombre ? 'Thème clair' : 'Thème sombre'}
                aria-label={estSombre ? 'Thème clair' : 'Thème sombre'}
              >
                {estSombre ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                className="btn btn-icon btn-secondary lg:hidden"
                onClick={fermerMenu}
                aria-label="Fermer le menu"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {liens.map((lien) => {
            const Icone = lien.icone
            return (
              <NavLink
                key={lien.to}
                to={lien.to}
                end={lien.end}
                onClick={fermerMenu}
                className={({ isActive }) =>
                  `sidebar-lien ${isActive ? 'nav-active' : 'nav-idle'}`
                }
              >
                <Icone size={18} />
                {lien.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-bas">
          <p className="text-sm font-medium truncate">{utilisateur?.nom}</p>
          <p className="text-xs text-[var(--muted)] mb-3 truncate">{utilisateur?.email}</p>
          <button className="btn btn-secondary w-full" onClick={deconnexion}>
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="zone-principale">
        <HeaderAdmin onOuvrirMenu={() => setMenuOuvert(true)} />
        <main className="contenu-admin">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
