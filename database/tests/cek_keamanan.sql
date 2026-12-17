-- Aman dijalankan di SQL Editor: semua perubahan dibatalkan (rollback).
begin;
insert into public.sources (id, name, slug, site_url, country, language)
  values ('00000000-0000-0000-0000-0000000000a1','Uji','uji-rls','https://example.com','ID','id');
insert into public.articles (source_id, title, url, canonical_url, language, content_hash, status) values
 ('00000000-0000-0000-0000-0000000000a1','Pemerintah membahas anggaran pendidikan','https://example.com/1','https://example.com/1','id','h1','published'),
 ('00000000-0000-0000-0000-0000000000a1','Tersembunyi','https://example.com/2','https://example.com/2','id','h2','hidden');

set local role anon;
do $$
declare q text;
begin
  if (select count(*) from public.articles where url like 'https://example.com/%') <> 1 then
    raise exception 'GAGAL: anon harus melihat tepat 1 artikel terbit'; end if;
  if not exists (select 1 from public.articles where search_vector @@ websearch_to_tsquery('indonesian','anggaran')) then
    raise exception 'GAGAL: full text search'; end if;
  foreach q in array array[
    'insert into public.categories (name, slug) values (''x'',''x-uji'')',
    'update public.articles set title = ''x''',
    'delete from public.articles',
    'select * from public.sync_logs',
    'select * from public.profiles',
    'select terms_note from public.sources'
  ] loop
    begin
      execute q;
      raise exception 'GAGAL: anon bisa menjalankan: %', q;
    exception when insufficient_privilege then null;
    end;
  end loop;
end $$;

reset role;
set local role authenticated;  -- login tanpa profil admin
do $$
begin
  begin
    insert into public.categories (name, slug) values ('x','x-uji');
    raise exception 'GAGAL: non-admin bisa menambah kategori';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.profiles set role = 'admin';
    raise exception 'GAGAL: pengguna bisa mengubah peran';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
select 'LULUS: semua cek keamanan' as hasil;
