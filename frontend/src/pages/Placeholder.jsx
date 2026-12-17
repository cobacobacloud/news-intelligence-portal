import { EmptyState, Panel } from '../components/ui.jsx'

export default function Placeholder({ title, note }) {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">{title}</h1>
      <Panel title="Status">
        <EmptyState title="Belum tersedia" note={note} />
      </Panel>
    </div>
  )
}
