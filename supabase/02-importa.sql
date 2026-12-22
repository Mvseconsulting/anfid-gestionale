-- Importazione dalle vecchie app: solo il proprietario, tutto o niente, con i numeri di pratica originali.
-- Da eseguire dopo schema.sql.

create or replace function private.firma() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id; new.created_at := old.created_at; new.versione := old.versione + 1;
  else
    new.created_at := now(); new.versione := 1;
  end if;
  new.updated_at := now();
  -- senza firma le schede importate non compaiono come "Modificata" all'altra persona
  new.updated_by := case when current_setting('anfid.importa', true) = '1' then null else (select auth.uid()) end;
  return new;
end $$;

create or replace function private.numera() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.anno := old.anno; new.n := old.n; return new;
  end if;
  new.anno := extract(year from new.data)::int;
  perform pg_advisory_xact_lock(7302026, new.anno);
  if new.n is null or ((select auth.uid()) is not null and current_setting('anfid.importa', true) is distinct from '1') then
    select coalesce(max(p.n), 0) + 1 into new.n from public.pratiche p where p.anno = new.anno;
  end if;
  return new;
end $$;

create function public.importa(p jsonb) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare c int; r int; q int; i int; m int;
begin
  if not private.e_proprietario() then
    raise exception 'solo il proprietario può importare' using errcode = '42501';
  end if;
  perform set_config('anfid.importa', '1', true);
  insert into public.contatti select * from jsonb_populate_recordset(null::public.contatti, coalesce(p->'contatti', '[]'));
  get diagnostics c = row_count;
  insert into public.pratiche select * from jsonb_populate_recordset(null::public.pratiche, coalesce(p->'pratiche', '[]'));
  get diagnostics r = row_count;
  insert into public.quote select * from jsonb_populate_recordset(null::public.quote, coalesce(p->'quote', '[]'));
  get diagnostics q = row_count;
  insert into public.incassi select * from jsonb_populate_recordset(null::public.incassi, coalesce(p->'incassi', '[]'));
  get diagnostics i = row_count;
  insert into public.movimenti select * from jsonb_populate_recordset(null::public.movimenti, coalesce(p->'movimenti', '[]'));
  get diagnostics m = row_count;
  perform set_config('anfid.importa', '', true);
  return jsonb_build_object('contatti', c, 'pratiche', r, 'quote', q, 'incassi', i, 'movimenti', m);
end $$;
revoke all on function public.importa(jsonb) from public, anon;
grant execute on function public.importa(jsonb) to authenticated;
