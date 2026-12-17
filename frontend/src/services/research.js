import { api } from './api.js'

const get = (path) => api(path).then((r) => r.json())
const send = (method, path, body) => api(path, {
  method, headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
  body: body && JSON.stringify(body),
}).then((r) => r.json())

export const getProjects = () => get('research_projects?select=id,title&order=created_at.desc')
export const createProject = (title) => send('POST', 'research_projects', { title })
export const addToProject = (project_id, article_id) => send('POST', 'research_articles', { project_id, article_id })
export const updateItem = (id, values) => send('PATCH', `research_articles?id=eq.${id}`, values)
export const removeItem = (id) => send('DELETE', `research_articles?id=eq.${id}`)

export async function getItems(projectId) {
  const rows = await get(`research_articles?project_id=eq.${projectId}&select=id,note,event_date,articles(title,url,excerpt,published_at,sources(name))`)
  return rows.filter((r) => r.articles).map((r) => ({
    id: r.id, note: r.note ?? '', eventDate: r.event_date ?? '', title: r.articles.title, url: r.articles.url,
    excerpt: r.articles.excerpt ?? '', source: r.articles.sources?.name ?? 'Sumber nonaktif', publishedAt: r.articles.published_at,
  })).sort((a, b) => (a.eventDate || a.publishedAt || '').localeCompare(b.eventDate || b.publishedAt || ''))
}

export const getDrafts = () => get('content_drafts?select=id,title,format,body,source_refs,verification_notes,status&order=updated_at.desc')
export const saveDraft = ({ id, ...draft }) => (id ? send('PATCH', `content_drafts?id=eq.${id}`, draft) : send('POST', 'content_drafts', draft)).then((r) => r[0])
