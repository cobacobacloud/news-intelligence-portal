const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const STORE = 'nip-session'
let refreshing = null

const read = () => { try { return JSON.parse(localStorage.getItem(STORE)) } catch { return null } }
const write = (s) => {
  if (s) localStorage.setItem(STORE, JSON.stringify(s))
  else localStorage.removeItem(STORE)
  window.dispatchEvent(new Event('nip-auth'))
}

async function token(grant, body) {
  const res = await fetch(`${url}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  if (!res.ok) throw Object.assign(new Error('Login gagal'), { status: res.status })
  const d = await res.json()
  write({ access: d.access_token, refresh: d.refresh_token, expires: Date.now() + d.expires_in * 1000, email: d.user.email })
}

export const signIn = (email, password) => token('password', { email, password })
export const signOut = () => write(null)
export const getUser = () => read()?.email ?? null

export async function accessToken() {
  const s = read()
  if (!s) return null
  if (s.expires - Date.now() > 60_000) return s.access
  refreshing ??= token('refresh_token', { refresh_token: s.refresh })
    .catch((e) => { if (e.status >= 400 && e.status < 500) signOut() })
    .finally(() => { refreshing = null })
  await refreshing
  return read()?.access ?? null
}
