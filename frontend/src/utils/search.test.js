import { expect, test } from 'vitest'
import { toSearchArgs } from './search.js'

test('parameter valid diteruskan, yang rusak diabaikan', () => {
  const a = toSearchArgs(new URLSearchParams('q=banjir&bahasa=xx&media=1&dari=2026-12-01&hal=3'))
  expect(a).toMatchObject({ p_q: 'banjir', p_language: null, p_source: null, p_from: '2026-12-01', p_offset: 20 })
})
