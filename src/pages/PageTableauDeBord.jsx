import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Users,
  Route,
  Flag
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { statistiquesApi, missionsApi, pannesApi } from '../api/client'
import { useTheme } from '../context/ThemeContext'
import { libelleStatut } from '../utils/format'

export default function PageTableauDeBord() {
  const { estSombre } = useTheme()
  const [stats, setStats] = useState(null)
  const [missions, setMissions] = useState([])
  const [pannes, setPannes] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    async function charger() {
      try {
        const [s, m, p] = await Promise.all([
          statistiquesApi.tableauDeBord(),
          missionsApi.lister(),
          pannesApi.lister()
        ])
        setStats(s.statistiques)
        setMissions(m.missions.slice(0, 5))
        setPannes(p.pannes.slice(0, 5))
      } catch (err) {
        setErreur(err.message)
      }
    }
    charger()
  }, [])

  if (erreur) return <p className="text-[var(--danger)]">{erreur}</p>
  if (!stats) return <p>Chargement du tableau de bord…</p>

  const cartes = [
    { label: 'Passagers transportés', valeur: stats.totalPassagers, icone: Users },
    { label: 'Pannes signalées', valeur: stats.totalPannes, icone: AlertTriangle },
    {
      label: 'Missions (30 j)',
      valeur: stats.missionsParJour.reduce((a, x) => a + x.total, 0),
      icone: Route
    },
    {
      label: 'Missions terminées',
      valeur: stats.missionsTermineesParJour.reduce((a, x) => a + x.total, 0),
      icone: Flag
    }
  ]

  const dataChart = [...stats.missionsParJour]
    .slice()
    .reverse()
    .map((l) => ({
      jour: String(l.jour).slice(0, 10),
      total: Number(l.total) || 0
    }))

  const bleu = estSombre ? '#60a5fa' : '#2563eb'
  const grille = estSombre ? '#243247' : '#e2e8f0'
  const texte = estSombre ? '#9db0c9' : '#5b6f8a'

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Link to="/missions/nouvelle" className="btn btn-primary">
          <Plus size={16} />
          Nouvelle mission
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cartes.map((c) => {
          const Icone = c.icone
          return (
            <div key={c.label} className="card-panel">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--muted)]">{c.label}</p>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icone size={18} />
                </span>
              </div>
              <p className="text-3xl font-bold mt-2">{c.valeur}</p>
            </div>
          )
        })}
      </div>

      <section className="card-panel">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Missions créées (30 jours)</h2>
          <CheckCircle2 size={18} className="text-[var(--accent)]" />
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dataChart} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="bleuBlanc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={bleu} stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={grille} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="jour" tick={{ fill: texte, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: texte, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: estSombre ? '#121a2b' : '#ffffff',
                  border: `1px solid ${grille}`,
                  borderRadius: 10
                }}
              />
              <Area type="monotone" dataKey="total" stroke={bleu} fill="url(#bleuBlanc)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card-panel">
          <div className="flex justify-between mb-3">
            <h2 className="font-semibold">Dernières missions</h2>
            <Link to="/missions" className="text-sm text-[var(--accent)]">
              Voir tout
            </Link>
          </div>
          <ul className="space-y-3">
            {missions.map((m) => (
              <li key={m.id} className="flex justify-between gap-3 text-sm border-b border-[var(--line)] pb-2">
                <div>
                  <p className="font-medium">{m.titre}</p>
                  <p className="text-[var(--muted)]">
                    {m.lieu_depart} → {m.lieu_arrivee}
                  </p>
                </div>
                <span className="badge h-fit">{libelleStatut(m.statut)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card-panel">
          <div className="flex justify-between mb-3">
            <h2 className="font-semibold">Pannes récentes</h2>
            <Link to="/pannes" className="text-sm text-[var(--accent)]">
              Voir tout
            </Link>
          </div>
          <ul className="space-y-3">
            {pannes.length === 0 && <li className="text-sm text-[var(--muted)]">Aucune panne</li>}
            {pannes.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 text-sm border-b border-[var(--line)] pb-2">
                <div>
                  <p className="font-medium">{p.motif}</p>
                  <p className="text-[var(--muted)]">{p.mission_titre}</p>
                </div>
                <span className="badge h-fit">{libelleStatut(p.statut)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
