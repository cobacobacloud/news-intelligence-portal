const STOP = new Set('yang dan di ke dari untuk dengan pada ini itu akan dalam tidak ada juga the a an and of to in on for with at by from as is are was were be has have that it'.split(' '))

// Urutan menentukan prioritas. Tidak ada label "fakta": aplikasi tidak memverifikasi.
const MARKERS = [
  ['Dugaan', /\b(diduga|dugaan|disinyalir|kabarnya|konon|alleged(ly)?|reportedly|suspected|may|might)\b/i],
  ['Opini atau penilaian', /\b(menilai|berpendapat|seharusnya|sebaiknya|believes?|should|argues?|opinion)\b/i],
  ['Klaim atau pernyataan', /\b(klaim|mengklaim|menurut|kata|ujar|mengatakan|menyatakan|says?|said|claim(s|ed)?|according to)\b/i],
]

export const labelSentence = (text) => MARKERS.find(([, re]) => re.test(text))?.[0] ?? 'Dilaporkan media'

export const sentences = (text) => (text ?? '').split(/(?<=[.!?])\s+/).filter(Boolean)

const words = (text) => new Set((text.toLowerCase().match(/\p{L}{3,}|\d+([.,]\d+)*/gu) ?? []).filter((w) => !STOP.has(w)))

export function compare(articles) {
  const bySource = new Map()
  for (const a of articles) bySource.set(a.source, `${bySource.get(a.source) ?? ''} ${a.title} ${a.excerpt ?? ''}`)
  const sets = [...bySource].map(([source, text]) => [source, words(text)])
  const counts = new Map()
  for (const [, set] of sets) for (const w of set) counts.set(w, (counts.get(w) ?? 0) + 1)
  return {
    shared: [...counts].filter(([, n]) => n > 1).map(([w]) => w),
    bySource: sets.map(([source, set]) => ({
      source,
      unique: [...set].filter((w) => counts.get(w) === 1 && !/^\d/.test(w)).slice(0, 15),
      numbers: [...set].filter((w) => /^\d/.test(w)),
    })),
  }
}
