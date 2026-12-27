import { useEffect, useState } from 'react'
import { statistiquesApi } from '../api/client'
import GraphiqueBarres from '../components/GraphiqueBarres'

export default function PageStatistiques() {
  const [stats, setStats] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    statistiquesApi
      .tableauDeBord()
      .then((d) => setStats(d.statistiques))
      .catch((err) => setErreur(err.message))
  }, [])

  if (erreur) return <p className="text-[var(--danger)]">{erreur}</p>
  if (!stats) return <p>Chargement…</p>

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card-panel">
          <p className="text-sm text-[var(--muted)]">Total passagers</p>
          <p className="text-4xl font-bold text-[var(--accent)]">{stats.totalPassagers}</p>
        </div>
        <div className="card-panel">
          <p className="text-sm text-[var(--muted)]">Total pannes</p>
          <p className="text-4xl font-bold text-[var(--accent)]">{stats.totalPannes}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <GraphiqueBarres titre="Missions créées / jour" lignes={stats.missionsParJour} clePeriode="jour" />
        <GraphiqueBarres
          titre="Missions terminées / jour"
          lignes={stats.missionsTermineesParJour}
          clePeriode="jour"
          couleur="#93c5fd"
        />
        <GraphiqueBarres titre="Missions / semaine" lignes={stats.missionsParSemaine} clePeriode="semaine" />
        <GraphiqueBarres titre="Missions / mois" lignes={stats.missionsParMois} clePeriode="mois" couleur="#1d4ed8" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card-panel">
          <h2 className="font-semibold mb-3">Véhicules les plus utilisés</h2>
          <ul className="space-y-2 text-sm">
            {stats.vehiculesPlusUtilises.map((v) => (
              <li key={v.id} className="flex justify-between border-b border-[var(--line)] pb-2">
                <span>
                  {v.marque} {v.modele} ({v.plaque})
                </span>
                <strong className="text-[var(--accent)]">{v.total_missions}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-panel">
          <h2 className="font-semibold mb-3">Chauffeurs les plus actifs</h2>
          <ul className="space-y-2 text-sm">
            {stats.chauffeursPlusUtilises.map((c) => (
              <li key={c.id} className="flex justify-between border-b border-[var(--line)] pb-2">
                <span>
                  {c.prenom} {c.nom} {c.postnom}
                </span>
                <strong className="text-[var(--accent)]">{c.total_missions}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
