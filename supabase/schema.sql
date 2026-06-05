create extension if not exists "pgcrypto";

create table if not exists public.diagnostic_cases (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  technician_name text,
  provider text not null,
  vehicle_make text,
  vehicle_model text,
  vehicle_year text,
  vehicle_engine text,
  vin text,
  system text,
  dtc_codes text[] not null default '{}',
  symptoms text,
  live_data jsonb not null default '{}'::jsonb,
  technician_notes text,
  ai_result jsonb not null,
  customer_summary text,
  status text not null default 'new',
  source_type text not null,
  file_url text
);

create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.diagnostic_cases(id) on delete cascade,
  file_name text not null,
  file_type text not null,
  file_size bigint not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create index if not exists diagnostic_cases_created_at_idx on public.diagnostic_cases(created_at desc);
create index if not exists diagnostic_cases_dtc_codes_idx on public.diagnostic_cases using gin(dtc_codes);
create index if not exists attachments_case_id_idx on public.attachments(case_id);

alter table public.diagnostic_cases enable row level security;
alter table public.attachments enable row level security;

insert into storage.buckets (id, name, public)
values ('diagnostic-attachments', 'diagnostic-attachments', false)
on conflict (id) do nothing;

-- لا توجد سياسات anon في Phase 2. الوصول الحالي يتم عبر Backend باستخدام service role.
-- عند إضافة Auth لاحقًا، أنشئ سياسات مقيدة بالمستخدم/المركز قبل السماح للواجهة بالوصول المباشر.
