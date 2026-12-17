import { useSearchParams } from 'react-router'
import { EmptyState, Panel } from '../components/ui.jsx'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''

  function change(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const selects = [
    ['bahasa', 'Bahasa', [['id', 'Indonesia'], ['en', 'Inggris']]],
    ['cakupan', 'Cakupan', [['nasional', 'Nasional'], ['internasional', 'Internasional']]],
  ]

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">Cari berita</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {selects.map(([key, label, options]) => (
          <label key={key}>{label}
            <select className="field" value={params.get(key) ?? ''} onChange={(e) => change(key, e.target.value)}>
              <option value="">Semua</option>
              {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
            </select>
          </label>
        ))}
        {[['dari', 'Dari tanggal'], ['sampai', 'Sampai tanggal']].map(([key, label]) => (
          <label key={key}>{label}
            <input type="date" className="field" value={params.get(key) ?? ''} onChange={(e) => change(key, e.target.value)} />
          </label>
        ))}
      </div>
      <Panel title={q ? `Hasil untuk “${q}”` : 'Hasil'}>
        <EmptyState title="Pencarian belum aktif" note="Kata kunci dan filter sudah tersimpan di alamat halaman. Hasil pencarian tersedia di Tahap 4." />
      </Panel>
    </div>
  )
}
