import { useEffect, useState } from 'react'
import { Ban, Pencil, Plus, X } from 'lucide-react'
import { chauffeursApi, vehiculesApi } from '../api/client'
import BoutonIcone from '../components/BoutonIcone'
import { classeBadgeStatut, libelleStatut } from '../utils/format'

const vide = {
  marque: '',
  modele: '',
  plaque: '',
  typeVehicule: 'Camion',
  capacite: 18,
  etat: 'bon etat',
  statut: 'disponible',
  idChauffeur: ''
}

const FILTRES = [
  { valeur: '', label: 'Tous les statuts' },
  { valeur: 'disponible', label: 'Disponible' },
  { valeur: 'en mission', label: 'En mission' },
  { valeur: 'en panne', label: 'En panne' },
  { valeur: 'inactif', label: 'Inactif' }
]

export default function PageVehicules() {
  const [vehicules, setVehicules] = useState([])
  const [chauffeurs, setChauffeurs] = useState([])
  const [idsChauffeursAffectes, setIdsChauffeursAffectes] = useState(new Set())
  const [filtre, setFiltre] = useState('')
  const [form, setForm] = useState(vide)
  const [editionId, setEditionId] = useState(null)
  const [modaleOuverte, setModaleOuverte] = useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  async function charger(statut = filtre) {
    const [filtrés, tous, c] = await Promise.all([
      vehiculesApi.lister(statut || undefined),
      vehiculesApi.lister(),
      chauffeursApi.lister()
    ])
    setVehicules(filtrés.vehicules)
    setIdsChauffeursAffectes(
      new Set(tous.vehicules.filter((v) => v.id_chauffeur).map((v) => Number(v.id_chauffeur)))
    )
    setChauffeurs(c.chauffeurs.filter((x) => x.statut === 'actif'))
  }

  useEffect(() => {
    charger().catch((err) => setErreur(err.message))
  }, [])

  function maj(champ, valeur) {
    setForm((f) => ({ ...f, [champ]: valeur }))
  }

  function ouvrirCreation() {
    setEditionId(null)
    setForm(vide)
    setErreur('')
    setModaleOuverte(true)
  }

  function fermerModale() {
    setModaleOuverte(false)
    setEditionId(null)
    setForm(vide)
  }

  async function soumettre(e) {
    e.preventDefault()
    setErreur('')
    setMessage('')
    try {
      const corps = {
        marque: form.marque,
        modele: form.modele,
        plaque: form.plaque,
        typeVehicule: form.typeVehicule,
        capacite: Number(form.capacite),
        etat: form.etat,
        statut: form.statut,
        idChauffeur: form.idChauffeur ? Number(form.idChauffeur) : null
      }
      if (editionId) {
        await vehiculesApi.modifier(editionId, corps)
        setMessage('Camion / véhicule mis à jour')
      } else {
        await vehiculesApi.creer(corps)
        setMessage('Camion / véhicule créé')
      }
      fermerModale()
      await charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  function editer(v) {
    setEditionId(v.id)
    setForm({
      marque: v.marque,
      modele: v.modele,
      plaque: v.plaque,
      typeVehicule: v.type_vehicule,
      capacite: v.capacite,
      etat: v.etat,
      statut: v.statut,
      idChauffeur: v.id_chauffeur ? String(v.id_chauffeur) : ''
    })
    setErreur('')
    setModaleOuverte(true)
  }

  function chauffeursDisponiblesPour(idVehiculeCourant) {
    const chauffeurActuel = vehicules.find((v) => Number(v.id) === Number(idVehiculeCourant || 0))
      ?.id_chauffeur

    return chauffeurs.filter((c) => {
      const id = Number(c.id)
      if (chauffeurActuel && id === Number(chauffeurActuel)) return true
      return !idsChauffeursAffectes.has(id)
    })
  }

  const chauffeursFormulaire = chauffeursDisponiblesPour(editionId)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
        <button className="btn btn-primary" onClick={ouvrirCreation}>
          <Plus size={16} />
          Nouveau véhicule
        </button>
      </div>

      <div className="card-panel flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="text-sm space-y-1 w-full sm:max-w-xs">
          <span>Filtrer par statut</span>
          <select
            className="select"
            value={filtre}
            onChange={(e) => {
              const valeur = e.target.value
              setFiltre(valeur)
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
        <p className="text-sm text-[var(--muted)]">{vehicules.length} véhicule(s)</p>
      </div>

      {(erreur || message) && !modaleOuverte && (
        <p className={erreur ? 'text-[var(--danger)]' : 'text-[var(--accent)]'}>{erreur || message}</p>
      )}

      <div className="card-panel overflow-x-auto">
        {vehicules.length === 0 ? (
          <p className="text-sm text-[var(--muted)] py-6 text-center">Aucun véhicule pour ce filtre.</p>
        ) : (
          <table className="table-vehicules text-sm">
            <thead>
              <tr>
                <th>Véhicule</th>
                <th>Plaque</th>
                <th>Chauffeur affecté</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicules.map((v) => {
                const nomChauffeur = [v.chauffeur_prenom, v.chauffeur_nom, v.chauffeur_postnom]
                  .filter(Boolean)
                  .join(' ')

                return (
                  <tr key={v.id}>
                    <td>
                      <p className="font-semibold">
                        {v.marque} {v.modele}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {v.type_vehicule} · capacité {v.capacite}
                      </p>
                      <p className="text-xs text-[var(--muted)]">État : {v.etat}</p>
                    </td>
                    <td>
                      <span className="font-medium tracking-wide">{v.plaque}</span>
                    </td>
                    <td>
                      {nomChauffeur ? (
                        <div>
                          <p className="font-medium">{nomChauffeur}</p>
                          <p className="text-xs text-[var(--muted)]">{v.chauffeur_email}</p>
                          {v.chauffeur_telephone && (
                            <p className="text-xs text-[var(--muted)]">{v.chauffeur_telephone}</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-[var(--muted)]">Non affecté</p>
                      )}
                    </td>
                    <td>
                      <span className={classeBadgeStatut(v.statut)}>{libelleStatut(v.statut)}</span>
                    </td>
                    <td>
                      <div className="inline-flex gap-2">
                        <BoutonIcone icone={Pencil} titre="Modifier" onClick={() => editer(v)} />
                        {v.statut !== 'inactif' && (
                          <BoutonIcone
                            icone={Ban}
                            titre="Désactiver"
                            variant="danger"
                            onClick={async () => {
                              await vehiculesApi.desactiver(v.id)
                              await charger()
                            }}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {modaleOuverte && (
        <div className="modal-overlay" onClick={fermerModale}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {editionId ? 'Modifier le véhicule' : 'Créer un camion / véhicule'}
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Renseignez les informations puis validez
                </p>
              </div>
              <BoutonIcone icone={X} titre="Fermer" onClick={fermerModale} />
            </div>

            {erreur && <p className="text-[var(--danger)] text-sm mb-3">{erreur}</p>}

            <form onSubmit={soumettre} className="grid md:grid-cols-2 gap-3">
              {['marque', 'modele', 'plaque', 'typeVehicule', 'etat'].map((champ) => (
                <label key={champ} className="text-sm space-y-1">
                  <span>{champ === 'typeVehicule' ? 'Type (Camion, Bus…)' : champ}</span>
                  <input className="input" value={form[champ]} onChange={(e) => maj(champ, e.target.value)} required />
                </label>
              ))}
              <label className="text-sm space-y-1">
                <span>Capacité</span>
                <input
                  className="input"
                  type="number"
                  min="1"
                  value={form.capacite}
                  onChange={(e) => maj('capacite', e.target.value)}
                  required
                />
              </label>
              <label className="text-sm space-y-1">
                <span>Statut</span>
                <select className="select" value={form.statut} onChange={(e) => maj('statut', e.target.value)}>
                  <option value="disponible">disponible</option>
                  <option value="en mission">en mission</option>
                  <option value="en panne">en panne</option>
                  <option value="inactif">inactif</option>
                </select>
              </label>
              <label className="text-sm space-y-1 md:col-span-2">
                <span>Affecter un chauffeur (uniquement les chauffeurs libres)</span>
                <select className="select" value={form.idChauffeur} onChange={(e) => maj('idChauffeur', e.target.value)}>
                  <option value="">Aucun chauffeur</option>
                  {chauffeursFormulaire.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.prenom} {c.nom} {c.postnom} · {c.email}
                    </option>
                  ))}
                </select>
              </label>
              <div className="md:col-span-2 flex gap-2 justify-end pt-2">
                <button type="button" className="btn btn-secondary" onClick={fermerModale}>
                  Annuler
                </button>
                <button className="btn btn-primary">
                  {editionId ? <Pencil size={16} /> : <Plus size={16} />}
                  {editionId ? 'Mettre à jour' : 'Créer le véhicule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
