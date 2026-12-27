import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  authApi,
  effacerSession,
  enregistrerSession,
  lireJeton,
  lireUtilisateur
} from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(lireUtilisateur())
  const [chargement, setChargement] = useState(Boolean(lireJeton()))

  useEffect(() => {
    async function verifier() {
      if (!lireJeton()) {
        setChargement(false)
        return
      }
      try {
        const data = await authApi.session()
        if (data.utilisateur?.role !== 'administrateur') {
          effacerSession()
          setUtilisateur(null)
        } else {
          setUtilisateur(data.utilisateur)
        }
      } catch {
        effacerSession()
        setUtilisateur(null)
      } finally {
        setChargement(false)
      }
    }
    verifier()
  }, [])

  const valeur = useMemo(
    () => ({
      utilisateur,
      chargement,
      async connexion(email, motDePasse) {
        const data = await authApi.connexion(email, motDePasse)
        if (data.role !== 'administrateur') {
          throw new Error('Accès réservé aux administrateurs')
        }
        enregistrerSession(data)
        setUtilisateur({
          id: data.id,
          nom: data.nom,
          email: data.email,
          role: data.role
        })
        return data
      },
      async deconnexion() {
        try {
          await authApi.deconnexion()
        } catch {
          /* ignore */
        }
        effacerSession()
        setUtilisateur(null)
      }
    }),
    [utilisateur, chargement]
  )

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth hors AuthProvider')
  return ctx
}
