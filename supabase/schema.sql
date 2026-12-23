-- Execute este arquivo no SQL Editor do Supabase.
create table if not exists public.daily_entries (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  gross_revenue numeric(12, 2) not null check (gross_revenue >= 0),
  kilometers numeric(10, 2) not null check (kilometers > 0),
  fuel_efficiency numeric(8, 2) not null check (fuel_efficiency > 0),
  fuel_price numeric(8, 3) not null check (fuel_price > 0),
  fuel_cost numeric(12, 2) not null check (fuel_cost >= 0),
  net_profit numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

-- Colunas adicionadas depois da primeira versão. Ficam vazias nos lançamentos antigos.
alter table public.daily_entries
  add column if not exists platform text check (platform in ('uber', '99')),
  add column if not exists worked_minutes integer check (worked_minutes between 1 and 1440),
  -- Parte da Uber nos dias com os dois apps; o restante de gross_revenue é da 99.
  add column if not exists uber_revenue numeric(12, 2) check (uber_revenue >= 0 and uber_revenue <= gross_revenue);

create index if not exists daily_entries_user_date_idx
  on public.daily_entries (user_id, entry_date desc);

alter table public.daily_entries enable row level security;

-- Só quem está logado acessa a tabela; as políticas abaixo limitam cada pessoa aos próprios registros.
revoke all on public.daily_entries from anon, authenticated;
grant select, insert, update, delete on public.daily_entries to authenticated;

drop policy if exists "Users can read their own entries" on public.daily_entries;
create policy "Users can read their own entries"
  on public.daily_entries for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own entries" on public.daily_entries;
create policy "Users can create their own entries"
  on public.daily_entries for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own entries" on public.daily_entries;
create policy "Users can update their own entries"
  on public.daily_entries for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own entries" on public.daily_entries;
create policy "Users can delete their own entries"
  on public.daily_entries for delete to authenticated
  using ((select auth.uid()) = user_id);
