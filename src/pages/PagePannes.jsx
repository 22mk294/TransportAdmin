import { useEffect, useState } from 'react'
import { CheckCircle2, Clock3, Siren } from 'lucide-react'
import { pannesApi } from '../api/client'
import { libelleStatut } from '../utils/format'

const ACTIONS = [
  { statut: 'signalee', icone: Siren, label: 'Signalée' },
  { statut: 'en traitement', icone: Clock3, label: 'En traitement' },
  { statut: 'resolue', icone: CheckCircle2, label: 'Résolue' }
]

export default function PagePannes() {
  const [pannes, setPannes] = useState([])
  const [erreur, setErreur] = useState('')

  async function charger() {
    const data = await pannesApi.lister()
    setPannes(data.pannes)
  }

  useEffect(() => {
    charger().catch((err) => setErreur(err.message))
  }, [])

  async function changerStatut(id, statut) {
    try {
      await pannesApi.statut(id, statut)
      await charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  return (
    <div className="space-y-6">
      {erreur && <p className="text-[var(--danger)]">{erreur}</p>}

      <div className="grid gap-3">
        {pannes.map((p) => (
          <div key={p.id} className="card-panel">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-semibold text-lg">{p.motif}</p>
                <p className="text-sm text-[var(--muted)]">{p.description}</p>
                <p className="text-sm mt-2">
                  Mission: {p.mission_titre} · {p.chauffeur_nom} · {p.vehicule_marque} {p.vehicule_plaque}
                </p>
                <p className="text-xs text-[var(--muted)] mt-1">{new Date(p.date_signalement).toLocaleString()}</p>
              </div>
              <span className="badge h-fit">{libelleStatut(p.statut)}</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {ACTIONS.map(({ statut, icone: Icone, label }) => (
                <button
                  key={statut}
                  className={`btn ${p.statut === statut ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => changerStatut(p.id, statut)}
                  title={label}
                >
                  <Icone size={16} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}
        {pannes.length === 0 && <p className="text-[var(--muted)]">Aucune panne pour le moment.</p>}
      </div>
    </div>
  )
}
