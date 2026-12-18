import { api } from './api.js'

const get = (path) => api(path).then((r) => r.json())
const send = (method, path, body, prefer = 'return=representation') => api(path, {
  method, headers: { 'Content-Type': 'application/json', Prefer: prefer }, body: JSON.stringify(body ?? {}),
})

export async function getAdmin() {
  if (!(await send('POST', 'rpc/is_admin').then((r) => r.json()))) return null
  const [stats, sources, logs, settings] = await Promise.all([
    send('POST', 'rpc/admin_stats').then((r) => r.json()),
    get('sources?select=id,name,status,language&order=status,name'),
    get('sync_logs?select=id,started_at,status,inserted,error_message,sources(name)&order=started_at.desc&limit=15'),
    get('app_settings?select=value&key=eq.retention_days'),
  ])
  return { stats, sources, logs, retention: settings[0]?.value ?? 365 }
}

export const setStatus = (id, status) => send('PATCH', `sources?id=eq.${id}`, { status })
export const setRetention = (days) => send('POST', 'app_settings?on_conflict=key', { key: 'retention_days', value: days }, 'resolution=merge-duplicates')

export async function addSource({ name, site_url, feed_url, country, language }) {
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`
  const [source] = await send('POST', 'sources', { name, slug, site_url, country: country.toUpperCase(), language }).then((r) => r.json())
  try {
    await send('POST', 'source_feeds', { source_id: source.id, feed_url })
  } catch (e) {
    await send('DELETE', `sources?id=eq.${source.id}`)
    throw e
  }
}
