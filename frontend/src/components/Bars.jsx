export default function Bars({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.total))
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-2 text-sm">
          <span className="truncate">{r.label}</span>
          <span aria-hidden="true" className="h-3 rounded-sm bg-accent" style={{ width: `${(r.total / max) * 100}%` }} />
          <span className="text-right tabular-nums">{r.total}</span>
        </li>
      ))}
    </ul>
  )
}
