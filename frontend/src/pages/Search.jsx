import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import NewsCard from '../components/NewsCard.jsx'
import { EmptyState, ErrorState, Loading, Pagination, Panel } from '../components/ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { getFilters, searchArticles } from '../services/news.js'
import { PAGE_SIZE, toSearchArgs } from '../utils/search.js'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const key = params.toString()
  const result = useAsync(useCallback(() => searchArticles(toSearchArgs(new URLSearchParams(key))), [key]))
  const { data: filters } = useAsync(getFilters)
  const q = params.get('q')
  const page = Math.max(1, Number(params.get('hal')) || 1)

  function change(name, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    if (name !== 'hal') next.delete('hal')
    setParams(next)
  }

  const countries = [...new Set(filters?.sources.map((s) => s.country))]
  const selects = [
    ['bahasa', 'Bahasa', [['id', 'Indonesia'], ['en', 'Inggris']]],
    ['media', 'Media', filters?.sources.map((s) => [s.id, s.name]) ?? []],
    ['negara', 'Negara media', countries.map((c) => [c, c])],
    ['kategori', 'Kategori', filters?.categories.map((c) => [c.id, c.name]) ?? []],
  ]

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">Cari berita</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {selects.map(([name, label, options]) => (
          <label key={name}>{label}
            <select className="field" value={params.get(name) ?? ''} onChange={(e) => change(name, e.target.value)}>
              <option value="">Semua</option>
              {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
            </select>
          </label>
        ))}
        {[['dari', 'Dari tanggal'], ['sampai', 'Sampai tanggal']].map(([name, label]) => (
          <label key={name}>{label}
            <input type="date" className="field" value={params.get(name) ?? ''} onChange={(e) => change(name, e.target.value)} />
          </label>
        ))}
      </div>
      <button type="button" className="btn" onClick={() => setParams({})}>Hapus filter</button>
      <Panel title={q ? `Hasil untuk “${q}”` : 'Berita terbaru'}>
        {result.loading ? <Loading /> : result.error ? <ErrorState onRetry={result.retry} /> : result.data.items.length === 0 ? (
          <EmptyState title="Tidak ada hasil" note="Coba kata kunci lain atau longgarkan filter." />
        ) : (
          <>
            <p className="text-muted">{result.data.total >= 1000 ? '1000+' : result.data.total} berita{result.data.total >= 1000 ? ' (tampil 1000 teratas, persempit dengan filter)' : ''}</p>
            {result.data.items.map((a) => <NewsCard key={a.id} article={a} />)}
            <Pagination page={page} pages={Math.ceil(result.data.total / PAGE_SIZE)} onChange={(n) => change('hal', String(n))} />
          </>
        )}
      </Panel>
    </div>
  )
}
