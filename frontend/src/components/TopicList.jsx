import { Link } from 'react-router'
import { formatWIB } from '../utils/date.js'
import { EmptyState, ErrorState, Loading } from './ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { getTopics } from '../services/news.js'

export default function TopicList({ limit = 50 }) {
  const { data, error, loading, retry } = useAsync(getTopics)
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />
  if (!data.length) return <EmptyState title="Belum ada topik" note="Topik muncul bila dua media memuat judul yang mirip." />
  const top = [...data].sort((a, b) => b.total - a.total).slice(0, limit)
  return (
    <ul className="divide-y divide-line">
      {top.map((t) => (
        <li key={t.id} className="py-3">
          <Link to={`/intelligence/${t.id}`} className="font-semibold hover:underline">{t.title}</Link>
          <p className="text-sm text-muted">{t.total} berita, terbaru {formatWIB(t.last_seen_at)}</p>
        </li>
      ))}
    </ul>
  )
}
