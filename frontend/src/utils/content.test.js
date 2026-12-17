import { expect, test } from 'vitest'
import { buildPrompt, buildScript, toCSV } from './content.js'

const items = [{ source: 'A', title: '=HYPERLINK("x")', excerpt: 'Isi', url: 'https://e.com', note: '' }]

test('CSV menetralkan rumus', () => expect(toCSV(items)).toContain(`"'=HYPERLINK(""x"")"`))

test('naskah dan prompt menyebut sumber dan status verifikasi', () => {
  expect(buildScript('banjir', items)).toContain('Menurut A')
  expect(buildScript('banjir', items)).toContain('BELUM TERVERIFIKASI')
  expect(buildPrompt('shorts', 'banjir', items)).toContain('https://e.com')
})
