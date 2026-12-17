insert into public.categories (name, slug) values
 ('Nasional','nasional'),('Internasional','internasional'),('Politik','politik'),('Hukum','hukum'),
 ('Ekonomi','ekonomi'),('Sosial','sosial'),('Pendidikan','pendidikan'),('Teknologi','teknologi'),
 ('Kesehatan','kesehatan'),('Lingkungan','lingkungan'),('Olahraga','olahraga'),('Lainnya','lainnya')
on conflict do nothing;

-- Semua sumber INACTIVE sampai feed lolos cek_feed.py dan ketentuannya Anda periksa.
insert into public.sources (name, slug, site_url, country, language, terms_note) values
 ('ANTARA News (English)','antara-en','https://en.antaranews.com','ID','en','Periksa ketentuan penggunaan'),
 ('BBC News Indonesia','bbc-indonesia','https://www.bbc.com/indonesia','GB','id','Periksa ketentuan penggunaan'),
 ('BBC News World','bbc-world','https://www.bbc.com/news/world','GB','en','Periksa ketentuan penggunaan'),
 ('The Guardian World','guardian-world','https://www.theguardian.com/world','GB','en','Feed dilaporkan hanya untuk pemakaian pribadi nonkomersial; pastikan izinnya')
on conflict do nothing;

insert into public.source_feeds (source_id, feed_url, category_id)
select s.id, v.url, c.id from (values
 ('antara-en','https://en.antaranews.com/rss/news.xml','nasional'),
 ('bbc-indonesia','https://feeds.bbci.co.uk/indonesia/rss.xml','lainnya'),
 ('bbc-world','https://feeds.bbci.co.uk/news/world/rss.xml','internasional'),
 ('guardian-world','https://www.theguardian.com/world/rss','internasional')
) v(slug, url, cat)
join public.sources s on s.slug = v.slug join public.categories c on c.slug = v.cat
on conflict do nothing;
