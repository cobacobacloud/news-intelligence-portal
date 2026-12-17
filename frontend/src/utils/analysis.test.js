import { expect, test } from 'vitest'
import { compare, labelSentence } from './analysis.js'

test('label tidak pernah menyatakan fakta', () => {
  expect(labelSentence('Ia diduga menerima uang, kata polisi.')).toBe('Dugaan')
  expect(labelSentence('Officials said the road is closed.')).toBe('Klaim atau pernyataan')
  expect(labelSentence('Banjir merendam 20 rumah.')).toBe('Dilaporkan media')
})

test('persamaan, perbedaan, dan angka per media', () => {
  const r = compare([{ source: 'A', title: 'Banjir rendam 20 rumah' }, { source: 'B', title: 'Banjir rendam 35 rumah warga' }])
  expect(r.shared).toEqual(['banjir', 'rendam', 'rumah'])
  expect(r.bySource.map((s) => s.numbers)).toEqual([['20'], ['35']])
  expect(r.bySource[1].unique).toEqual(['warga'])
})
