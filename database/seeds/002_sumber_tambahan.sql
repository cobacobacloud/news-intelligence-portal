-- Kandidat dari RSS Starter Pack. Semua NONAKTIF sampai lolos pengujian. Aman diulang.
create temp table kandidat (name text, slug text, site_url text, country text, language text, feed_url text, cat text);
insert into kandidat values
('ANTARA News','antara-news','https://www.antaranews.com','ID','id','https://www.antaranews.com/rss/terkini.xml','nasional'),
('Detik News','detik-news','https://news.detik.com','ID','id','https://news.detik.com/berita/rss','nasional'),
('Detik Finance','detik-finance','https://finance.detik.com','ID','id','https://finance.detik.com/rss','ekonomi'),
('CNN Indonesia','cnn-indonesia','https://www.cnnindonesia.com','ID','id','https://www.cnnindonesia.com/rss','nasional'),
('Tempo','tempo','https://tempo.co','ID','id','https://rss.tempo.co/','nasional'),
('Liputan6','liputan6','https://liputan6.com','ID','id','https://feed.liputan6.com/rss/news','nasional'),
('Republika','republika','https://republika.co.id','ID','id','https://republika.co.id/rss','nasional'),
('Tribunnews','tribunnews','https://www.tribunnews.com','ID','id','https://www.tribunnews.com/rss','nasional'),
('Okezone','okezone','https://www.okezone.com','ID','id','https://www.okezone.com/rss','nasional'),
('SINDOnews Nasional','sindonews-nasional','https://nasional.sindonews.com','ID','id','https://nasional.sindonews.com/rss','politik'),
('CNBC Indonesia','cnbc-indonesia','https://www.cnbcindonesia.com','ID','id','https://www.cnbcindonesia.com/rss','ekonomi'),
('Kontan','kontan','https://www.kontan.co.id','ID','id','https://www.kontan.co.id/rss','ekonomi'),
('Suara.com','suara-com','https://www.suara.com','ID','id','https://www.suara.com/rss/news','nasional'),
('Kumparan','kumparan','https://kumparan.com','ID','id','https://lapi.kumparan.com/v2.0/rss/','nasional'),
('Media Indonesia','media-indonesia','https://mediaindonesia.com','ID','id','https://mediaindonesia.com/feed','nasional'),
('Jawa Pos','jawa-pos','https://www.jawapos.com','ID','id','https://www.jawapos.com/nasional/rss','nasional'),
('RMOL','rmol','https://rmol.id','ID','id','https://rmol.id/feed','politik'),
('VOI','voi','https://www.voi.id','ID','id','https://www.voi.id/rss','nasional'),
('RRI','rri','https://www.rri.co.id','ID','id','https://www.rri.co.id/rss','nasional'),
('Mongabay Indonesia','mongabay-indonesia','https://www.mongabay.co.id','ID','id','https://www.mongabay.co.id/feed','lingkungan'),
('VIVA','viva','https://www.viva.co.id','ID','id','https://www.viva.co.id/rss','nasional'),
('Tribun Jabar','tribun-jabar','https://jabar.tribunnews.com','ID','id','https://jabar.tribunnews.com/rss','nasional'),
('Tribun Jogja','tribun-jogja','https://jogja.tribunnews.com','ID','id','https://jogja.tribunnews.com/rss','nasional'),
('Tribun Jateng','tribun-jateng','https://jateng.tribunnews.com','ID','id','https://jateng.tribunnews.com/rss','nasional'),
('Tribun Jatim','tribun-jatim','https://jatim.tribunnews.com','ID','id','https://jatim.tribunnews.com/rss','nasional'),
('Tribun Sumsel','tribun-sumsel','https://sumsel.tribunnews.com','ID','id','https://sumsel.tribunnews.com/rss','nasional'),
('Tribun Medan','tribun-medan','https://medan.tribunnews.com','ID','id','https://medan.tribunnews.com/rss','nasional'),
('Tribun Banten','tribun-banten','https://banten.tribunnews.com','ID','id','https://banten.tribunnews.com/rss','nasional'),
('BBC News','bbc-news','https://bbci.co.uk','GB','en','https://feeds.bbci.co.uk/news/rss.xml','internasional'),
('BBC World','bbc-world','https://bbci.co.uk','GB','en','https://feeds.bbci.co.uk/news/world/rss.xml','internasional'),
('Al Jazeera','al-jazeera','https://www.aljazeera.com','QA','en','https://www.aljazeera.com/xml/rss/all.xml','internasional'),
('The Guardian World','the-guardian-world','https://www.theguardian.com','GB','en','https://www.theguardian.com/world/rss','internasional'),
('Deutsche Welle','deutsche-welle','https://dw.com','DE','en','https://rss.dw.com/xml/rss-en-all','internasional'),
('France 24','france-24','https://www.france24.com','FR','en','https://www.france24.com/en/rss','internasional'),
('Sky News','sky-news','https://skynews.com','GB','en','https://feeds.skynews.com/feeds/rss/home.xml','internasional'),
('NPR News','npr-news','https://npr.org','US','en','https://feeds.npr.org/1001/rss.xml','internasional'),
('New York Times','new-york-times','https://nytimes.com','US','en','https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml','internasional'),
('Washington Post World','washington-post-world','https://washingtonpost.com','US','en','https://feeds.washingtonpost.com/rss/world','internasional'),
('SCMP','scmp','https://www.scmp.com','HK','en','https://www.scmp.com/rss/91/feed/','internasional'),
('ABC News','abc-news','https://abcnews.go.com','US','en','https://abcnews.go.com/abcnews/topstories','internasional'),
('CBS News','cbs-news','https://www.cbsnews.com','US','en','https://www.cbsnews.com/latest/rss/main','internasional'),
('Fox News','fox-news','https://moxie.foxnews.com','US','en','https://moxie.foxnews.com/google-publisher/latest.xml','internasional'),
('ProPublica','propublica','https://www.propublica.org','US','en','https://www.propublica.org/feeds/propublica/main','lainnya'),
('NASA','nasa','https://www.nasa.gov','US','en','https://www.nasa.gov/feed/','teknologi'),
('Ars Technica','ars-technica','https://arstechnica.com','US','en','https://feeds.arstechnica.com/arstechnica/index','teknologi'),
('The Verge','the-verge','https://www.theverge.com','US','en','https://www.theverge.com/rss/index.xml','teknologi'),
('TechCrunch','techcrunch','https://techcrunch.com','US','en','https://techcrunch.com/feed/','teknologi'),
('MarketWatch','marketwatch','https://marketwatch.com','US','en','https://feeds.marketwatch.com/marketwatch/topstories/','ekonomi'),
('ESPN','espn','https://www.espn.com','US','en','https://www.espn.com/espn/rss/news','olahraga'),
('BBC Sport','bbc-sport','https://bbci.co.uk','GB','en','https://feeds.bbci.co.uk/sport/rss.xml','olahraga'),
('ScienceDaily','sciencedaily','https://www.sciencedaily.com','US','en','https://www.sciencedaily.com/rss/all.xml','teknologi');
delete from kandidat k where exists (select 1 from public.source_feeds f where f.feed_url = k.feed_url);
insert into public.sources (name, slug, site_url, country, language, terms_note)
select name, slug, site_url, country, language, 'Periksa ketentuan penggunaan' from kandidat on conflict do nothing;
insert into public.source_feeds (source_id, feed_url, category_id)
select s.id, k.feed_url, c.id from kandidat k join public.sources s on s.slug = k.slug
join public.categories c on c.slug = k.cat on conflict do nothing;
drop table kandidat;
select count(*) as sumber, count(*) filter (where status = 'active') as aktif from public.sources;
