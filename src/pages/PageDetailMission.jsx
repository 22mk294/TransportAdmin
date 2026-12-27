import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Flag } from 'lucide-react'
import { missionsApi } from '../api/client'
import CarteMission from '../components/CarteMission'
import { libelleStatut } from '../utils/format'

export default function PageDetailMission() {
  const { id } = useParams()
  const [mission, setMission] = useState(null)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  async function charger() {
    const data = await missionsApi.obtenir(id)
    setMission(data.mission)
  }

  useEffect(() => {
    charger().catch((err) => setErreur(err.message))
  }, [id])

  async function terminer() {
    setErreur('')
    try {
      await missionsApi.terminer(id)
      setMessage('Mission terminée')
      await charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  if (erreur && !mission) return <p className="text-[var(--danger)]">{erreur}</p>
  if (!mission) return <p>Chargement…</p>

  return (
    <div className="space-y-6">
      <div className="flex justify-between gap-4 items-start">
        <div>
          <Link to="/missions" className="text-sm text-[var(--accent)] inline-flex items-center gap-1">
            <ArrowLeft size={16} />
            Missions
          </Link>
          <h1 className="text-3xl font-bold mt-2">{mission.titre}</h1>
          <p className="text-[var(--muted)]">{mission.description}</p>
        </div>
        <span className="badge">{libelleStatut(mission.statut)}</span>
      </div>

      {(erreur || message) && (
        <p className={erreur ? 'text-[var(--danger)]' : 'text-[var(--accent-dark)]'}>{erreur || message}</p>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card-panel space-y-2 text-sm">
          <p>
            <strong>Trajet :</strong> {mission.lieu_depart} → {mission.lieu_arrivee}
          </p>
          <p>
            <strong>Date :</strong> {mission.date_mission} à {mission.heure_depart}
          </p>
          <p>
            <strong>Chauffeur :</strong> {mission.chauffeur_prenom} {mission.chauffeur_nom} ({mission.chauffeur_email})
          </p>
          <p>
            <strong>Véhicule :</strong> {mission.vehicule_marque} {mission.vehicule_modele} · {mission.vehicule_plaque}
          </p>
          <p>
            <strong>Passagers :</strong> {mission.nombre_passagers}
          </p>
          {['demarree', 'bloquee_pour_panne'].includes(mission.statut) && (
            <button className="btn btn-primary mt-3" onClick={terminer}>
              <Flag size={16} />
              Terminer la mission
            </button>
          )}
        </div>
        <CarteMission
          hauteur={360}
          depart={{ lat: Number(mission.latitude_depart), lng: Number(mission.longitude_depart) }}
          arrivee={{ lat: Number(mission.latitude_arrivee), lng: Number(mission.longitude_arrivee) }}
        />
      </div>
    </div>
  )
}
