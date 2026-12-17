import { useState } from 'react'
import useAsync from '../hooks/useAsync.js'
import useUser from '../hooks/useUser.js'
import { addToProject, getProjects } from '../services/research.js'

function Picker({ articleId }) {
  const { data } = useAsync(getProjects)
  const [message, setMessage] = useState('')
  async function save(projectId) {
    if (!projectId) return
    try { await addToProject(projectId, articleId); setMessage('Tersimpan.') }
    catch (e) { setMessage(e.status === 409 ? 'Sudah ada di proyek itu.' : 'Gagal menyimpan.') }
  }
  return (
    <div className="mt-4">
      <label>Simpan ke proyek riset
        <select className="field" defaultValue="" onChange={(e) => save(e.target.value)}>
          <option value="">{data?.length ? 'Pilih proyek' : 'Buat proyek dulu di menu Riset'}</option>
          {data?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </label>
      <p role="status">{message}</p>
    </div>
  )
}

export default function SaveToProject({ articleId }) {
  return useUser() ? <Picker articleId={articleId} /> : null
}
