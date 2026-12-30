-- Partes que só existem no Supabase: fotos, aviso na hora e vencimento automático.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('produtos', 'produtos', true, 1048576, array['image/jpeg','image/webp','image/png']);
create policy fotos_incluir on storage.objects for insert to authenticated with check (bucket_id = 'produtos' and (select private.dona()));
create policy fotos_apagar on storage.objects for delete to authenticated using (bucket_id = 'produtos' and (select private.dona()));
create policy fotos_ver on storage.objects for select to authenticated using (bucket_id = 'produtos' and (select private.dona()));
-- pedido novo aparece no painel sem atualizar a página (as regras de acesso valem aqui também)
alter publication supabase_realtime add table public.pedidos;
commit;
create extension if not exists pg_cron;
select cron.schedule('vencer-pedidos', '* * * * *', 'select private.vencer()');
