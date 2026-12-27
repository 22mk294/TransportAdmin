import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { useTheme } from '../context/ThemeContext'

function formaterLabel(valeur) {
  return String(valeur || '').slice(0, 10)
}

export default function GraphiqueBarres({ titre, lignes, clePeriode, couleur }) {
  const { estSombre } = useTheme()
  const data = [...(lignes || [])]
    .slice()
    .reverse()
    .map((l) => ({
      periode: formaterLabel(l[clePeriode]),
      total: Number(l.total) || 0
    }))

  const fill = couleur || (estSombre ? '#60a5fa' : '#2563eb')
  const grille = estSombre ? '#243247' : '#e2e8f0'
  const texte = estSombre ? '#9db0c9' : '#5b6f8a'

  return (
    <section className="card-panel">
      <h2 className="font-semibold mb-4">{titre}</h2>
      {data.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">Aucune donnée</p>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={grille} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="periode" tick={{ fill: texte, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: texte, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: estSombre ? 'rgba(59,130,246,0.12)' : 'rgba(37,99,235,0.08)' }}
                contentStyle={{
                  background: estSombre ? '#121a2b' : '#ffffff',
                  border: `1px solid ${grille}`,
                  borderRadius: 10,
                  color: estSombre ? '#eaf1ff' : '#0b1f3a'
                }}
              />
              <Bar dataKey="total" fill={fill} radius={[8, 8, 0, 0]} maxBarSize={42} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
