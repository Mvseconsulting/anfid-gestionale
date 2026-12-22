-- Contenitore privato per proposte e polizze: lo leggono solo le persone in "membri".
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('allegati', 'allegati', false, 20971520, array['application/pdf','image/png','image/jpeg','image/webp','application/pkcs7-mime']);
create policy allegati_lettura on storage.objects for select to authenticated using (bucket_id = 'allegati' and (select private.e_membro()));
create policy allegati_carico on storage.objects for insert to authenticated with check (bucket_id = 'allegati' and (select private.e_membro()));
create policy allegati_elimina on storage.objects for delete to authenticated using (bucket_id = 'allegati' and (select private.e_membro()));
