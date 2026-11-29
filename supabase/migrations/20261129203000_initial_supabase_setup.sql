create table if not exists public.schools (
  id text primary key default pg_catalog.gen_random_uuid()::text,
  school_name text not null,
  admin_email text not null,
  trial_start_date timestamptz not null default pg_catalog.now(),
  is_subscribed boolean not null default false,
  subscription_end_date timestamptz,
  constraint schools_name_not_empty check (pg_catalog.length(pg_catalog.btrim(school_name)) > 0),
  constraint schools_email_not_empty check (pg_catalog.length(pg_catalog.btrim(admin_email)) > 0)
);

create table if not exists public.students (
  id text primary key default pg_catalog.gen_random_uuid()::text,
  school_id text not null references public.schools(id) on delete cascade,
  name text not null,
  class text not null,
  roll_no integer not null,
  attendance jsonb not null default '{}'::jsonb
);

alter table public.schools enable row level security;
alter table public.students enable row level security;

revoke all on table public.schools from anon, authenticated;
revoke all on table public.students from anon, authenticated;
grant all on table public.schools, public.students to service_role;

create or replace function public.register_school(
  school_name_input text,
  admin_email_input text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  created_school_id text;
begin
  if school_name_input is null or pg_catalog.length(pg_catalog.btrim(school_name_input)) = 0 then
    raise exception 'School name is required.';
  end if;

  if admin_email_input is null or pg_catalog.length(pg_catalog.btrim(admin_email_input)) = 0 then
    raise exception 'Admin email is required.';
  end if;

  insert into public.schools (school_name, admin_email)
  values (pg_catalog.btrim(school_name_input), pg_catalog.btrim(admin_email_input))
  returning id into created_school_id;

  return created_school_id;
end;
$$;

revoke all on function public.register_school(text, text) from public;
grant execute on function public.register_school(text, text) to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('school-branding', 'school-branding', true)
on conflict (id) do update set public = excluded.public;

create policy "Public can list school branding assets"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'school-branding');
