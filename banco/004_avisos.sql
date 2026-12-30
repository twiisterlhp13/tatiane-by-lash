-- Notificação no celular da Tati a cada pedido feito no site.
-- Caminho: pedido gravado -> gatilho -> função "avisar" -> Google/Apple -> celular.
begin;
create extension if not exists pg_net;

-- Chaves de envio: só o banco e a função "avisar" leem. A função cria as chaves na primeira chamada.
create table private.avisos (
  id boolean primary key default true check (id), endereco text,
  senha text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  chave_publica text, chave_privada text
);
alter table private.avisos enable row level security;
insert into private.avisos default values;

-- Celulares que aceitaram receber avisos.
create table public.aparelhos (
  endereco text primary key check (endereco ~ '^https://' and length(endereco) <= 1000),
  p256dh text not null check (length(p256dh) between 20 and 200), auth text not null check (length(auth) between 10 and 100),
  criado timestamptz not null default now()
);
alter table public.aparelhos enable row level security;
revoke all on public.aparelhos from public, anon, authenticated;

-- Falha no aviso NUNCA impede o pedido.
create function private.avisar(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare c private.avisos;
begin
  select * into c from private.avisos;
  if c.endereco is null then return; end if;
  perform net.http_post(url := c.endereco, body := p, headers := jsonb_build_object('Content-Type', 'application/json', 'x-senha', c.senha), timeout_milliseconds := 15000);
exception when others then raise warning 'aviso não enviado: %', sqlerrm;
end $$;
create function private.avisar_pedido() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.aparelhos) then perform private.avisar(jsonb_build_object('pedido', new.num)); end if;
  return null;
end $$;
-- O envio só sai depois que o pedido inteiro foi gravado, já com o total certo.
create trigger pedido_novo after insert on public.pedidos for each row when (new.canal = 'site' and new.status = 'novo' and new.chave not like 'copia-%') execute function private.avisar_pedido();

create function public.chave_avisos() returns text language plpgsql stable security definer set search_path = '' as $$
begin perform private.so_dona(); return (select chave_publica from private.avisos); end $$;
create function public.salvar_aparelho(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.so_dona();
  insert into public.aparelhos values (p->>'endpoint', p->'keys'->>'p256dh', p->'keys'->>'auth') on conflict (endereco) do update set p256dh = excluded.p256dh, auth = excluded.auth;
end $$;
create function public.apagar_aparelho(p_endereco text) returns void language plpgsql security definer set search_path = '' as $$
begin perform private.so_dona(); delete from public.aparelhos where endereco = p_endereco; end $$;
create function public.testar_aviso() returns void language plpgsql security definer set search_path = '' as $$
begin perform private.so_dona(); perform private.avisar('{"teste": true}'); end $$;

revoke all on function private.avisar(jsonb), private.avisar_pedido(), public.chave_avisos(), public.salvar_aparelho(jsonb), public.apagar_aparelho(text), public.testar_aviso() from public, anon, authenticated;
grant execute on function public.chave_avisos(), public.salvar_aparelho(jsonb), public.apagar_aparelho(text), public.testar_aviso() to authenticated;
commit;
