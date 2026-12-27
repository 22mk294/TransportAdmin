import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext(null)
const CLE = 'transpo_admin_theme'

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem(CLE) || 'clair')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(CLE, theme)
  }, [theme])

  const valeur = useMemo(
    () => ({
      theme,
      estSombre: theme === 'sombre',
      basculer() {
        setTheme((t) => (t === 'clair' ? 'sombre' : 'clair'))
      },
      definir(valeurTheme) {
        setTheme(valeurTheme === 'sombre' ? 'sombre' : 'clair')
      }
    }),
    [theme]
  )

  return <ThemeContext.Provider value={valeur}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme hors ThemeProvider')
  return ctx
}
