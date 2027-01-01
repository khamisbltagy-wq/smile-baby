-- ============================================================
--  سمايل بيبي — مخطط قاعدة البيانات (Supabase / PostgreSQL)
--  الصق الملف كله في: Supabase -> SQL Editor -> New query -> Run
--  آمن إنك تشغله أكتر من مرة.
-- ============================================================

-- ------------------------------------------------------------
-- 1) المديرون (أنت فقط)
-- ------------------------------------------------------------
create table if not exists public.app_admins (
  uid      uuid primary key references auth.users(id) on delete cascade,
  email    text,
  added_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_admins where uid = auth.uid());
$$;

-- تفعيل مدير بالإيميل. بتشتغل من SQL Editor بس (مش من الموقع).
create or replace function public.grant_admin(p_email text)
returns text
language plpgsql security definer set search_path = public as $$
declare v_uid uuid;
begin
  select id into v_uid from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if v_uid is null then
    return 'مفيش حساب مسجل بالإيميل ده. اعمل حساب من صفحة الدخول في الموقع الأول.';
  end if;
  insert into public.app_admins (uid, email) values (v_uid, lower(trim(p_email)))
  on conflict (uid) do update set email = excluded.email;
  return 'تم تفعيل ' || lower(trim(p_email)) || ' كمدير.';
end $$;

revoke all on function public.grant_admin(text) from public, anon, authenticated;

-- ------------------------------------------------------------
-- 2) الأصناف
-- ------------------------------------------------------------
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  sku           text not null unique,
  name_ar       text not null,
  name_en       text,
  category      text not null default 'كلاسيك',
  category_en   text,
  description_ar text,
  description_en text,
  unit          text not null default 'عبوة',
  pack_size     text,
  price_sale    numeric(12,2) not null default 0,
  price_cost    numeric(12,2) not null default 0,
  reorder_level numeric(12,2) not null default 0,
  show_price    boolean not null default true,
  art_key       text not null default 'classic',
  is_active     boolean not null default true,
  sort_order    int not null default 100,
  created_at    timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 3) حركة المخزون (وارد / صادر) — الرصيد بيتحسب من هنا
-- ------------------------------------------------------------
create table if not exists public.stock_movements (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  direction  text not null check (direction in ('in','out')),
  qty        numeric(12,2) not null check (qty > 0),
  reason     text not null default 'تسوية',
  unit_cost  numeric(12,2),
  ref_type   text,
  ref_id     uuid,
  moved_at   date not null default current_date,
  note       text,
  created_at timestamptz not null default now()
);
create index if not exists stock_movements_product_idx on public.stock_movements(product_id);
create index if not exists stock_movements_date_idx    on public.stock_movements(moved_at desc);

-- ------------------------------------------------------------
-- 4) المبيعات
-- ------------------------------------------------------------
create table if not exists public.sales (
  id         uuid primary key default gen_random_uuid(),
  invoice_no text unique,
  customer   text,
  phone      text,
  total      numeric(12,2) not null default 0,
  paid       numeric(12,2) not null default 0,
  sold_at    date not null default current_date,
  note       text,
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id         uuid primary key default gen_random_uuid(),
  sale_id    uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id),
  qty        numeric(12,2) not null check (qty > 0),
  unit_price numeric(12,2) not null default 0
);
create index if not exists sale_items_sale_idx on public.sale_items(sale_id);

-- ------------------------------------------------------------
-- 5) المشتريات
-- ------------------------------------------------------------
create table if not exists public.purchases (
  id          uuid primary key default gen_random_uuid(),
  supplier    text,
  total       numeric(12,2) not null default 0,
  paid        numeric(12,2) not null default 0,
  bought_at   date not null default current_date,
  note        text,
  created_at  timestamptz not null default now()
);

create table if not exists public.purchase_items (
  id          uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  product_id  uuid not null references public.products(id),
  qty         numeric(12,2) not null check (qty > 0),
  unit_cost   numeric(12,2) not null default 0
);
create index if not exists purchase_items_purchase_idx on public.purchase_items(purchase_id);

-- ------------------------------------------------------------
-- 6) الحسابات (دليل حسابات + قيود)
-- ------------------------------------------------------------
create table if not exists public.accounts (
  id      uuid primary key default gen_random_uuid(),
  code    text not null unique,
  name_ar text not null,
  kind    text not null check (kind in ('asset','liability','equity','income','expense')),
  is_cash boolean not null default false
);

create table if not exists public.ledger_entries (
  id          uuid primary key default gen_random_uuid(),
  entry_date  date not null default current_date,
  account_id  uuid not null references public.accounts(id),
  debit       numeric(12,2) not null default 0,
  credit      numeric(12,2) not null default 0,
  description text,
  ref_type    text,
  ref_id      uuid,
  created_at  timestamptz not null default now(),
  check (debit >= 0 and credit >= 0),
  check (debit = 0 or credit = 0)
);
create index if not exists ledger_account_idx on public.ledger_entries(account_id);
create index if not exists ledger_date_idx    on public.ledger_entries(entry_date desc);

-- ------------------------------------------------------------
-- 7) الموارد البشرية
-- ------------------------------------------------------------
create table if not exists public.employees (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  role       text,
  phone      text,
  salary     numeric(12,2) not null default 0,
  hire_date  date,
  status     text not null default 'active' check (status in ('active','on_leave','left')),
  note       text,
  created_at timestamptz not null default now()
);

create table if not exists public.payroll (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  period      date not null,
  base        numeric(12,2) not null default 0,
  bonus       numeric(12,2) not null default 0,
  deduction   numeric(12,2) not null default 0,
  net         numeric(12,2) generated always as (base + bonus - deduction) stored,
  paid_at     date,
  note        text,
  created_at  timestamptz not null default now(),
  unique (employee_id, period)
);

-- ------------------------------------------------------------
-- 8) دليل الحسابات الافتراضي
-- ------------------------------------------------------------
insert into public.accounts (code, name_ar, kind, is_cash) values
  ('1001','الخزينة / النقدية',   'asset',     true),
  ('1101','عملاء (مستحق لنا)',   'asset',     false),
  ('1201','المخزون',             'asset',     false),
  ('2001','موردين (مستحق علينا)','liability', false),
  ('2101','رواتب مستحقة',        'liability', false),
  ('3001','رأس المال',           'equity',    false),
  ('4001','المبيعات',            'income',    false),
  ('4101','إيرادات أخرى',        'income',    false),
  ('5001','تكلفة المشتريات',     'expense',   false),
  ('5101','رواتب وأجور',         'expense',   false),
  ('5201','مصروفات تشغيل',       'expense',   false),
  ('5301','تالف وهالك',          'expense',   false)
on conflict (code) do nothing;

-- ------------------------------------------------------------
-- 9) الرصيد المتاح (بيتحسب من الحركة، مش بيتكتب بإيد)
-- ------------------------------------------------------------
create or replace view public.v_products_stock
with (security_invoker = true) as
select p.*,
       coalesce(s.qty_in, 0)  as qty_in,
       coalesce(s.qty_out, 0) as qty_out,
       coalesce(s.qty_in, 0) - coalesce(s.qty_out, 0) as qty_available,
       coalesce(s.qty_in, 0) - coalesce(s.qty_out, 0) <= p.reorder_level as needs_reorder
from public.products p
left join (
  select product_id,
         sum(case when direction = 'in'  then qty else 0 end) as qty_in,
         sum(case when direction = 'out' then qty else 0 end) as qty_out
  from public.stock_movements
  group by product_id
) s on s.product_id = p.id;

-- الكتالوج العام: أعمدة محدودة، بدون تكلفة ولا حدود طلب ولا أرقام سالبة
create or replace view public.public_catalog
with (security_invoker = off) as
select p.id,
       p.name_ar,
       coalesce(nullif(p.name_en, ''), p.name_ar) as name_en,
       p.category,
       coalesce(nullif(p.category_en, ''), p.category) as category_en,
       p.description_ar,
       coalesce(nullif(p.description_en, ''), p.description_ar) as description_en,
       p.unit,
       p.pack_size,
       p.art_key,
       p.sort_order,
       case when p.show_price then p.price_sale else null end as price,
       greatest(coalesce(s.qty, 0), 0) as qty_available,
       case when coalesce(s.qty, 0) <= 0             then 'out'
            when coalesce(s.qty, 0) <= p.reorder_level then 'low'
            else 'in' end as stock_state
from public.products p
left join (
  select product_id,
         sum(case when direction = 'in' then qty else -qty end) as qty
  from public.stock_movements
  group by product_id
) s on s.product_id = p.id
where p.is_active;

create or replace view public.v_account_balances
with (security_invoker = true) as
select a.id, a.code, a.name_ar, a.kind, a.is_cash,
       coalesce(sum(l.debit), 0)  as debit,
       coalesce(sum(l.credit), 0) as credit,
       case when a.kind in ('asset','expense')
            then coalesce(sum(l.debit),0) - coalesce(sum(l.credit),0)
            else coalesce(sum(l.credit),0) - coalesce(sum(l.debit),0) end as balance
from public.accounts a
left join public.ledger_entries l on l.account_id = a.id
group by a.id;

create or replace view public.v_monthly_pl
with (security_invoker = true) as
select date_trunc('month', l.entry_date)::date as month,
       coalesce(sum(case when a.kind = 'income'  then l.credit - l.debit end), 0) as income,
       coalesce(sum(case when a.kind = 'expense' then l.debit - l.credit end), 0) as expense
from public.ledger_entries l
join public.accounts a on a.id = l.account_id
group by 1;

-- ------------------------------------------------------------
-- 10) القيود المحاسبية اللي بتتولد لوحدها من البيع والشراء والرواتب
-- ------------------------------------------------------------
create or replace function public.acct(p_code text) returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.accounts where code = p_code;
$$;

create or replace function public.repost_sale(p_sale uuid) returns void
language plpgsql security definer set search_path = public as $$
declare s public.sales; v_total numeric := 0;
begin
  if coalesce(current_setting('app.repost', true), '') = 'on' then return; end if;
  perform set_config('app.repost', 'on', true);
  select * into s from public.sales where id = p_sale;
  if not found then perform set_config('app.repost', 'off', true); return; end if;
  select coalesce(sum(qty * unit_price), 0) into v_total from public.sale_items where sale_id = p_sale;
  update public.sales set total = v_total where id = p_sale;
  delete from public.ledger_entries where ref_type = 'sale' and ref_id = p_sale;
  if v_total > 0 then
    if s.paid > 0 then
      insert into public.ledger_entries (entry_date, account_id, debit, description, ref_type, ref_id)
      values (s.sold_at, public.acct('1001'), least(s.paid, v_total), 'تحصيل من عميل', 'sale', p_sale);
    end if;
    if v_total - s.paid > 0 then
      insert into public.ledger_entries (entry_date, account_id, debit, description, ref_type, ref_id)
      values (s.sold_at, public.acct('1101'), v_total - s.paid, 'مستحق على عميل', 'sale', p_sale);
    end if;
    insert into public.ledger_entries (entry_date, account_id, credit, description, ref_type, ref_id)
    values (s.sold_at, public.acct('4001'), v_total, 'مبيعات', 'sale', p_sale);
  end if;
  perform set_config('app.repost', 'off', true);
end $$;

create or replace function public.repost_purchase(p_purchase uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p public.purchases; v_total numeric := 0;
begin
  if coalesce(current_setting('app.repost', true), '') = 'on' then return; end if;
  perform set_config('app.repost', 'on', true);
  select * into p from public.purchases where id = p_purchase;
  if not found then perform set_config('app.repost', 'off', true); return; end if;
  select coalesce(sum(qty * unit_cost), 0) into v_total from public.purchase_items where purchase_id = p_purchase;
  update public.purchases set total = v_total where id = p_purchase;
  delete from public.ledger_entries where ref_type = 'purchase' and ref_id = p_purchase;
  if v_total > 0 then
    insert into public.ledger_entries (entry_date, account_id, debit, description, ref_type, ref_id)
    values (p.bought_at, public.acct('5001'), v_total, 'مشتريات', 'purchase', p_purchase);
    if p.paid > 0 then
      insert into public.ledger_entries (entry_date, account_id, credit, description, ref_type, ref_id)
      values (p.bought_at, public.acct('1001'), least(p.paid, v_total), 'دفع لمورد', 'purchase', p_purchase);
    end if;
    if v_total - p.paid > 0 then
      insert into public.ledger_entries (entry_date, account_id, credit, description, ref_type, ref_id)
      values (p.bought_at, public.acct('2001'), v_total - p.paid, 'مستحق لمورد', 'purchase', p_purchase);
    end if;
  end if;
  perform set_config('app.repost', 'off', true);
end $$;

-- بند بيع: يخصم من المخزون + يعيد حساب الفاتورة
create or replace function public.tg_sale_item() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    perform public.repost_sale(old.sale_id);
    return old;
  end if;
  insert into public.stock_movements (product_id, direction, qty, reason, ref_type, ref_id, moved_at)
  values (new.product_id, 'out', new.qty, 'بيع', 'sale', new.sale_id,
          coalesce((select sold_at from public.sales where id = new.sale_id), current_date));
  perform public.repost_sale(new.sale_id);
  return new;
end $$;

drop trigger if exists sale_item_after on public.sale_items;
create trigger sale_item_after after insert or delete on public.sale_items
for each row execute function public.tg_sale_item();

-- بند شراء: يضيف للمخزون + يعيد حساب الفاتورة
create or replace function public.tg_purchase_item() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    perform public.repost_purchase(old.purchase_id);
    return old;
  end if;
  insert into public.stock_movements (product_id, direction, qty, reason, unit_cost, ref_type, ref_id, moved_at)
  values (new.product_id, 'in', new.qty, 'شراء', new.unit_cost, 'purchase', new.purchase_id,
          coalesce((select bought_at from public.purchases where id = new.purchase_id), current_date));
  perform public.repost_purchase(new.purchase_id);
  return new;
end $$;

drop trigger if exists purchase_item_after on public.purchase_items;
create trigger purchase_item_after after insert or delete on public.purchase_items
for each row execute function public.tg_purchase_item();

-- تعديل المدفوع في فاتورة: يعيد ترحيل القيد
create or replace function public.tg_sale_paid() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.repost_sale(new.id);
  return new;
end $$;

drop trigger if exists sale_paid_after on public.sales;
create trigger sale_paid_after after update of paid on public.sales
for each row execute function public.tg_sale_paid();

drop trigger if exists purchase_paid_after on public.purchases;
create or replace function public.tg_purchase_paid() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.repost_purchase(new.id);
  return new;
end $$;
create trigger purchase_paid_after after update of paid on public.purchases
for each row execute function public.tg_purchase_paid();

-- حذف فاتورة: يمسح حركتها وقيدها الأول
create or replace function public.tg_sale_delete() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.stock_movements where ref_type = 'sale' and ref_id = old.id;
  delete from public.ledger_entries where ref_type = 'sale' and ref_id = old.id;
  return old;
end $$;

drop trigger if exists sale_before_delete on public.sales;
create trigger sale_before_delete before delete on public.sales
for each row execute function public.tg_sale_delete();

create or replace function public.tg_purchase_delete() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.stock_movements where ref_type = 'purchase' and ref_id = old.id;
  delete from public.ledger_entries where ref_type = 'purchase' and ref_id = old.id;
  return old;
end $$;

drop trigger if exists purchase_before_delete on public.purchases;
create trigger purchase_before_delete before delete on public.purchases
for each row execute function public.tg_purchase_delete();

-- راتب: مصروف على الخزينة (أو مستحق لو لسه متدفعش)
create or replace function public.tg_payroll() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.ledger_entries where ref_type = 'payroll' and ref_id = new.id;
  if new.net > 0 then
    insert into public.ledger_entries (entry_date, account_id, debit, description, ref_type, ref_id)
    values (coalesce(new.paid_at, new.period), public.acct('5101'), new.net, 'راتب', 'payroll', new.id);
    insert into public.ledger_entries (entry_date, account_id, credit, description, ref_type, ref_id)
    values (coalesce(new.paid_at, new.period),
            public.acct(case when new.paid_at is null then '2101' else '1001' end),
            new.net, 'راتب', 'payroll', new.id);
  end if;
  return new;
end $$;

drop trigger if exists payroll_after on public.payroll;
create trigger payroll_after after insert or update on public.payroll
for each row execute function public.tg_payroll();

-- ------------------------------------------------------------
-- 11) الحماية: كل جدول مقفول، والوصول للمدير بس
-- ------------------------------------------------------------
alter table public.app_admins       enable row level security;
alter table public.products         enable row level security;
alter table public.stock_movements  enable row level security;
alter table public.sales            enable row level security;
alter table public.sale_items       enable row level security;
alter table public.purchases        enable row level security;
alter table public.purchase_items   enable row level security;
alter table public.accounts         enable row level security;
alter table public.ledger_entries   enable row level security;
alter table public.employees        enable row level security;
alter table public.payroll          enable row level security;

-- الزائر المجهول: مالوش أي وصول للجداول
revoke all on all tables in schema public from anon;

-- المدير المسجل: كل حاجة
do $$
declare t text;
begin
  foreach t in array array['products','stock_movements','sales','sale_items','purchases',
                           'purchase_items','accounts','ledger_entries','employees','payroll']
  loop
    execute format('drop policy if exists admin_all on public.%I', t);
    execute format('create policy admin_all on public.%I for all to authenticated
                    using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- المدير يشوف سطره في app_admins بس (عشان الموقع يعرف إنه مفعّل)
drop policy if exists admin_self on public.app_admins;
create policy admin_self on public.app_admins for select to authenticated
using (uid = auth.uid());

grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.public_catalog to anon, authenticated;
grant select on public.v_products_stock, public.v_account_balances, public.v_monthly_pl to authenticated;

-- القراءة العامة: الكتالوج بس
revoke all on public.public_catalog from public;
grant select on public.public_catalog to anon, authenticated;
