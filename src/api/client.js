const API_URL = import.meta.env.VITE_API_URL || ''

const CLE_JETON = 'transpo_admin_jeton'
const CLE_UTILISATEUR = 'transpo_admin_utilisateur'

export function lireJeton() {
  return localStorage.getItem(CLE_JETON)
}

export function lireUtilisateur() {
  const brut = localStorage.getItem(CLE_UTILISATEUR)
  return brut ? JSON.parse(brut) : null
}

export function enregistrerSession({ jeton, ...utilisateur }) {
  localStorage.setItem(CLE_JETON, jeton)
  localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(utilisateur))
}

export function effacerSession() {
  localStorage.removeItem(CLE_JETON)
  localStorage.removeItem(CLE_UTILISATEUR)
}

export async function api(chemin, { method = 'GET', corps, auth = true } = {}) {
  const enTetes = { 'Content-Type': 'application/json' }
  if (auth) {
    const jeton = lireJeton()
    if (jeton) enTetes.Authorization = `Bearer ${jeton}`
  }

  const reponse = await fetch(`${API_URL}${chemin}`, {
    method,
    headers: enTetes,
    body: corps ? JSON.stringify(corps) : undefined
  })

  const donnees = await reponse.json().catch(() => ({}))
  if (!reponse.ok) {
    throw new Error(donnees.message || `Erreur HTTP ${reponse.status}`)
  }
  return donnees
}

export const authApi = {
  connexion: (email, motDePasse) =>
    api('/api/authentification/connexion', {
      method: 'POST',
      auth: false,
      corps: { email, motDePasse }
    }),
  session: () => api('/api/authentification/session'),
  deconnexion: () => api('/api/authentification/deconnexion', { method: 'POST' })
}

export const chauffeursApi = {
  lister: (recherche) =>
    api(`/api/chauffeurs${recherche ? `?recherche=${encodeURIComponent(recherche)}` : ''}`),
  obtenir: (id) => api(`/api/chauffeurs/${id}`),
  creer: (corps) => api('/api/chauffeurs', { method: 'POST', corps }),
  modifier: (id, corps) => api(`/api/chauffeurs/${id}`, { method: 'PUT', corps }),
  desactiver: (id) => api(`/api/chauffeurs/${id}/desactiver`, { method: 'PATCH' })
}

export const vehiculesApi = {
  lister: (statut) =>
    api(`/api/vehicules${statut ? `?statut=${encodeURIComponent(statut)}` : ''}`),
  obtenir: (id) => api(`/api/vehicules/${id}`),
  creer: (corps) => api('/api/vehicules', { method: 'POST', corps }),
  modifier: (id, corps) => api(`/api/vehicules/${id}`, { method: 'PUT', corps }),
  affecterChauffeur: (id, idChauffeur) =>
    api(`/api/vehicules/${id}/affecter-chauffeur`, {
      method: 'PATCH',
      corps: { idChauffeur }
    }),
  desactiver: (id) => api(`/api/vehicules/${id}/desactiver`, { method: 'PATCH' })
}

export const missionsApi = {
  lister: (statut) =>
    api(`/api/missions${statut ? `?statut=${encodeURIComponent(statut)}` : ''}`),
  obtenir: (id) => api(`/api/missions/${id}`),
  creer: (corps) => api('/api/missions', { method: 'POST', corps }),
  terminer: (id) => api(`/api/missions/${id}/terminer`, { method: 'PATCH' })
}

export const pannesApi = {
  lister: () => api('/api/pannes'),
  obtenir: (id) => api(`/api/pannes/${id}`),
  statut: (id, statut) =>
    api(`/api/pannes/${id}/statut`, { method: 'PATCH', corps: { statut } })
}

export const statistiquesApi = {
  tableauDeBord: () => api('/api/statistiques/tableau-de-bord')
}
