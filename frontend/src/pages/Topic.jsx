import { useCallback } from 'react'
import { useParams } from 'react-router'
import NewsCard from '../components/NewsCard.jsx'
import { EmptyState, ErrorState, Loading, Panel } from '../components/ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { getTopic } from '../services/news.js'
import { compare, labelSentence, sentences } from '../utils/analysis.js'

export default function Topic() {
  const { id } = useParams()
  const { data, error, loading, retry } = useAsync(useCallback(() => getTopic(id), [id]))
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />
  if (!data) return <EmptyState title="Topik tidak ditemukan" note="Pilih topik lain dari menu Intelligence." />
  const result = compare(data.articles)

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">{data.title}</h1>
      <p className="rounded-md border border-line bg-surface p-3">Semua isi di halaman ini <strong>belum diverifikasi</strong>. Dimuat banyak media tidak berarti benar. Periksa sumber primer.</p>
      <Panel title="Persamaan kata di judul dan kutipan">
        <p>{result.shared.join(', ') || 'Tidak ada kata yang sama.'}</p>
      </Panel>
      <Panel title="Perbedaan antarmedia">
        <dl className="grid gap-4 sm:grid-cols-2">
          {result.bySource.map((s) => (
            <div key={s.source}>
              <dt className="font-semibold">{s.source}</dt>
              <dd className="text-muted">Hanya di sini: {s.unique.join(', ') || 'tidak ada'}</dd>
              <dd className="text-muted">Angka: {s.numbers.join(', ') || 'tidak ada'}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel title="Pernyataan yang perlu diperiksa">
        <ul className="space-y-2">
          {data.articles.flatMap((a) => sentences(a.excerpt).map((s, i) => (
            <li key={`${a.id}-${i}`}><strong>{labelSentence(s)}</strong> ({a.source}): {s}</li>
          )))}
        </ul>
        <p className="mt-3 text-sm text-muted">Label hanya saran berdasarkan kata penanda.</p>
      </Panel>
      <Panel title="Kronologi berdasarkan waktu terbit">
        {data.articles.map((a) => <NewsCard key={a.id} article={a} />)}
      </Panel>
    </div>
  )
}
