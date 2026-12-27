import { useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'

const titres = {
  '/': 'Tableau de bord',
  '/chauffeurs': 'Chauffeurs',
  '/vehicules': 'Véhicules',
  '/missions': 'Missions',
  '/missions/nouvelle': 'Nouvelle mission',
  '/pannes': 'Pannes',
  '/statistiques': 'Statistiques'
}

function titreDepuisChemin(pathname) {
  if (titres[pathname]) return titres[pathname]
  if (pathname.startsWith('/missions/')) return 'Détail mission'
  return 'Administration'
}

export default function HeaderAdmin({ onOuvrirMenu }) {
  const { pathname } = useLocation()
  const titre = titreDepuisChemin(pathname)

  return (
    <header className="header-admin">
      <div className="header-admin-gauche">
        <button
          className="btn btn-icon btn-secondary header-menu-btn"
          onClick={onOuvrirMenu}
          aria-label="Ouvrir le menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <p className="header-admin-titre">{titre}</p>
          <p className="header-admin-sous-titre">Espace administrateur</p>
        </div>
      </div>
    </header>
  )
}
