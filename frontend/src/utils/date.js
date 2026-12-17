const formatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function formatWIB(value) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return 'Belum ada'
  return `${formatter.format(date)} WIB`
}

export function safeUrl(value) {
  return /^https?:\/\//i.test(value ?? '') ? value : null
}
