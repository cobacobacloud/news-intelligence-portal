import { Link } from 'react-router'
import { formatWIB, safeUrl } from '../utils/date.js'

export default function NewsCard({ article }) {
  const url = safeUrl(article.url)
  return (
    <article className="border-b border-line py-4 last:border-0">
      <p className="text-sm text-muted">{article.source}, {formatWIB(article.publishedAt)}</p>
      <h3 className="font-serif text-lg font-semibold">
        <Link to={`/artikel/${article.id}`} className="hover:underline">{article.title}</Link>
      </h3>
      <p className="mt-1 max-w-prose text-muted">{article.excerpt}</p>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold text-accent underline">Baca di situs asli</a>}
    </article>
  )
}
