import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { LogIn, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function PageConnexion() {
  const { utilisateur, connexion } = useAuth()
  const { estSombre, basculer } = useTheme()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@transpo.local')
  const [motDePasse, setMotDePasse] = useState('Admin123!')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  if (utilisateur) return <Navigate to="/" replace />

  async function soumettre(e) {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      await connexion(email, motDePasse)
      navigate('/')
    } catch (err) {
      setErreur(err.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-4 relative">
      <button
        className="btn btn-icon btn-secondary absolute top-4 right-4"
        onClick={basculer}
        title={estSombre ? 'Thème clair' : 'Thème sombre'}
        aria-label="Basculer le thème"
      >
        {estSombre ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <form onSubmit={soumettre} className="card-panel w-full max-w-md space-y-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--accent)]">Transpo</h1>
          <p className="text-[var(--muted)]">Connexion administrateur</p>
        </div>
        {erreur && <p className="text-sm text-[var(--danger)]">{erreur}</p>}
        <label className="block space-y-1 text-sm">
          <span>Email</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Mot de passe</span>
          <input
            className="input"
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
          />
        </label>
        <button className="btn btn-primary w-full" disabled={chargement}>
          <LogIn size={16} />
          {chargement ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </div>
  )
}
