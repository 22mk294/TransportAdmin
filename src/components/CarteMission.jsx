import { useEffect } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { useItineraire } from '../hooks/useItineraire'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
})

function ClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      onClick?.(e.latlng)
    }
  })
  return null
}

function AjusterVue({ positions }) {
  const map = useMap()

  useEffect(() => {
    if (!positions?.length) return
    if (positions.length === 1) {
      map.setView(positions[0], 13)
      return
    }
    map.fitBounds(positions, { padding: [36, 36] })
  }, [map, positions])

  return null
}

export default function CarteMission({
  depart,
  arrivee,
  hauteur = 320,
  selectionnable = false,
  onChoisir
}) {
  const centre = depart || arrivee || { lat: -11.6609, lng: 27.4794 }
  const { positions, chargement, erreur } = useItineraire(depart, arrivee)

  const pointsVue = []
  if (depart) pointsVue.push([depart.lat, depart.lng])
  if (arrivee) pointsVue.push([arrivee.lat, arrivee.lng])
  if (positions.length > 1) {
    pointsVue.splice(0, pointsVue.length, ...positions)
  }

  return (
    <div className="space-y-2">
      <div style={{ height: hauteur }} className="overflow-hidden border border-[var(--line)] rounded-xl relative">
        <MapContainer center={[centre.lat, centre.lng]} zoom={12} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {selectionnable && <ClickHandler onClick={onChoisir} />}
          {depart && <Marker position={[depart.lat, depart.lng]} />}
          {arrivee && <Marker position={[arrivee.lat, arrivee.lng]} />}
          {positions.length > 1 && (
            <Polyline positions={positions} pathOptions={{ color: '#2563eb', weight: 5, opacity: 0.9 }} />
          )}
          <AjusterVue positions={pointsVue} />
        </MapContainer>
        {chargement && (
          <div className="absolute top-2 left-2 z-[1000] rounded-lg bg-white/90 px-2 py-1 text-xs text-[var(--muted)]">
            Calcul de l’itinéraire…
          </div>
        )}
      </div>
      {erreur && <p className="text-xs text-[var(--muted)]">{erreur} — tracé approximatif affiché.</p>}
    </div>
  )
}
