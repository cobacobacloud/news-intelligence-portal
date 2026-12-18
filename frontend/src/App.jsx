import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { Loading } from './components/ui.jsx'
import AppLayout from './layouts/AppLayout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Search from './pages/Search.jsx'
import Sources from './pages/Sources.jsx'
import Placeholder from './pages/Placeholder.jsx'

const Article = lazy(() => import('./pages/Article.jsx'))
const Intelligence = lazy(() => import('./pages/Intelligence.jsx'))
const Topic = lazy(() => import('./pages/Topic.jsx'))
const Research = lazy(() => import('./pages/Research.jsx'))
const Studio = lazy(() => import('./pages/Studio.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="cari" element={<Search />} />
        <Route path="artikel/:id" element={<Article />} />
        <Route path="intelligence" element={<Intelligence />} />
        <Route path="intelligence/:id" element={<Topic />} />
        <Route path="studio" element={<Studio />} />
        <Route path="riset" element={<Research />} />
        <Route path="admin" element={<Admin />} />
        <Route path="sumber" element={<Sources />} />
        <Route path="*" element={<Placeholder title="Halaman tidak ditemukan" note="Pilih halaman lain dari menu." />} />
      </Route>
    </Routes>
    </Suspense>
  )
}
