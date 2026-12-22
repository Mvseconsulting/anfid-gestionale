-- ANFID gestionale: archivio Supabase. Da eseguire una volta su un progetto nuovo.
-- Regole: entra solo chi è in "membri"; quote, incassi e movimenti li vede solo il proprietario.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.membri (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  proprietario boolean not null default false
);

create function private.e_membro() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.membri where user_id = (select auth.uid())) $$;
create function private.e_proprietario() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.membri where user_id = (select auth.uid()) and proprietario) $$;
revoke all on function private.e_membro(), private.e_proprietario() from public;
grant execute on function private.e_membro(), private.e_proprietario() to authenticated;

create table public.contatti (
  id uuid primary key default gen_random_uuid(),
  azienda text, nome text, cognome text, ruolo text, categoria text not null,
  email text, email2 text, email3 text, pec text, telefono text, cellulare text, piva text,
  indirizzo text, cap text, citta text, provincia text, sito text, tag text,
  cliente boolean, partner boolean, consenso boolean, estero boolean, appalti boolean,
  arrivo date, richiesta text, note text,
  altro jsonb,                        -- campi delle vecchie app senza una colonna propria
  origine_id text unique              -- codice della scheda nella vecchia Rubrica
);

create table public.pratiche (
  id uuid primary key default gen_random_uuid(),
  anno int not null,
  n int not null,
  data date not null,
  contraente text not null,
  contatto_id uuid references public.contatti(id) on delete set null,
  beneficiario text, segnalatore text, tipo text, esito text,
  capitale numeric(14,2), premio numeric(14,2), premio_netto numeric(14,2),
  intermediari text[], compagnia text, intermediario_def text, compagnia_emittente text,
  num_polizza text, scadenza date, cartella text check (cartella ~* '^https://'), note text,
  altro jsonb,
  origine_id text unique,             -- codice della pratica nel vecchio Registro
  unique (anno, n)
);
create index on public.pratiche (contatto_id);

create table public.quote (
  id uuid primary key references public.pratiche(id) on delete restrict,
  provv numeric(14,2), consul numeric(14,2), agente numeric(14,2),
  altro jsonb
);

create table public.incassi (
  id uuid primary key default gen_random_uuid(),
  data date not null, soc text, atto text, cliente text not null, segnalatore text,
  premio_netto numeric(14,2), diritti numeric(14,2), perc numeric(7,2),
  data_incasso date, fatt text, note text,
  altro jsonb, origine_id text unique
);

create table public.movimenti (
  id uuid primary key default gen_random_uuid(),
  data date not null, valuta date, conto text, causale text, descrizione text,
  entrate numeric(14,2), uscite numeric(14,2), collegato text, note text,
  altro jsonb, origine_id text unique
);

create table public.codici (
  id uuid primary key default gen_random_uuid(),
  cat text not null check (cat in ('tipo','segnalatore','intermediario','compagnia','categoria')),
  sigla text not null, descr text,
  unique (cat, sigla)
);

-- Firma, versione e numero di pratica li decide l'archivio, non il PC.
create function private.firma() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id; new.created_at := old.created_at; new.versione := old.versione + 1;
  else
    new.created_at := now(); new.versione := 1;
  end if;
  new.updated_at := now(); new.updated_by := (select auth.uid());
  return new;
end $$;

-- Un numero alla volta per anno: due PC che salvano insieme ricevono numeri diversi.
create function private.numera() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.anno := old.anno; new.n := old.n; return new;
  end if;
  new.anno := extract(year from new.data)::int;
  if new.n is null or (select auth.uid()) is not null then
    perform pg_advisory_xact_lock(7302026, new.anno);
    select coalesce(max(p.n), 0) + 1 into new.n from public.pratiche p where p.anno = new.anno;
  end if;
  return new;
end $$;
create trigger a_numera before insert or update on public.pratiche for each row execute function private.numera();

do $$
declare t text; livello text;
begin
  foreach t in array array['contatti','pratiche','codici','quote','incassi','movimenti'] loop
    livello := case when t in ('quote','incassi','movimenti') then 'private.e_proprietario()' else 'private.e_membro()' end;
    execute format('alter table public.%I add created_at timestamptz not null default now(), add updated_at timestamptz not null default now(), add updated_by uuid, add versione int not null default 1', t);
    execute format('create trigger b_firma before insert or update on public.%I for each row execute function private.firma()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy accesso on public.%I for all to authenticated using ((select %s)) with check ((select %s))', t, livello, livello);
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
end $$;

alter table public.membri enable row level security;
revoke all on public.membri from anon, authenticated;
grant select on public.membri to authenticated;
create policy lettura on public.membri for select to authenticated using ((select private.e_membro()));
