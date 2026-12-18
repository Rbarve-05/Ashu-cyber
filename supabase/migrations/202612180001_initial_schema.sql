-- Ashu Cyber initial database schema
-- Run once in Supabase SQL Editor for the Mumbai project.

create extension if not exists pgcrypto;

create sequence if not exists public.request_number_seq;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and not public.is_admin() then
    raise exception 'Only an administrator can change profile roles';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

create trigger protect_profile_role_before_update
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories(id) on delete set null,
  slug text not null unique,
  name jsonb not null default '{}'::jsonb,
  short_description jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  requirements jsonb not null default '{}'::jsonb,
  form_schema jsonb not null default '[]'::jsonb,
  service_fee_paise integer check (service_fee_paise is null or service_fee_paise >= 0),
  official_fee_note jsonb not null default '{}'::jsonb,
  estimated_turnaround text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  preferred_contact text not null default 'whatsapp'
    check (preferred_contact in ('phone', 'whatsapp', 'email')),
  form_data jsonb not null default '{}'::jsonb,
  customer_message text,
  status text not null default 'submitted' check (
    status in (
      'submitted', 'under_review', 'documents_required', 'accepted',
      'processing', 'payment_pending', 'ready', 'completed',
      'rejected', 'cancelled'
    )
  ),
  payment_preference text not null default 'pay_at_shop'
    check (payment_preference in ('online', 'pay_at_shop', 'upi_at_shop')),
  quoted_service_fee_paise integer check (
    quoted_service_fee_paise is null or quoted_service_fee_paise >= 0
  ),
  admin_message text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.assign_request_reference()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.reference_id is null or new.reference_id = '' then
    new.reference_id := 'AC-' ||
      to_char(current_timestamp, 'YYYY') || '-' ||
      lpad(nextval('public.request_number_seq')::text, 6, '0');
  end if;
  new.updated_at := now();
  return new;
end;
$$;

alter table public.service_requests
  alter column reference_id set default '';

create trigger assign_service_request_reference
  before insert on public.service_requests
  for each row execute procedure public.assign_request_reference();

create table public.request_documents (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  uploaded_by uuid references auth.users(id) on delete set null,
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  document_label text,
  created_at timestamptz not null default now()
);

create table public.request_status_history (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  old_status text,
  new_status text not null,
  message text,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  amount_paise integer not null check (amount_paise >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  payment_method text check (payment_method in ('razorpay', 'cash', 'upi', 'other')),
  status text not null default 'pending'
    check (status in ('pending', 'successful', 'failed', 'refunded')),
  provider_order_id text unique,
  provider_payment_id text unique,
  provider_signature_verified boolean not null default false,
  paid_at timestamptz,
  recorded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid references public.service_requests(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create index service_categories_active_sort_idx
  on public.service_categories (is_active, sort_order);
create index services_category_active_sort_idx
  on public.services (category_id, is_active, sort_order);
create index service_requests_user_created_idx
  on public.service_requests (user_id, submitted_at desc);
create index service_requests_status_created_idx
  on public.service_requests (status, submitted_at desc);
create index request_documents_request_idx
  on public.request_documents (request_id);
create index request_status_history_request_idx
  on public.request_status_history (request_id, created_at desc);
create index payments_request_idx on public.payments (request_id);
create index notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.service_requests enable row level security;
alter table public.request_documents enable row level security;
alter table public.request_status_history enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.site_settings enable row level security;

create policy "Profiles are visible to their owner and admins"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

create policy "Active categories are public"
  on public.service_categories for select to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "Admins manage categories"
  on public.service_categories for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Active services are public"
  on public.services for select to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "Admins manage services"
  on public.services for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Customers can create requests for themselves"
  on public.service_requests for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Customers can view their own requests and admins can view all"
  on public.service_requests for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Admins manage requests"
  on public.service_requests for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Customers and admins can view request document metadata"
  on public.request_documents for select to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.service_requests r
      where r.id = request_id and r.user_id = (select auth.uid())
    )
  );

create policy "Customers can add document metadata to their own requests"
  on public.request_documents for insert to authenticated
  with check (
    uploaded_by = (select auth.uid())
    and exists (
      select 1 from public.service_requests r
      where r.id = request_id and r.user_id = (select auth.uid())
    )
  );

create policy "Admins manage request documents"
  on public.request_documents for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Customers and admins can view status history"
  on public.request_status_history for select to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.service_requests r
      where r.id = request_id and r.user_id = (select auth.uid())
    )
  );

create policy "Admins add status history"
  on public.request_status_history for insert to authenticated
  with check ((select public.is_admin()));

create policy "Customers and admins can view their payments"
  on public.payments for select to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.service_requests r
      where r.id = request_id and r.user_id = (select auth.uid())
    )
  );

create policy "Admins manage payments"
  on public.payments for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Users view their own notifications"
  on public.notifications for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Users mark their own notifications read"
  on public.notifications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Admins create notifications"
  on public.notifications for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins manage site settings"
  on public.site_settings for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Private document bucket. Files are stored under:
-- <auth-user-id>/<request-id>/<generated-file-name>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'request-documents',
  'request-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png'];

create policy "Customers upload into their own private folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'request-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Customers and admins read authorized private documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'request-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.is_admin())
    )
  );

create policy "Admins delete private documents"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'request-documents'
    and (select public.is_admin())
  );

-- Note: guest submissions, OTP tracking, Razorpay verification and admin
-- provisioning will be implemented through trusted server-side routes.
