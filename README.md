# ANFID gestionale

Rubrica, pratiche e contabilità in una sola app per 2 PC. Pagina su GitHub Pages, dati su Supabase.

**In questo repository pubblico non vanno mai messi dati reali, file Excel o la chiave segreta di Supabase.**

## Attivazione
1. In un progetto Supabase nuovo, eseguire in SQL Editor `supabase/schema.sql` e poi, in ordine, i file `02`, `03`, `04` e `05`.
2. In Authentication, disattivare la registrazione libera e creare i 2 utenti con email e password.
3. In SQL Editor, abilitare i 2 utenti (`true` solo per chi può vedere quote, incassi e movimenti):
   `insert into membri select id, 'Nome', true from auth.users where email = '...';`
4. In `config.js`, scrivere l'indirizzo del progetto e la chiave pubblica `sb_publishable_...`.
5. In Settings > Pages, pubblicare il ramo `main`.
6. Su ogni PC, aprire la pagina con Edge o Chrome e scegliere Installa app.

## Da sapere
- Importa da Excel (solo proprietario) legge i file scaricati dalle vecchie app nel browser. Una seconda importazione aggiunge solo ciò che manca e non aggiorna le schede già presenti.
- Senza internet l'app mostra l'ultima copia salvata sul PC e non permette modifiche. La copia si apre senza password: proteggere l'accesso a Windows. Il pulsante Esci la cancella.
- Dopo una modifica ai file, cambiare il numero in `NOME` dentro `sw.js`.
- Il piano gratuito non fa copie di sicurezza: scaricare la copia Excel ogni settimana.
