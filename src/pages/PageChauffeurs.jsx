import { useEffect, useState } from 'react'
import { Ban, Pencil, Search, UserPlus, X } from 'lucide-react'
import { chauffeursApi } from '../api/client'
import BoutonIcone from '../components/BoutonIcone'
import { classeBadgeStatut, libelleStatut } from '../utils/format'

const vide = {
  nom: '',
  postnom: '',
  prenom: '',
  telephone: '',
  adresse: '',
  email: '',
  motDePasse: '',
  statut: 'actif'
}

export default function PageChauffeurs() {
  const [chauffeurs, setChauffeurs] = useState([])
  const [recherche, setRecherche] = useState('')
  const [form, setForm] = useState(vide)
  const [editionId, setEditionId] = useState(null)
  const [modaleOuverte, setModaleOuverte] = useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  async function charger(filtre = recherche) {
    const data = await chauffeursApi.lister(filtre)
    setChauffeurs(data.chauffeurs)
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
      if (editionId) {
        const { motDePasse, ...reste } = form
        await chauffeursApi.modifier(editionId, motDePasse ? form : reste)
        setMessage('Chauffeur mis à jour')
      } else {
        await chauffeursApi.creer(form)
        setMessage('Chauffeur créé')
      }
      fermerModale()
      await charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  function editer(c) {
    setEditionId(c.id)
    setForm({
      nom: c.nom,
      postnom: c.postnom,
      prenom: c.prenom,
      telephone: c.telephone,
      adresse: c.adresse,
      email: c.email,
      motDePasse: '',
      statut: c.statut
    })
    setErreur('')
    setModaleOuverte(true)
  }

  async function desactiver(id) {
    await chauffeursApi.desactiver(id)
    await charger()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 flex-1">
          <input
            className="input"
            placeholder="Rechercher…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <button className="btn btn-secondary" onClick={() => charger().catch((e) => setErreur(e.message))}>
            <Search size={16} />
            Chercher
          </button>
        </div>
        <button className="btn btn-primary" onClick={ouvrirCreation}>
          <UserPlus size={16} />
          Nouveau chauffeur
        </button>
      </div>

      {(erreur || message) && !modaleOuverte && (
        <p className={erreur ? 'text-[var(--danger)]' : 'text-[var(--accent)]'}>{erreur || message}</p>
      )}

      <div className="card-panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--muted)] border-b border-[var(--line)]">
              <th className="py-2">Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {chauffeurs.map((c) => (
              <tr key={c.id} className="border-b border-[var(--line)]">
                <td className="py-3 font-medium">
                  {c.prenom} {c.nom} {c.postnom}
                </td>
                <td>{c.email}</td>
                <td>{c.telephone}</td>
                <td>
                  <span className={classeBadgeStatut(c.statut)}>{libelleStatut(c.statut)}</span>
                </td>
                <td className="text-right">
                  <div className="inline-flex gap-2">
                    <BoutonIcone icone={Pencil} titre="Modifier" onClick={() => editer(c)} />
                    {c.statut === 'actif' && (
                      <BoutonIcone icone={Ban} titre="Désactiver" variant="danger" onClick={() => desactiver(c.id)} />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modaleOuverte && (
        <div className="modal-overlay" onClick={fermerModale}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {editionId ? 'Modifier le chauffeur' : 'Nouveau chauffeur'}
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Email et mot de passe pour la connexion mobile
                </p>
              </div>
              <BoutonIcone icone={X} titre="Fermer" onClick={fermerModale} />
            </div>

            {erreur && <p className="text-[var(--danger)] text-sm mb-3">{erreur}</p>}

            <form onSubmit={soumettre} className="grid md:grid-cols-2 gap-3">
              {['nom', 'postnom', 'prenom', 'telephone', 'adresse', 'email'].map((champ) => (
                <label key={champ} className="text-sm space-y-1">
                  <span className="capitalize">{champ === 'email' ? 'Email de connexion' : champ}</span>
                  <input className="input" value={form[champ]} onChange={(e) => maj(champ, e.target.value)} required />
                </label>
              ))}
              <label className="text-sm space-y-1">
                <span>Mot de passe {editionId ? '(laisser vide pour ne pas changer)' : 'de connexion'}</span>
                <input
                  className="input"
                  type="password"
                  value={form.motDePasse}
                  onChange={(e) => maj('motDePasse', e.target.value)}
                  required={!editionId}
                  placeholder={editionId ? '••••••••' : 'Ex: Chauffeur123!'}
                />
              </label>
              <label className="text-sm space-y-1">
                <span>Statut</span>
                <select className="select" value={form.statut} onChange={(e) => maj('statut', e.target.value)}>
                  <option value="actif">actif</option>
                  <option value="inactif">inactif</option>
                </select>
              </label>
              <div className="md:col-span-2 flex gap-2 justify-end pt-2">
                <button type="button" className="btn btn-secondary" onClick={fermerModale}>
                  Annuler
                </button>
                <button className="btn btn-primary">
                  {editionId ? <Pencil size={16} /> : <UserPlus size={16} />}
                  {editionId ? 'Mettre à jour' : 'Créer le chauffeur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
