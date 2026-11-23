-- =============================================================================
-- Mixium Platform — migração 0001 (base da plataforma)
-- =============================================================================
-- Segurança para o banco compartilhado (onde já vive o banco do Enrico):
--   * TODO objeto criado aqui usa o prefixo `mixium_` (tabelas, tipos,
--     funções, gatilhos, índices e políticas). Nada genérico.
--   * É ADITIVA: não altera, não lê e não apaga nenhuma tabela existente.
--   * Não cria gatilhos em auth.users (não interfere no cadastro de ninguém).
--   * Só referencia auth.users por chave estrangeira.
--   * Pode ser executada mais de uma vez (idempotente).
--
-- Revise antes de rodar no SQL Editor do Supabase.
-- =============================================================================

begin;

-- ---------- tipos ------------------------------------------------------------
do $$ begin
  create type public.mixium_user_role as enum ('student', 'teacher', 'professional', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.mixium_tool_status as enum ('draft', 'pending', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.mixium_tool_embed_mode as enum ('embed', 'external');
exception when duplicate_object then null; end $$;

-- ---------- tabelas ----------------------------------------------------------
create table if not exists public.mixium_profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '',
  role          public.mixium_user_role not null default 'student',
  institution   text,
  bio           text,
  linkedin_url  text,
  lattes_url    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.mixium_tools (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique
               check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name         text not null,
  summary      text not null default '',
  description  text,
  category     text,
  embed_url    text,
  embed_mode   public.mixium_tool_embed_mode not null default 'embed',
  status       public.mixium_tool_status not null default 'draft',
  is_featured  boolean not null default false,
  owner_id     uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists mixium_tools_status_idx on public.mixium_tools (status);
create index if not exists mixium_tools_owner_idx  on public.mixium_tools (owner_id);

-- ---------- funções e gatilhos -----------------------------------------------
create or replace function public.mixium_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists mixium_profiles_set_updated_at on public.mixium_profiles;
create trigger mixium_profiles_set_updated_at
  before update on public.mixium_profiles
  for each row execute function public.mixium_set_updated_at();

drop trigger if exists mixium_tools_set_updated_at on public.mixium_tools;
create trigger mixium_tools_set_updated_at
  before update on public.mixium_tools
  for each row execute function public.mixium_set_updated_at();

-- Funções auxiliares das políticas (security definer evita recursão de RLS).
create or replace function public.mixium_current_role()
returns public.mixium_user_role
language sql
stable
security definer
set search_path = public
as $$
  select p.role from public.mixium_profiles p where p.id = auth.uid()
$$;

create or replace function public.mixium_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.mixium_current_role() = 'admin', false)
$$;

-- ---------- RLS: mixium_profiles ---------------------------------------------
alter table public.mixium_profiles enable row level security;

drop policy if exists mixium_profiles_select_own_or_admin on public.mixium_profiles;
create policy mixium_profiles_select_own_or_admin on public.mixium_profiles
  for select to authenticated
  using (id = auth.uid() or public.mixium_is_admin());

-- O usuário cria apenas o próprio perfil e nunca como admin.
drop policy if exists mixium_profiles_insert_own on public.mixium_profiles;
create policy mixium_profiles_insert_own on public.mixium_profiles
  for insert to authenticated
  with check (id = auth.uid() and role <> 'admin');

-- Atualiza o próprio perfil; só quem já é admin pode ter/manter o papel admin.
drop policy if exists mixium_profiles_update_own on public.mixium_profiles;
create policy mixium_profiles_update_own on public.mixium_profiles
  for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and (role <> 'admin' or public.mixium_current_role() = 'admin')
  );

drop policy if exists mixium_profiles_admin_all on public.mixium_profiles;
create policy mixium_profiles_admin_all on public.mixium_profiles
  for all to authenticated
  using (public.mixium_is_admin())
  with check (public.mixium_is_admin());

-- ---------- RLS: mixium_tools ------------------------------------------------
alter table public.mixium_tools enable row level security;

-- Qualquer visitante vê o catálogo publicado.
drop policy if exists mixium_tools_select_published on public.mixium_tools;
create policy mixium_tools_select_published on public.mixium_tools
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists mixium_tools_select_own on public.mixium_tools;
create policy mixium_tools_select_own on public.mixium_tools
  for select to authenticated
  using (owner_id = auth.uid());

-- Dono cria e edita, mas nunca publica nem destaca: isso é da administração.
drop policy if exists mixium_tools_insert_own on public.mixium_tools;
create policy mixium_tools_insert_own on public.mixium_tools
  for insert to authenticated
  with check (
    owner_id = auth.uid()
    and status in ('draft', 'pending')
    and is_featured = false
  );

drop policy if exists mixium_tools_update_own on public.mixium_tools;
create policy mixium_tools_update_own on public.mixium_tools
  for update to authenticated
  using (owner_id = auth.uid())
  with check (
    owner_id = auth.uid()
    and status in ('draft', 'pending', 'archived')
    and is_featured = false
  );

drop policy if exists mixium_tools_delete_own_draft on public.mixium_tools;
create policy mixium_tools_delete_own_draft on public.mixium_tools
  for delete to authenticated
  using (owner_id = auth.uid() and status = 'draft');

drop policy if exists mixium_tools_admin_all on public.mixium_tools;
create policy mixium_tools_admin_all on public.mixium_tools
  for all to authenticated
  using (public.mixium_is_admin())
  with check (public.mixium_is_admin());

-- ---------- privilégios ------------------------------------------------------
grant select on public.mixium_tools to anon;
grant select, insert, update, delete on public.mixium_tools    to authenticated;
grant select, insert, update         on public.mixium_profiles to authenticated;

commit;

-- =============================================================================
-- Depois de rodar: para registrar a ferramenta do Enrico no catálogo, insira uma
-- linha em mixium_tools (não altera nada do banco dele), por exemplo:
--
--   insert into public.mixium_tools (slug, name, summary, category, embed_url, embed_mode, status)
--   values ('slug-da-ferramenta', 'Nome', 'Resumo curto', 'Categoria',
--           'https://URL-DA-FERRAMENTA', 'embed', 'published');
--
-- Para promover o primeiro administrador (troque o e-mail):
--
--   update public.mixium_profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'admin@exemplo.com');
-- =============================================================================
