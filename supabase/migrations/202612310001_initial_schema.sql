create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '',
  category text not null check (category in ('identity', 'business')),
  design jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  template_id uuid references public.templates (id) on delete set null,
  name text not null default 'My custom card',
  design jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  design_id uuid not null references public.designs (id) on delete restrict,
  material text not null check (material in ('classic', 'matte-black', 'white-gold')),
  quantity integer not null check (quantity between 1 and 5000),
  notes text check (notes is null or char_length(notes) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'in_review', 'approved', 'printing', 'shipped', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  phone text check (phone is null or char_length(phone) <= 40),
  subject text not null check (char_length(subject) between 1 and 120),
  message text not null check (char_length(message) between 10 and 3000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

create table public.site_content (
  key text primary key check (char_length(key) between 1 and 80),
  value text not null check (char_length(value) between 1 and 2000),
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create index designs_user_created_idx on public.designs (user_id, created_at desc);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index inquiries_status_created_idx on public.inquiries (status, created_at desc);
create index templates_active_created_idx on public.templates (active, created_at desc);

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.sync_user_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = coalesce(new.email, '') where id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.sync_user_email();

create function public.admin_set_customer_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_count integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if new_role not in ('customer', 'admin') then
    raise exception 'Invalid role';
  end if;

  lock table public.profiles in share row exclusive mode;
  if new_role <> 'admin' then
    select count(*) into admin_count
    from public.profiles
    where role = 'admin';
    if admin_count <= 1 and exists (
      select 1 from public.profiles where id = target_user_id and role = 'admin'
    ) then
      raise exception 'The last administrator account cannot be removed';
    end if;
  end if;

  update public.profiles set role = new_role where id = target_user_id;
  if not found then
    raise exception 'Customer account not found';
  end if;
end;
$$;

revoke all on function public.admin_set_customer_role(uuid, text) from public;
grant execute on function public.admin_set_customer_role(uuid, text) to authenticated;

alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.designs enable row level security;
alter table public.orders enable row level security;
alter table public.inquiries enable row level security;
alter table public.site_content enable row level security;

grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
create policy "Read own profile or all as admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "Update own display name"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select on public.templates to anon, authenticated;
grant insert, update, delete on public.templates to authenticated;
create policy "Read published templates"
  on public.templates for select to anon, authenticated
  using (active or (select public.is_admin()));
create policy "Admins manage templates"
  on public.templates for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select, insert, update, delete on public.designs to authenticated;
create policy "Customers read their designs"
  on public.designs for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Customers create their designs"
  on public.designs for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Customers update their designs"
  on public.designs for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Customers delete their designs"
  on public.designs for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

grant select, insert, update on public.orders to authenticated;
create policy "Customers read their orders"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Customers submit their orders"
  on public.orders for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.designs
      where id = design_id and user_id = (select auth.uid())
    )
  );
create policy "Admins update orders"
  on public.orders for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant insert on public.inquiries to anon, authenticated;
grant select, update on public.inquiries to authenticated;
create policy "Anyone can submit a new inquiry"
  on public.inquiries for insert to anon, authenticated
  with check (status = 'new');
create policy "Admins read inquiries"
  on public.inquiries for select to authenticated
  using ((select public.is_admin()));
create policy "Admins update inquiries"
  on public.inquiries for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
create policy "Read published website content"
  on public.site_content for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy "Admins manage website content"
  on public.site_content for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

insert into public.templates (name, description, category, design)
values
  ('The Essential', 'A clean, timeless identity.', 'identity', '{"style":"classic","accent":"#b38b50"}'),
  ('The Atelier', 'A little more room for your story.', 'business', '{"style":"editorial","accent":"#b38b50"}'),
  ('The Signature', 'Quiet confidence, beautifully finished.', 'business', '{"style":"minimal","accent":"#b38b50"}');

insert into public.site_content (key, value, published)
values
  ('hero_title', 'Make every introduction', true),
  ('hero_emphasis', 'count.', true),
  ('hero_subtitle', 'Your card says a lot before you do. Create an identity people remember — crafted with care, made to feel like you.', true);
