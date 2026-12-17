import { useEffect, useState } from 'react'

function initialTheme() {
  try {
    const saved = localStorage.getItem('nip-theme')
    if (saved) return saved
  } catch { /* penyimpanan diblokir */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function useTheme() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try { localStorage.setItem('nip-theme', theme) } catch { /* abaikan */ }
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}
