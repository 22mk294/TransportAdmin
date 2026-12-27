import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { chauffeursApi, missionsApi, vehiculesApi } from '../api/client'
import CarteMission from '../components/CarteMission'

export default function PageNouvelleMission() {
  const navigate = useNavigate()
  const [chauffeurs, setChauffeurs] = useState([])
  const [vehicules, setVehicules] = useState([])
  const [pointActif, setPointActif] = useState('depart')
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState({
    titre: '',
    description: '',
    lieuDepart: '',
    lieuArrivee: '',
    latitudeDepart: -11.6609,
    longitudeDepart: 27.4794,
    latitudeArrivee: -12.2266,
    longitudeArrivee: 27.8094,
    dateMission: '',
    heureDepart: '08:00:00',
    idChauffeur: '',
    idVehicule: '',
    statut: 'envoyee_au_chauffeur'
  })

  useEffect(() => {
    Promise.all([chauffeursApi.lister(), vehiculesApi.lister('disponible')])
      .then(([c, v]) => {
        setChauffeurs(c.chauffeurs.filter((x) => x.statut === 'actif'))
        setVehicules(v.vehicules)
      })
      .catch((err) => setErreur(err.message))
  }, [])

  function maj(champ, valeur) {
    setForm((f) => ({ ...f, [champ]: valeur }))
  }

  function choisirVehicule(idVehicule) {
    const vehicule = vehicules.find((v) => String(v.id) === String(idVehicule))
    setForm((f) => ({
      ...f,
      idVehicule,
      idChauffeur: vehicule?.id_chauffeur ? String(vehicule.id_chauffeur) : f.idChauffeur
    }))
  }

  function choisirPoint(latlng) {
    if (pointActif === 'depart') {
      setForm((f) => ({
        ...f,
        latitudeDepart: Number(latlng.lat.toFixed(7)),
        longitudeDepart: Number(latlng.lng.toFixed(7))
      }))
    } else {
      setForm((f) => ({
        ...f,
        latitudeArrivee: Number(latlng.lat.toFixed(7)),
        longitudeArrivee: Number(latlng.lng.toFixed(7))
      }))
    }
  }

  async function soumettre(e) {
    e.preventDefault()
    setErreur('')
    try {
      const data = await missionsApi.creer({
        ...form,
        idChauffeur: Number(form.idChauffeur),
        idVehicule: Number(form.idVehicule)
      })
      navigate(`/missions/${data.mission.id}`)
    } catch (err) {
      setErreur(err.message)
    }
  }

  return (
    <div className="space-y-6">
      {erreur && <p className="text-[var(--danger)]">{erreur}</p>}

      <form onSubmit={soumettre} className="grid xl:grid-cols-2 gap-5">
        <div className="card-panel space-y-3">
          {[
            ['titre', 'Titre'],
            ['description', 'Description'],
            ['lieuDepart', 'Lieu de départ'],
            ['lieuArrivee', "Lieu d'arrivée"],
            ['dateMission', 'Date', 'date'],
            ['heureDepart', 'Heure', 'time']
          ].map(([champ, label, type = 'text']) => (
            <label key={champ} className="block text-sm space-y-1">
              <span>{label}</span>
              {champ === 'description' ? (
                <textarea className="textarea" value={form[champ]} onChange={(e) => maj(champ, e.target.value)} required />
              ) : (
                <input
                  className="input"
                  type={type}
                  value={form[champ]}
                  onChange={(e) =>
                    maj(champ, type === 'time' && e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value)
                  }
                  required
                />
              )}
            </label>
          ))}

          <label className="block text-sm space-y-1">
            <span>Véhicule disponible</span>
            <select
              className="select"
              value={form.idVehicule}
              onChange={(e) => choisirVehicule(e.target.value)}
              required
            >
              <option value="">Sélectionner</option>
              {vehicules.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marque} {v.modele} · {v.plaque}
                  {v.chauffeur_prenom ? ` · ${v.chauffeur_prenom} ${v.chauffeur_nom}` : ' · sans chauffeur'}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm space-y-1">
            <span>Chauffeur</span>
            <select className="select" value={form.idChauffeur} onChange={(e) => maj('idChauffeur', e.target.value)} required>
              <option value="">Sélectionner</option>
              {chauffeurs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.prenom} {c.nom} ({c.email})
                </option>
              ))}
            </select>
            <span className="text-xs text-[var(--muted)]">
              Si le véhicule a déjà un chauffeur affecté, il est prérempli automatiquement.
            </span>
          </label>

          <button className="btn btn-primary w-full">Créer et envoyer au chauffeur</button>
        </div>

        <div className="space-y-3">
          <div className="flex gap-2">
            <button type="button" className={`btn ${pointActif === 'depart' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPointActif('depart')}>
              Pointer départ
            </button>
            <button type="button" className={`btn ${pointActif === 'arrivee' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPointActif('arrivee')}>
              Pointer arrivée
            </button>
          </div>
          <CarteMission
            hauteur={480}
            selectionnable
            onChoisir={choisirPoint}
            depart={{ lat: form.latitudeDepart, lng: form.longitudeDepart }}
            arrivee={{ lat: form.latitudeArrivee, lng: form.longitudeArrivee }}
          />
          <p className="text-xs text-[var(--muted)]">
            Départ: {form.latitudeDepart}, {form.longitudeDepart} · Arrivée: {form.latitudeArrivee}, {form.longitudeArrivee}
          </p>
        </div>
      </form>
    </div>
  )
}
