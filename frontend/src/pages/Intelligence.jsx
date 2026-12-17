import TopicList from '../components/TopicList.jsx'
import { Panel } from '../components/ui.jsx'

export default function Intelligence() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">Intelligence</h1>
      <p className="text-muted">Pengelompokan otomatis berdasarkan kemiripan judul dalam satu bahasa. Bisa keliru.</p>
      <Panel title="Topik"><TopicList /></Panel>
    </div>
  )
}
