import { expect, test } from 'vitest'
import { formatWIB, safeUrl } from './date.js'

test('UTC ditampilkan sebagai WIB (+7)', () => {
  const out = formatWIB('2026-12-16T18:30:00Z')
  expect(out).toContain('17 Des 2026')
  expect(out).toContain('01.30')
})

test('nilai kosong atau rusak aman', () => {
  expect(formatWIB(null)).toBe('Belum ada')
  expect(formatWIB('x')).toBe('Belum ada')
})

test('hanya tautan http/https', () => {
  expect(safeUrl('https://example.com')).toBe('https://example.com')
  expect(safeUrl('javascript:alert(1)')).toBeNull()
})
