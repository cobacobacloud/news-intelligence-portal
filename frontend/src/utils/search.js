const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const PAGE_SIZE = 10
export const isUuid = (v) => UUID.test(v ?? '')

// Parameter URL menjadi argumen fungsi search_articles; nilai tidak valid diabaikan.
export function toSearchArgs(params) {
  const get = (k, ok) => (ok(params.get(k) ?? '') ? params.get(k) : null)
  const date = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v)
  const page = Math.max(1, Number.parseInt(params.get('hal'), 10) || 1)
  return {
    p_q: get('q', Boolean),
    p_language: get('bahasa', (v) => v === 'id' || v === 'en'),
    p_country: get('negara', (v) => /^[A-Z]{2}$/.test(v)),
    p_source: get('media', isUuid),
    p_category: get('kategori', isUuid),
    p_from: get('dari', date),
    p_to: get('sampai', date),
    p_limit: PAGE_SIZE,
    p_offset: (page - 1) * PAGE_SIZE,
  }
}
