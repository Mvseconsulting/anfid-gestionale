-- Dati della scheda pratica come nel vecchio Registro. Da eseguire dopo 02-importa.sql.
alter table public.pratiche
  add diritti numeric(14,2), add accessori numeric(14,2), add imposte numeric(14,2), add spese numeric(14,2),
  add incasso text check (incasso in ('MVSE','INTERMEDIARIO','SEGNALATORE')),
  add appalto jsonb,                  -- scheda appalto: importo base, percentuali, CIG, CUP...
  add documenti text[],               -- documenti ricevuti, dalla lista di controllo
  add collegamenti text,              -- indirizzi https, uno per riga
  add allegati jsonb;                 -- elenco dei file nel contenitore "allegati"
alter table public.codici add gruppo text check (gruppo in ('loc','app','edi','con','amb','gar'));  -- settore del tipo di garanzia
alter table public.quote add consul_a text check (consul_a in ('Intermediario','Mvse'));  -- consulenza incassata da
