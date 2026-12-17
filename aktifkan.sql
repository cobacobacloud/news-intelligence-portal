update public.sources set status = 'active' where id in (
  select source_id from public.source_feeds where feed_url in (
  'https://www.antaranews.com/rss/terkini.xml',
  'https://news.detik.com/berita/rss',
  'https://www.cnnindonesia.com/rss',
  'https://rss.tempo.co/',
  'https://feed.liputan6.com/rss/news',
  'https://republika.co.id/rss',
  'https://www.aljazeera.com/xml/rss/all.xml'));
select name, status from public.sources where status = 'active' order by name;
