import { EmptyState, ErrorState, Loading, Panel } from '../components/ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { getSources } from '../services/news.js'
import { safeUrl } from '../utils/date.js'

export default function Sources() {
  const { data, error, loading, retry } = useAsync(getSources)
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">Sumber berita</h1>
      <Panel title="Sumber aktif">
        {loading ? <Loading /> : error ? <ErrorState onRetry={retry} /> : data.length === 0 ? (
          <EmptyState title="Belum ada sumber aktif" note="Aktifkan sumber melalui SQL Editor Supabase." />
        ) : (
          <ul className="divide-y divide-line">
            {data.map((s) => (
              <li key={s.id} className="py-3">
                <a href={safeUrl(s.site_url)} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline">{s.name}</a>
                <p className="text-sm text-muted">{s.country}, {s.language === 'id' ? 'Indonesia' : 'Inggris'}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
