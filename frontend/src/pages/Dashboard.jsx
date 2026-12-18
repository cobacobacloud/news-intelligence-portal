import { EmptyState, ErrorState, Loading, Panel } from '../components/ui.jsx'
import Bars from '../components/Bars.jsx'
import TopicList from '../components/TopicList.jsx'
import NewsCard from '../components/NewsCard.jsx'
import useAsync from '../hooks/useAsync.js'
import { getDashboard } from '../services/news.js'
import { formatWIB } from '../utils/date.js'

export default function Dashboard() {
  const { data, error, loading, retry } = useAsync(getDashboard)
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />

  const stats = [['Total berita', data.total], ['Sumber aktif', data.sources], ['Berita hari ini', data.today]]
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-3xl font-bold">Dashboard</h1>
        <p className="text-muted">Sinkronisasi terakhir: {formatWIB(data.lastSync)}</p>
        {(!data.lastSync || Date.now() - new Date(data.lastSync) > 3 * 3600_000) && (
          <p role="alert" className="font-semibold">Sinkronisasi tertunda lebih dari 3 jam. Data mungkin tidak terbaru.</p>
        )}
      </div>
      <dl className="grid grid-cols-3 divide-x divide-line rounded-lg border border-line bg-surface">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse p-3 md:p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-serif text-3xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Berita terbit, 7 hari terakhir" className="lg:col-span-2">
          <Bars rows={data.daily.map((d) => ({ label: d.day, total: d.total }))} />
        </Panel>
        <Panel title="Distribusi kategori">
          {data.categories.length
            ? <Bars rows={data.categories.map((c) => ({ label: c.name, total: c.total }))} />
            : <EmptyState title="Belum ada data" note="Muncul setelah berita terkumpul." />}
        </Panel>
        <Panel title="Berita terbaru" className="lg:col-span-2">
          {data.latest.length
            ? data.latest.map((a) => <NewsCard key={a.id} article={a} />)
            : <EmptyState title="Belum ada berita" note="Periksa log collector di GitHub Actions." />}
        </Panel>
        <Panel title="Topik populer">
          <TopicList limit={5} />
        </Panel>
      </div>
    </div>
  )
}
