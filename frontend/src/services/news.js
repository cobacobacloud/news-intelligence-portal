// Tahap 1: belum ada database, jadi hasilnya kosong (bukan data contoh).
// Di Tahap 3 isi fungsi ini diganti dengan query Supabase.
export async function getDashboard() {
  return { total: 0, sources: 0, today: 0, lastSync: null, latest: [], topics: [], categories: [] }
}
