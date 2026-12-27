export function libelleStatut(statut) {
  const map = {
    en_attente: 'En attente',
    envoyee_au_chauffeur: 'Envoyée',
    demarree: 'Démarrée',
    terminee: 'Terminée',
    bloquee_pour_panne: 'Bloquée (panne)',
    disponible: 'Disponible',
    'en mission': 'En mission',
    'en panne': 'En panne',
    inactif: 'Inactif',
    actif: 'Actif',
    signalee: 'Signalée',
    'en traitement': 'En traitement',
    resolue: 'Résolue'
  }
  return map[statut] || statut
}

export function classeBadgeStatut(statut) {
  if (statut === 'disponible' || statut === 'actif' || statut === 'resolue' || statut === 'terminee') {
    return 'badge badge-disponible'
  }
  if (statut === 'en mission' || statut === 'demarree' || statut === 'envoyee_au_chauffeur') {
    return 'badge badge-en-mission'
  }
  if (statut === 'en panne' || statut === 'bloquee_pour_panne' || statut === 'signalee') {
    return 'badge badge-en-panne'
  }
  if (statut === 'inactif') {
    return 'badge badge-inactif'
  }
  return 'badge'
}

export function nomComplet(personne) {
  if (!personne) return '—'
  return [personne.prenom, personne.nom, personne.postnom].filter(Boolean).join(' ')
}
