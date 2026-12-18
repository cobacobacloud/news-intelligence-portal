import { useState } from 'react'
import RequireLogin from '../components/RequireLogin.jsx'
import { EmptyState, ErrorState, Loading, Panel } from '../components/ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { addSource, getAdmin, setRetention, setStatus } from '../services/admin.js'
import { formatWIB } from '../utils/date.js'

function Dashboard() {
  const { data, error, loading, retry } = useAsync(getAdmin)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />
  if (!data) return <EmptyState title="Bukan admin" note="Akun ini tidak memiliki hak pengelolaan." />
  const mb = Math.round(data.stats.bytes / 1048576)

  async function act(task, success, reload = true) {
    setBusy(true)
    setMessage('Memproses…')
    try { await task(); setMessage(success); if (reload) retry() }
    catch { setMessage('Gagal. Periksa isian (alamat feed mungkin sudah ada).') }
    finally { setBusy(false) }
  }
  function add(e) {
    e.preventDefault()
    act(() => addSource(Object.fromEntries(new FormData(e.target))), 'Sumber ditambahkan dalam keadaan nonaktif.')
  }

  return (
    <div className="space-y-4">
      <p role="status" className="sticky top-0 bg-bg py-1 font-semibold">{message}</p>
      <Panel title="Database">
        <p>{mb} MB dari 500 MB, {data.stats.articles} berita.</p>
        {mb >= 350 && <p role="alert" className="font-semibold">Hampir penuh. Kurangi sumber atau masa simpan.</p>}
        <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); const days = Number(new FormData(e.target).get('days')); if (window.confirm(`Berita lebih lama dari ${days} hari akan dihapus permanen pada sinkronisasi berikutnya. Lanjutkan?`)) act(() => setRetention(days), 'Masa simpan diperbarui.') }}>
          <label>Masa simpan (hari)<input name="days" type="number" min="30" max="3650" required defaultValue={data.retention} className="field" /></label>
          <button className="btn" disabled={busy}>Simpan</button>
        </form>
      </Panel>
      <Panel title="Tambah sumber">
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-2">
          <label>Nama<input name="name" required className="field" /></label>
          <label>Alamat situs<input name="site_url" type="url" required className="field" /></label>
          <label>Alamat RSS/Atom<input name="feed_url" type="url" required className="field" /></label>
          <label>Kode negara<input name="country" required pattern="[A-Za-z]{2}" defaultValue="ID" className="field" /></label>
          <label>Bahasa<select name="language" className="field"><option value="id">Indonesia</option><option value="en">Inggris</option></select></label>
          <button className="btn self-end" disabled={busy}>Tambah</button>
        </form>
      </Panel>
      <Panel title="Sumber">
        {data.sources.map((s) => (
          <div key={s.id} className="flex items-center justify-between gap-3 border-b border-line py-2">
            <span>{s.name} <span className="text-muted">({s.status})</span></span>
            {s.status !== 'unsupported' && <button type="button" className="btn" disabled={busy} onClick={() => act(() => setStatus(s.id, s.status === 'active' ? 'inactive' : 'active'), 'Status diperbarui.')}>{s.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}</button>}
          </div>
        ))}
      </Panel>
      <Panel title="Log sinkronisasi">
        {data.logs.map((l) => (
          <p key={l.id} className="border-b border-line py-2 text-sm">{formatWIB(l.started_at)}, {l.sources?.name}: <strong>{l.status}</strong>, baru {l.inserted}{l.error_message ? `, ${l.error_message}` : ''}</p>
        ))}
      </Panel>
    </div>
  )
}

export default function Admin() {
  return (<><h1 className="mb-3 font-serif text-3xl font-bold">Admin</h1><RequireLogin><Dashboard /></RequireLogin></>)
}
