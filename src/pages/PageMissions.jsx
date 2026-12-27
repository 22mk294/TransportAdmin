import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { missionsApi } from '../api/client'
import { classeBadgeStatut, libelleStatut } from '../utils/format'

const FILTRES = [
  { valeur: '', label: 'Tous les statuts' },
  { valeur: 'en_attente', label: 'En attente' },
  { valeur: 'envoyee_au_chauffeur', label: 'Envoyée' },
  { valeur: 'demarree', label: 'Démarrée' },
  { valeur: 'terminee', label: 'Terminée' },
  { valeur: 'bloquee_pour_panne', label: 'Bloquée (panne)' }
]

export default function PageMissions() {
  const [missions, setMissions] = useState([])
  const [statut, setStatut] = useState('')
  const [erreur, setErreur] = useState('')

  async function charger(filtre = statut) {
    const data = await missionsApi.lister(filtre || undefined)
    setMissions(data.missions)
  }

  useEffect(() => {
    charger().catch((err) => setErreur(err.message))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <label className="text-sm space-y-1 w-full sm:max-w-xs">
          <span>Filtrer par statut</span>
          <select
            className="select"
            value={statut}
            onChange={(e) => {
              const valeur = e.target.value
              setStatut(valeur)
              charger(valeur).catch((err) => setErreur(err.message))
            }}
          >
            {FILTRES.map((f) => (
              <option key={f.valeur || 'tous'} value={f.valeur}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <Link to="/missions/nouvelle" className="btn btn-primary">
          <Plus size={16} />
          Créer une mission
        </Link>
      </div>

      {erreur && <p className="text-[var(--danger)]">{erreur}</p>}

      <div className="grid gap-3">
        {missions.map((m) => (
          <Link key={m.id} to={`/missions/${m.id}`} className="card-panel hover:border-[var(--accent)] transition">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-semibold text-lg">{m.titre}</p>
                <p className="text-sm text-[var(--muted)]">
                  {m.lieu_depart} → {m.lieu_arrivee}
                </p>
                <p className="text-sm mt-1">
                  {m.date_mission} · {m.heure_depart} · {m.chauffeur_prenom} {m.chauffeur_nom} ·{' '}
                  {m.vehicule_marque} {m.vehicule_plaque}
                </p>
              </div>
              <span className={`${classeBadgeStatut(m.statut)} h-fit`}>{libelleStatut(m.statut)}</span>
            </div>
          </Link>
        ))}
        {missions.length === 0 && (
          <p className="card-panel text-[var(--muted)] text-center">Aucune mission pour ce filtre.</p>
        )}
      </div>
    </div>
  )
}
