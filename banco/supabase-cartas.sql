-- Orizon Cartas — tabelas do pack (recomendação, atestado, abertura de conta salário)
-- Rode no SQL Editor do Supabase. É seguro rodar de novo (IF NOT EXISTS). Acesso: somente usuários logados.

create table if not exists cab_bancos   (id bigint generated always as identity primary key, nome text not null, codigo text, agencia text, cidade text, contato text, criado_em timestamptz default now());
create table if not exists cab_titulares(id bigint generated always as identity primary key, nome text not null, cpf text, rg text, vinculo text, inicio date, fim date, email text, telefone text, criado_em timestamptz default now());
create table if not exists cab_modelos  (id bigint generated always as identity primary key, nome text not null, tipo text not null, texto text not null, ativo boolean default true, criado_em timestamptz default now());
create table if not exists cab_config   (id bigint generated always as identity primary key, dados jsonb default '{}'::jsonb, criado_em timestamptz default now());
create table if not exists cab_cartas   (
  id bigint generated always as identity primary key,
  numero text not null unique, tipo_doc text not null, titular_nome text, banco_nome text,
  dados jsonb, texto text, codigo text, hash text, lote text, cancelada boolean default false,
  criado_por text default (auth.jwt() ->> 'email'), criado_em timestamptz default now());
create table if not exists cab_log      (id bigint generated always as identity primary key, acao text, detalhe text, user_email text, criado_em timestamptz default now());
create table if not exists cab_contadores(ano int primary key, ultimo int not null default 0);

-- Se já existiam cab_titulares/cab_bancos de versão anterior, acrescenta as colunas novas:
alter table cab_titulares add column if not exists inicio date;
alter table cab_titulares add column if not exists fim date;
alter table cab_cartas add column if not exists titular_nome text;
alter table cab_cartas add column if not exists banco_nome text;
alter table cab_cartas add column if not exists lote text;
alter table cab_cartas add column if not exists cancelada boolean default false;

-- Numeração: CAB-AAAA-0001 (a tela troca CAB por ABC / REC / ATE conforme o tipo)
create or replace function cab_proximo_numero(p_ano int default extract(year from now())::int) returns text
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into cab_contadores(ano, ultimo) values (p_ano, 1)
  on conflict (ano) do update set ultimo = cab_contadores.ultimo + 1 returning ultimo into n;
  return 'CAB-' || p_ano || '-' || lpad(n::text, 4, '0');
end $$;

create or replace function cab_log(p_acao text, p_detalhe text default null) returns void
language sql security definer set search_path = public as $$
  insert into cab_log(acao, detalhe, user_email) values (p_acao, p_detalhe, auth.jwt() ->> 'email');
$$;

-- Segurança: só usuário autenticado lê/escreve; histórico (cab_log) só insere via função e não se apaga.
do $$ declare t text; begin
  foreach t in array array['cab_bancos','cab_titulares','cab_modelos','cab_config','cab_cartas','cab_log','cab_contadores'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "auth_all" on %I', t);
    if t in ('cab_log','cab_contadores') then
      execute format('create policy "auth_all" on %I for select to authenticated using (true)', t);
    else
      execute format('create policy "auth_all" on %I for all to authenticated using (true) with check (true)', t);
    end if;
  end loop;
end $$;
revoke all on function cab_proximo_numero(int), cab_log(text, text) from public;
grant execute on function cab_proximo_numero(int), cab_log(text, text) to authenticated;
