import { api, count } from './api.js'
import { isUuid } from '../utils/search.js'

const json = (path, options) => api(path, options).then((r) => r.json())
const rpc = (name, args = {}) => json(`rpc/${name}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(args),
})
const toCard = (a) => ({ ...a, source: a.source ?? a.sources?.name ?? 'Sumber nonaktif', publishedAt: a.published_at })

export async function getDashboard() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  const since = encodeURIComponent(`${today}T00:00:00+07:00`)
  const [total, sources, todayCount, lastSync, rows, daily, categories] = await Promise.all([
    count('articles'),
    count('sources', '&status=eq.active'),
    count('articles', `&published_at=gte.${since}`),
    rpc('last_sync'),
    json('articles?select=id,title,url,excerpt,published_at,sources(name)&order=published_at.desc.nullslast&limit=10'),
    rpc('daily_counts', { p_days: 7 }),
    rpc('category_counts'),
  ])
  return { total, sources, today: todayCount, lastSync, latest: rows.map(toCard), daily, categories }
}

export const getSources = () => json('sources?select=id,name,site_url,country,language&status=eq.active&order=name')

export async function getFilters() {
  const [sources, categories] = await Promise.all([getSources(), json('categories?select=id,name&order=name')])
  return { sources, categories }
}

export async function searchArticles(args) {
  const rows = await rpc('search_articles', args)
  return { total: rows[0]?.total ?? 0, items: rows.map(toCard) }
}

export async function getArticle(id) {
  if (!isUuid(id)) return null
  const rows = await json(`articles?id=eq.${id}&select=id,title,url,excerpt,author,language,published_at,fetched_at,sources(name),categories(name)`)
  return rows[0] ? toCard(rows[0]) : null
}

export async function getTopics() {
  const rows = await json('topics?select=id,title,last_seen_at,article_topics(count)&order=last_seen_at.desc&limit=50')
  return rows.map((t) => ({ ...t, total: t.article_topics[0]?.count ?? 0 })).filter((t) => t.total > 1)
}

export async function getTopic(id) {
  if (!isUuid(id)) return null
  const rows = await json(`topics?id=eq.${id}&select=id,title,article_topics(articles(id,title,url,excerpt,published_at,sources(name)))`)
  if (!rows[0]) return null
  const articles = rows[0].article_topics.flatMap((l) => (l.articles ? [toCard(l.articles)] : []))
  articles.sort((a, b) => new Date(a.publishedAt ?? 0) - new Date(b.publishedAt ?? 0))
  return { title: rows[0].title, articles }
}
