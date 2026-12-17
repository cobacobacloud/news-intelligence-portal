import { useCallback } from 'react'
import { useParams } from 'react-router'
import SaveToProject from '../components/SaveToProject.jsx'
import { EmptyState, ErrorState, Loading } from '../components/ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { getArticle } from '../services/news.js'
import { formatWIB, safeUrl } from '../utils/date.js'

export default function Article() {
  const { id } = useParams()
  const { data, error, loading, retry } = useAsync(useCallback(() => getArticle(id), [id]))
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />
  if (!data) return <EmptyState title="Berita tidak ditemukan" note="Berita mungkin sudah disembunyikan." />
  const url = safeUrl(data.url)
  return (
    <article lang={data.language} className="mx-auto max-w-2xl rounded-lg border border-line bg-surface p-5 md:p-8">
      <p className="text-sm text-muted">{data.source}{data.categories ? `, ${data.categories.name}` : ''}</p>
      <h1 className="mt-2 font-serif text-3xl font-bold">{data.title}</h1>
      <p className="mt-2 text-sm text-muted">Terbit: {formatWIB(data.publishedAt)}{data.author ? `, oleh ${data.author}` : ''}</p>
      <p className="my-5 text-lg leading-relaxed">{data.excerpt ?? 'Penerbit tidak menyediakan kutipan.'}</p>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline">Baca selengkapnya di situs asli</a>}
      <SaveToProject articleId={data.id} />
      <p className="mt-6 border-t border-line pt-3 text-sm text-muted">Hanya kutipan yang ditampilkan. Hak cipta milik penerbit. Diambil {formatWIB(data.fetched_at)}.</p>
    </article>
  )
}
