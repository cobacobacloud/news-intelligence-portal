-- Aman di SQL Editor: semua data uji di-rollback.
begin;
insert into public.sources (id, name, slug, site_url, country, language, status)
 values ('00000000-0000-0000-0000-0000000000b1','Uji','uji-cari','https://example.com','ID','id','active');
insert into public.articles (source_id, title, url, canonical_url, language, content_hash, published_at, status)
select '00000000-0000-0000-0000-0000000000b1', t, u, u, l, u, w::timestamptz, st from (values
 ('Pemerintah membahas pendidikan','https://example.com/c1','id','2026-12-16T18:30:00Z','published'),
 ('Schools are reopening','https://example.com/c2','en','2026-12-16T10:00:00Z','published'),
 ('Pendidikan tersembunyi','https://example.com/c3','id','2026-12-16T18:30:00Z','hidden')
) v(t,u,l,w,st);
set local role anon;
do $$
declare s uuid := '00000000-0000-0000-0000-0000000000b1';
begin
  if (select count(*) from public.search_articles(p_q => 'didik', p_source => s)) <> 1 then raise exception 'GAGAL: pencarian Indonesia'; end if;
  if (select count(*) from public.search_articles(p_q => 'school reopen', p_source => s)) <> 1 then raise exception 'GAGAL: pencarian Inggris'; end if;
  if (select count(*) from public.search_articles(p_source => s, p_from => '2026-12-17', p_to => '2026-12-17')) <> 1 then raise exception 'GAGAL: tanggal WIB'; end if;
  if (select max(total) from public.search_articles(p_source => s, p_limit => 1)) <> 2 then raise exception 'GAGAL: total paginasi'; end if;
  perform * from public.daily_counts(7);
  perform * from public.category_counts();
end $$;
rollback;
select 'LULUS: semua cek pencarian' as hasil;
