import { EmptyState, Panel } from '../components/ui.jsx'

export default function Sources() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">Sumber berita</h1>
      <Panel title="Daftar sumber">
        <EmptyState title="Belum ada sumber" note="Sumber dengan feed terverifikasi ditambahkan di Tahap 2." />
      </Panel>
    </div>
  )
}
