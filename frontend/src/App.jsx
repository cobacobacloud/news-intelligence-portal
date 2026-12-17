import { Route, Routes } from 'react-router'
import AppLayout from './layouts/AppLayout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Search from './pages/Search.jsx'
import Sources from './pages/Sources.jsx'
import Article from './pages/Article.jsx'
import Intelligence from './pages/Intelligence.jsx'
import Topic from './pages/Topic.jsx'
import Research from './pages/Research.jsx'
import Studio from './pages/Studio.jsx'
import Placeholder from './pages/Placeholder.jsx'

const later = [
  ['admin', 'Admin', 'Login dan pengelolaan diselesaikan di Tahap 7.'],
]

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="cari" element={<Search />} />
        <Route path="artikel/:id" element={<Article />} />
        <Route path="intelligence" element={<Intelligence />} />
        <Route path="intelligence/:id" element={<Topic />} />
        <Route path="studio" element={<Studio />} />
        <Route path="riset" element={<Research />} />
        <Route path="sumber" element={<Sources />} />
        {later.map(([path, title, note]) => (
          <Route key={path} path={path} element={<Placeholder title={title} note={note} />} />
        ))}
        <Route path="*" element={<Placeholder title="Halaman tidak ditemukan" note="Pilih halaman lain dari menu." />} />
      </Route>
    </Routes>
  )
}
