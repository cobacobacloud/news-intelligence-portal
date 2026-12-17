import { useState } from 'react'
import useUser from '../hooks/useUser.js'
import { signIn, signOut } from '../services/auth.js'
import { Panel } from './ui.jsx'

export default function RequireLogin({ children }) {
  const user = useUser()
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    try { await signIn(f.get('email'), f.get('password')); setError('') } catch { setError('Email atau password salah, atau server tidak terjangkau.') }
  }
  if (user) return (
    <>
      <p className="mb-3 text-sm text-muted">{user} <button type="button" className="ml-2 underline" onClick={signOut}>Keluar</button></p>
      {children}
    </>
  )
  return (
    <Panel title="Masuk" className="mx-auto max-w-sm">
      <form onSubmit={submit} className="space-y-3">
        <label className="block">Email<input name="email" type="email" required autoComplete="username" className="field" /></label>
        <label className="block">Password<input name="password" type="password" required autoComplete="current-password" className="field" /></label>
        {error && <p role="alert">{error}</p>}
        <button className="btn">Masuk</button>
      </form>
    </Panel>
  )
}
