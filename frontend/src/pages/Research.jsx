import { useCallback, useState } from 'react'
import RequireLogin from '../components/RequireLogin.jsx'
import { EmptyState, ErrorState, Loading, Panel } from '../components/ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { createProject, getItems, getProjects, removeItem, updateItem } from '../services/research.js'
import { download, toCSV, toReport } from '../utils/content.js'
import { formatWIB, safeUrl } from '../utils/date.js'

function Project({ project }) {
  const items = useAsync(useCallback(() => getItems(project.id), [project.id]))
  const [message, setMessage] = useState('')
  if (items.loading) return <Loading />
  if (items.error) return <ErrorState onRetry={items.retry} />
  if (!items.data.length) return <EmptyState title="Proyek masih kosong" note="Buka sebuah berita, lalu pilih Simpan ke proyek riset." />

  const save = (id, values) => updateItem(id, values).then(
    () => setMessage('Tersimpan. Muat ulang proyek sebelum mengekspor.'),
    () => setMessage('Gagal menyimpan.'))

  return (
    <Panel title={project.title}>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => download('laporan.md', toReport(project.title, items.data))}>Unduh laporan</button>
        <button type="button" className="btn" onClick={() => download('referensi.csv', toCSV(items.data))}>Unduh referensi CSV</button>
        <button type="button" className="btn" onClick={items.retry}>Muat ulang</button>
      </div>
      <p role="status">{message}</p>
      {items.data.map((i) => (
        <div key={i.id} className="space-y-2 border-b border-line py-4">
          <p className="text-sm text-muted">{i.source}, {formatWIB(i.publishedAt)}</p>
          <a href={safeUrl(i.url)} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{i.title}</a>
          <label className="block">Tanggal kejadian<input type="date" className="field" defaultValue={i.eventDate} onBlur={(e) => save(i.id, { event_date: e.target.value || null })} /></label>
          <label className="block">Catatan<textarea className="field py-2" defaultValue={i.note} onBlur={(e) => save(i.id, { note: e.target.value })} /></label>
          <button type="button" className="btn" onClick={() => removeItem(i.id).then(items.retry, () => setMessage('Gagal menghapus.'))}>Keluarkan dari proyek</button>
        </div>
      ))}
    </Panel>
  )
}

function Workspace() {
  const projects = useAsync(getProjects)
  const [selected, setSelected] = useState(null)
  const [message, setMessage] = useState('')
  async function create(e) {
    e.preventDefault()
    const form = e.target
    try { await createProject(new FormData(form).get('title').trim()); form.reset(); projects.retry() }
    catch { setMessage('Gagal membuat proyek.') }
  }
  if (projects.loading) return <Loading />
  if (projects.error) return <ErrorState onRetry={projects.retry} />
  return (
    <div className="space-y-4">
      <form onSubmit={create} className="flex gap-2">
        <input name="title" required pattern=".*\S.*" aria-label="Nama proyek baru" placeholder="Nama proyek baru" className="field" />
        <button className="btn">Buat</button>
      </form>
      <p role="status">{message}</p>
      <div className="flex flex-wrap gap-2">
        {projects.data.map((p) => <button key={p.id} type="button" className={`btn ${selected?.id === p.id ? 'text-accent' : ''}`} onClick={() => setSelected(p)}>{p.title}</button>)}
      </div>
      {selected && <Project key={selected.id} project={selected} />}
    </div>
  )
}

export default function Research() {
  return (<><h1 className="mb-3 font-serif text-3xl font-bold">Research Workspace</h1><RequireLogin><Workspace /></RequireLogin></>)
}
