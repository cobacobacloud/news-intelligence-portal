import { useState } from 'react'
import RequireLogin from '../components/RequireLogin.jsx'
import { Panel } from '../components/ui.jsx'
import useAsync from '../hooks/useAsync.js'
import { getDrafts, getItems, getProjects, saveDraft } from '../services/research.js'
import { buildPrompt, buildScript, FORMATS, toRefs } from '../utils/content.js'
import { safeUrl } from '../utils/date.js'

function Editor() {
  const projects = useAsync(getProjects)
  const drafts = useAsync(getDrafts)
  const [format, setFormat] = useState('shorts')
  const [draft, setDraft] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [message, setMessage] = useState('')

  const [busy, setBusy] = useState('')
  const [done, setDone] = useState('')
  const flash = (key) => {
    setDone(key)
    setTimeout(() => setDone((d) => (d === key ? '' : d)), 2500)
  }
  const label = (key, idle) => (busy === key ? 'Menyimpan…' : done === key ? (key.startsWith('salin') ? 'Tersalin ✓' : 'Tersimpan ✓') : idle)

  async function start(id) {
    const project = projects.data?.find((p) => p.id === id)
    if (!project) return
    try {
      const items = await getItems(id)
      if (!items.length) return setMessage('Proyek ini belum berisi berita.')
      setDraft({ project_id: id, format, title: project.title, body: buildScript(project.title, items), source_refs: toRefs(items), verification_notes: '', status: 'draft' })
      setPrompt(buildPrompt(format, project.title, items))
      setMessage('')
    } catch { setMessage('Gagal memuat proyek.') }
  }

  async function save(status) {
    if (status === 'final' && !draft.verification_notes?.trim()) return setMessage('Isi catatan verifikasi sebelum menandai final.')
    setBusy(status)
    setMessage('')
    try {
      setDraft(await saveDraft({ ...draft, status }))
      flash(status)
      setMessage(status === 'final' ? 'Draf ditandai final.' : 'Draf tersimpan.')
      drafts.retry()
    } catch { setMessage('Gagal menyimpan. Periksa koneksi lalu coba lagi.') }
    finally { setBusy('') }
  }

  const copy = (key, text) => navigator.clipboard.writeText(text).then(() => { flash(key); setMessage('Disalin ke clipboard. Tempel dengan Ctrl+V.') }, () => setMessage('Gagal menyalin. Blok teks lalu salin manual.'))
  const set = (key) => (e) => setDraft({ ...draft, [key]: e.target.value, status: 'draft' })

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label>Format<select className="field" value={format} onChange={(e) => setFormat(e.target.value)}>{Object.entries(FORMATS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label>Buat dari proyek<select className="field" value="" onChange={(e) => start(e.target.value)}>
          <option value="">Pilih proyek</option>{projects.data?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
        <label>Buka draf<select className="field" value="" onChange={(e) => { setDraft(drafts.data.find((d) => d.id === e.target.value) ?? null); setPrompt('') }}>
          <option value="">Pilih draf</option>{drafts.data?.map((d) => <option key={d.id} value={d.id}>{d.title} ({d.status})</option>)}</select></label>
      </div>
      {(projects.error || drafts.error) && <p role="alert">Sebagian data gagal dimuat. Muat ulang halaman.</p>}
      {!draft && <p role="status">{message}</p>}
      {draft && (
        <Panel title={`Draf ${FORMATS[draft.format] ?? ''} (${draft.status})`}>
          <label className="block">Judul<input className="field" value={draft.title} onChange={set('title')} /></label>
          <label className="block">Naskah<textarea rows={16} className="field py-2" value={draft.body} onChange={set('body')} /></label>
          <label className="block">Catatan verifikasi (apa yang sudah dicek)<textarea className="field py-2" value={draft.verification_notes ?? ''} onChange={set('verification_notes')} /></label>
          <h3 className="mt-3 font-semibold">Sumber referensi</h3>
          <ol className="list-decimal pl-5">{draft.source_refs.map((r) => <li key={r.url}><a href={safeUrl(r.url)} target="_blank" rel="noopener noreferrer" className="underline">{r.source}: {r.title}</a></li>)}</ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => save('draft')}>{label('draft', 'Simpan draf')}</button>
            <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => save('final')}>{label('final', 'Tandai final')}</button>
            <button type="button" className="btn" onClick={() => copy('salin-naskah', `${draft.title}\n\n${draft.body}\n\nSumber:\n${draft.source_refs.map((r) => r.url).join('\n')}`)}>{label('salin-naskah', 'Salin naskah')}</button>
            {prompt && <button type="button" className="btn" onClick={() => copy('salin-prompt', prompt)}>{label('salin-prompt', 'Salin prompt AI')}</button>}
          </div>
          <p role="status" className="mt-2 font-semibold">{message}</p>
        </Panel>
      )}
    </div>
  )
}

export default function Studio() {
  return (<><h1 className="mb-3 font-serif text-3xl font-bold">Content Studio</h1><RequireLogin><Editor /></RequireLogin></>)
}
