-- ============================================================
--  اختياري: بيانات تجربة (مش جزء من تركيب الموقع)
--  شغّله لو عايز تشوف الشاشات مليانة، وبعدها امسحه من لوحة الإدارة.
-- ============================================================

insert into public.products (sku, name_ar, name_en, category, category_en, description_ar, description_en, unit, pack_size,
                             price_sale, price_cost, reorder_level, show_price, art_key, sort_order)
values
 ('SB-001','مارشميلو كلاسيك فانيلا','كلاسيك','مارشميلو أبيض طري بنكهة الفانيلا، مقاس كبير.','عبوة','200 جم',32,18,20,true,'classic',10),
 ('SB-002','مارشميلو فراولة','كلاسيك','نكهة الفراولة بلون وردي هادي.','عبوة','200 جم',32,18,20,true,'twist',20),
 ('SB-003','مارشميلو شوكولاتة','كلاسيك','طبقتين كاكاو وقلب أبيض.','عبوة','200 جم',35,20,20,true,'sandwich',30),
 ('SB-004','مارشميلو محشي كراميل','محشي','قطع محشية كراميل سايح.','علبة','12 قطعة',65,38,12,true,'filled',40),
 ('SB-005','مارشميلو ملوّن بالسبرينكل','ملوّن','قطع ملوّنة بالسبرينكل، مناسبة للحفلات.','كيس','1 كجم',180,110,8,true,'confetti',50),
 ('SB-006','مارشميلو على عود','على عود','عشرة أعواد جاهزة للتغميس في الشوكولاتة.','علبة','10 أعواد',55,30,10,true,'stick',60),
 ('SB-007','علبة هدايا ٦ قطع','هدايا','علبة هدية بستة قطع وثلاث نكهات.','علبة','6 قطع',120,70,10,true,'gift',70),
 ('SB-008','مارشميلو ميني للحلويات','ميني','قطع صغيرة للحلويات والمشروبات.','كيس','500 جم',95,58,8,true,'mini',80),
 ('SB-009','مارشميلو محشي لوتس','محشي','محشي بكريمة اللوتس.','علبة','12 قطعة',75,45,12,true,'filled',90),
 ('SB-010','مارشميلو محشي نوتيلا','محشي','محشي نوتيلا، كمية محدودة.','علبة','12 قطعة',75,45,12,true,'filled',100)
on conflict (sku) do nothing;

-- رصيد افتتاحي (حركة وارد) — عدّله أو امسحه وحط رصيدك الحقيقي
insert into public.stock_movements (product_id, direction, qty, reason, moved_at, note)
select p.id, 'in', v.qty, 'رصيد افتتاحي', current_date - 30, 'بيانات نموذجية'
from public.products p
join (values ('SB-001',148),('SB-002',96),('SB-003',64),('SB-004',24),('SB-005',12),
             ('SB-006',4),('SB-007',18),('SB-008',7),('SB-009',40),('SB-010',3))
     as v(sku, qty) on v.sku = p.sku
where not exists (select 1 from public.stock_movements m where m.product_id = p.id);

-- صنف خلص من المخزون (مثال)
insert into public.stock_movements (product_id, direction, qty, reason, moved_at, note)
select p.id, 'out', 4, 'بيع', current_date - 5, 'بيانات نموذجية'
from public.products p
where p.sku = 'SB-006'
  and not exists (select 1 from public.stock_movements m where m.product_id = p.id and m.direction = 'out');

-- موظفين نموذجيين (امسحهم من قسم الموارد البشرية لما تحط فريقك)
insert into public.employees (name, role, phone, salary, hire_date, status, note)
select * from (values
  ('محمد سامي','مسؤول إنتاج','01000000001',6500::numeric, (current_date - 200)::date, 'active','بيانات نموذجية'),
  ('سارة إبراهيم','تغليف وطلبات','01000000002',5000::numeric, (current_date - 90)::date, 'active','بيانات نموذجية')
) as t(name, role, phone, salary, hire_date, status, note)
where not exists (select 1 from public.employees);

-- رأس المال الافتتاحي (عشان الخزينة تبدأ برصيد)
insert into public.ledger_entries (entry_date, account_id, debit, credit, description, ref_type)
select current_date - 60, public.acct('1001'), 20000, 0, 'رصيد افتتاحي للخزينة', 'opening'
where not exists (select 1 from public.ledger_entries where ref_type = 'opening');
insert into public.ledger_entries (entry_date, account_id, debit, credit, description, ref_type)
select current_date - 60, public.acct('3001'), 0, 20000, 'رأس المال الافتتاحي', 'opening'
where not exists (select 1 from public.ledger_entries where ref_type = 'opening' and account_id = public.acct('3001'));
