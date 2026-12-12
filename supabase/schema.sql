-- Execute este script no SQL Editor do seu projeto Supabase
-- para habilitar a sincronização das metas, registros e revisões por conta.

create table if not exists public.estado_usuario (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{"metas":[],"registros":[],"revisoes":[]}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.estado_usuario enable row level security;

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
