export function Panel({ title, children, className = '' }) {
  return (
    <section className={`min-w-0 rounded-lg border border-line bg-surface p-4 ${className}`}>
      <h2 className="mb-3 font-serif text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function EmptyState({ title, note }) {
  return (
    <div className="py-8 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-muted">{note}</p>
    </div>
  )
}

export function ErrorState({ onRetry }) {
  return (
    <div role="alert" className="py-8 text-center">
      <p className="mb-3">Data gagal dimuat. Periksa koneksi Anda.</p>
      <button type="button" className="btn" onClick={onRetry}>Coba lagi</button>
    </div>
  )
}

export function Loading() {
  return (
    <div role="status" aria-label="Memuat" className="space-y-3 motion-safe:animate-pulse">
      {[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-md bg-line" />)}
    </div>
  )
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null
  return (
    <nav aria-label="Halaman" className="mt-4 flex items-center justify-center gap-3">
      <button type="button" className="btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>Sebelumnya</button>
      <span>{page} / {pages}</span>
      <button type="button" className="btn" disabled={page >= pages} onClick={() => onChange(page + 1)}>Berikutnya</button>
    </nav>
  )
}
