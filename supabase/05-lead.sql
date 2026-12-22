-- Lead commerciali: imprese da contattare, da gare, contributi e autotrasporto. Da eseguire dopo 04-allegati.sql.
create table public.lead (
  id uuid primary key default gen_random_uuid(),
  azienda text not null, citta text, provincia text,
  segmento text not null, priorita text check (priorita in ('A','B','C')), giro text,
  oggetto text, ente text, data_evento date, garanzia numeric(14,2), regime text, cig text, gancio text,
  email text, telefono text, pec text, sito text, piva text, fonte_link text,
  stato text not null default 'Da contattare' check (stato in ('Da contattare','Contattato','Interessato','Non interessato')),
  note text, altro jsonb,
  origine_id text unique,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid, versione int not null default 1
);
create trigger b_firma before insert or update on public.lead for each row execute function private.firma();
alter table public.lead enable row level security;
revoke all on public.lead from anon, authenticated;
grant select, insert, update, delete on public.lead to authenticated;
create policy accesso on public.lead for all to authenticated using ((select private.e_membro())) with check ((select private.e_membro()));
alter publication supabase_realtime add table public.lead;

create or replace function public.importa(p jsonb) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare c int; r int; q int; i int; m int; l int;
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
  insert into public.lead select * from jsonb_populate_recordset(null::public.lead, coalesce(p->'lead', '[]'));
  get diagnostics l = row_count;
  perform set_config('anfid.importa', '', true);
  return jsonb_build_object('contatti', c, 'pratiche', r, 'quote', q, 'incassi', i, 'movimenti', m, 'lead', l);
end $$;
