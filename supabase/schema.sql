-- Execute este script no SQL Editor do seu projeto Supabase
-- para habilitar a sincronização e a exclusão de conta (exigida pela Play Store).

create table if not exists public.estado_usuario (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{"metas":[],"registros":[],"revisoes":[]}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.estado_usuario enable row level security;

grant select, insert, update, delete on public.estado_usuario to authenticated;

drop policy if exists "Usuario le o proprio estado" on public.estado_usuario;
create policy "Usuario le o proprio estado"
  on public.estado_usuario
  for select
  using (auth.uid() = user_id);

drop policy if exists "Usuario cria o proprio estado" on public.estado_usuario;
create policy "Usuario cria o proprio estado"
  on public.estado_usuario
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Usuario atualiza o proprio estado" on public.estado_usuario;
create policy "Usuario atualiza o proprio estado"
  on public.estado_usuario
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Usuario remove o proprio estado" on public.estado_usuario;
create policy "Usuario remove o proprio estado"
  on public.estado_usuario
  for delete
  using (auth.uid() = user_id);

create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Não autenticado';
  end if;
  delete from public.estado_usuario where user_id = v_uid;
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.excluir_minha_conta() from public;
grant execute on function public.excluir_minha_conta() to authenticated;
