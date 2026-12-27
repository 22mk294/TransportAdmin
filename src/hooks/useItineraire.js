import { useEffect, useState } from 'react'

export async function recupererItineraire(depart, arrivee) {
  if (!depart || !arrivee) return null

  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${depart.lng},${depart.lat};${arrivee.lng},${arrivee.lat}` +
    `?overview=full&geometries=geojson`

  const reponse = await fetch(url)
  if (!reponse.ok) {
    throw new Error('Impossible de calculer l’itinéraire')
  }

  const data = await reponse.json()
  const geometrie = data.routes?.[0]?.geometry?.coordinates
  if (!geometrie?.length) {
    throw new Error('Aucun itinéraire trouvé')
  }

  return geometrie.map(([lng, lat]) => [lat, lng])
}

export function useItineraire(depart, arrivee) {
  const [positions, setPositions] = useState([])
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let annule = false

    async function charger() {
      if (!depart || !arrivee) {
        setPositions([])
        setErreur('')
        return
      }

      setChargement(true)
      setErreur('')
      try {
        const trajet = await recupererItineraire(depart, arrivee)
        if (!annule) {
          setPositions(trajet || [[depart.lat, depart.lng], [arrivee.lat, arrivee.lng]])
        }
      } catch {
        if (!annule) {
          setErreur('Itinéraire routier indisponible')
          setPositions([[depart.lat, depart.lng], [arrivee.lat, arrivee.lng]])
        }
      } finally {
        if (!annule) setChargement(false)
      }
    }

    charger()
    return () => {
      annule = true
    }
  }, [depart?.lat, depart?.lng, arrivee?.lat, arrivee?.lng])

  return { positions, chargement, erreur }
}
