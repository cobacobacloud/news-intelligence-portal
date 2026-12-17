const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export async function api(path, options = {}) {
  if (!url || !key) throw new Error('Supabase belum dikonfigurasi (frontend/.env.local)')
  const res = await fetch(`${url}/rest/v1/${path}`, { ...options, headers: { apikey: key, ...options.headers } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res
}

export async function count(table, filter = '') {
  const res = await api(`${table}?select=id${filter}&limit=1`, { headers: { Prefer: 'count=exact' } })
  return Number(res.headers.get('content-range')?.split('/')[1] ?? 0)
}
