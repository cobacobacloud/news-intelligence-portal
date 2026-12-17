import { api, count } from './api.js'

export async function getDashboard() {
  // "Hari ini" mengikuti tanggal Asia/Jakarta.
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  const since = encodeURIComponent(`${today}T00:00:00+07:00`)
  const [total, sources, todayCount, lastSync, rows] = await Promise.all([
    count('articles'),
    count('sources'),
    count('articles', `&published_at=gte.${since}`),
    api('rpc/last_sync', { method: 'POST' }).then((r) => r.json()),
    api('articles?select=id,title,url,excerpt,published_at,sources(name)&order=published_at.desc.nullslast&limit=10').then((r) => r.json()),
  ])
  const latest = rows.map((a) => ({ ...a, source: a.sources?.name, publishedAt: a.published_at }))
  return { total, sources, today: todayCount, lastSync, latest, topics: [], categories: [] }
}

export async function getSources() {
  const res = await api('sources?select=id,name,site_url,country,language&status=eq.active&order=name')
  return res.json()
}
