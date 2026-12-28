create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  service_id text not null check (char_length(trim(service_id)) between 1 and 80),
  service_title text not null check (char_length(trim(service_title)) between 1 and 160),
  property_id text not null check (char_length(trim(property_id)) between 1 and 80),
  preferred_date date not null,
  brief text not null check (char_length(trim(brief)) between 10 and 5000),
  requester_name text not null check (char_length(trim(requester_name)) between 2 and 120),
  requester_email text not null check (
    char_length(requester_email) between 3 and 254
    and requester_email ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  ),
  requester_id uuid references auth.users(id) on delete set null,
  status text not null default 'requested'
    check (status in ('requested', 'accepted', 'declined', 'cancelled', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookings_created_at_idx on public.bookings (created_at desc);
create index if not exists bookings_preferred_date_idx on public.bookings (preferred_date);
create index if not exists bookings_requester_id_idx on public.bookings (requester_id);

alter table public.bookings enable row level security;

drop policy if exists "Public can submit booking requests" on public.bookings;
create policy "Public can submit booking requests"
  on public.bookings for insert to anon, authenticated
  with check (
    status = 'requested'
    and (
      (auth.uid() is null and requester_id is null)
      or requester_id = auth.uid()
    )
  );

drop policy if exists "Users can read their own bookings" on public.bookings;
create policy "Users can read their own bookings"
  on public.bookings for select to authenticated
  using (requester_id = auth.uid());

grant insert on public.bookings to anon, authenticated;
grant select on public.bookings to authenticated;
