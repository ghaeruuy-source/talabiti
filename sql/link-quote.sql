-- التسعير الفوري من رابط السلة: القطع تنقرا من سيرفر كودا سوفت (shein.koodasoft.store/api/quote)
-- وتنحفظ هنا، والسعر ينحسب بالسيرفر من هالقراءة حتى الزبون ما يگدر يغيّره.
-- نُفّذ على Supabase باسم migration: link_quotes_instant_price
create table if not exists public.link_quotes (
  id uuid primary key default gen_random_uuid(),
  link text not null,
  items jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.link_quotes enable row level security;
revoke all on public.link_quotes from anon, authenticated;
alter table public.price_requests add column if not exists auto boolean not null default false;

-- إشعار الواتساب لحامد بس للطلبات اللي تحتاج تسعير يدوي
create or replace function public.trg_wa_price_request() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.status <> 'pending' then return new; end if;
  perform public.wa_send('🔔 طلب تسعير جديد #'||new.id||E'\n'||new.link||case when new.phone<>'' then E'\nرقم الزبون: '||new.phone else '' end||E'\nسعّره من اللوحة.');
  return new;
end $$;
