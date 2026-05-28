-- نفّذ في Supabase: SQL Editor -> New query -> Run

create table if not exists branch_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table branch_state enable row level security;

create policy "allow all for branch app"
  on branch_state for all
  using (true)
  with check (true);

-- تفعيل التحديث الفوري بين الموظفين
alter publication supabase_realtime add table branch_state;

insert into branch_state (id, data)
values ('fayoum-hdb', '{}'::jsonb)
on conflict (id) do nothing;
