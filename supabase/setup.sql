-- Fatelle: شغّل الملف كله مرة واحدة في Supabase > SQL Editor
create table if not exists public.products(id text primary key, name text not null, price numeric not null check(price>=0),
  available boolean not null default true, sizes jsonb not null default '[]', stock jsonb);
create table if not exists public.coupons(code text primary key check(code=upper(code)), percent int not null check(percent between 1 and 90),
  active boolean not null default true, expires_at timestamptz, max_uses int, used int not null default 0);
create table if not exists public.orders(id bigint generated always as identity (start with 1001) primary key, created_at timestamptz not null default now(),
  name text not null, phone text not null, city text not null, address text not null, items jsonb not null,
  subtotal numeric not null, discount numeric not null, total numeric not null, coupon text, status text not null default 'new');

-- مفيش أي وصول مباشر للجداول من الموقع؛ كله عن طريق الدالتين تحت
alter table public.products enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
revoke all on public.products, public.coupons, public.orders from anon, authenticated;

create or replace function public.check_coupon(p_code text) returns int language sql security definer set search_path='' as $$
  select percent from public.coupons where code=upper(trim(p_code)) and active
    and (expires_at is null or expires_at>now()) and (max_uses is null or used<max_uses) $$;

create or replace function public.place_order(p_customer jsonb, p_items jsonb, p_code text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare it record; p public.products; o public.orders; lines jsonb:='[]'; sub numeric:=0; pct int:=0; left_n int; code_in text:=nullif(upper(trim(p_code)),'');
  n text:=trim(p_customer->>'name'); ph text:=regexp_replace(coalesce(p_customer->>'phone',''),'[^0-9]','','g');
  city text:=trim(p_customer->>'city'); addr text:=trim(p_customer->>'address');
begin
  if coalesce(length(n),0) not between 2 and 80 or length(ph) not between 8 and 15
     or coalesce(length(city),0) not between 2 and 60 or coalesce(length(addr),0) not between 5 and 300 then raise exception 'BAD_CUSTOMER'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then raise exception 'BAD_CART'; end if;
  for it in select * from jsonb_to_recordset(p_items) as x(id text, qty int, size text) order by id loop
    if it.qty is null or it.qty not between 1 and 10 then raise exception 'BAD_CART'; end if;
    select * into p from public.products where id=it.id for update;
    if not found or not p.available then raise exception 'UNAVAILABLE'; end if;
    if jsonb_array_length(p.sizes)>0 and not coalesce(p.sizes ? it.size, false) then raise exception 'BAD_CART'; end if;
    if jsonb_typeof(p.stock)='object' then
      left_n:=coalesce((p.stock->>it.size)::int,0);
      if left_n<it.qty then raise exception 'OUT_OF_STOCK'; end if;
      update public.products set stock=jsonb_set(stock, array[it.size], to_jsonb(left_n-it.qty)) where id=p.id;
    elsif jsonb_typeof(p.stock)='number' then
      left_n:=(p.stock#>>'{}')::int;
      if left_n<it.qty then raise exception 'OUT_OF_STOCK'; end if;
      update public.products set stock=to_jsonb(left_n-it.qty) where id=p.id;
    end if;
    sub:=sub+p.price*it.qty;
    lines:=lines||jsonb_build_object('name',p.name,'size',it.size,'qty',it.qty,'price',p.price);
  end loop;
  if code_in is not null then
    update public.coupons set used=used+1 where code=code_in and active
      and (expires_at is null or expires_at>now()) and (max_uses is null or used<max_uses) returning percent into pct;
    if not found then raise exception 'BAD_CODE'; end if;
  end if;
  insert into public.orders(name,phone,city,address,items,subtotal,discount,total,coupon)
  values(n,ph,city,addr,lines,sub,round(sub*pct/100),sub-round(sub*pct/100),code_in) returning * into o;
  return to_jsonb(o);
end $$;

revoke execute on function public.check_coupon(text), public.place_order(jsonb,jsonb,text) from public;
grant execute on function public.check_coupon(text), public.place_order(jsonb,jsonb,text) to anon, authenticated;

-- كود خصم 10% لأول 100 طلب
insert into public.coupons(code,percent,max_uses) values('WELCOME10',10,100) on conflict (code) do nothing;

-- مسح المنتجات التجريبية لو كانت اتضافت قبل كده
delete from public.products where id in ('shirt-set-cream','open-abaya-ash','open-abaya-cocoa','open-abaya-sage','shirt-set-olive','flared-abaya-ivory','button-abaya-terracotta','wide-leg-set-burgundy','shirt-set-denim','embroidered-abaya-emerald','v-neck-abaya-navy','wrap-abaya-sage','classic-abaya-beige','belted-wrap-abaya-brown','long-coat-set-blue','belted-abaya-set-burgundy','linen-kimono-abaya-terracotta','linen-coat-set-pink','chiffon-hijab-sage','jersey-hijab-blush','satin-scarf-sand','everyday-abaya-green','belted-abaya-cream','layered-khimar-rose','linen-set-sand','prayer-set-cream');

-- أعمدة العرض، وقراءة المنتجات للزوار، ومخزن الصور
alter table public.products alter column id set default gen_random_uuid()::text;
alter table public.products
  add column if not exists cat text not null default 'Abayas' check(cat in ('Abayas','Hijabs','Khimars','Sets')),
  add column if not exists description text not null default '',
  add column if not exists images jsonb not null default '[]',  -- مثال: ["front.jpg","back.jpg"]
  add column if not exists color text,
  add column if not exists compare numeric,
  add column if not exists created_at timestamptz not null default now();
grant select on public.products to anon, authenticated;
drop policy if exists products_read on public.products;
create policy products_read on public.products for select to anon, authenticated using (true);
insert into storage.buckets(id,name,public) values('products','products',true) on conflict (id) do nothing;

-- صلاحية لوحة التحكم
alter table public.products add column if not exists hidden boolean not null default false;
create table if not exists public.admins(user_id uuid primary key);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.admins where user_id=auth.uid()) $$;
grant execute on function public.is_admin() to anon, authenticated;
grant insert, update on public.products to authenticated;
drop policy if exists products_admin on public.products;
create policy products_admin on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists products_upload on storage.objects;
create policy products_upload on storage.objects for insert to authenticated with check (bucket_id='products' and public.is_admin());

-- لوحة التحكم: الطلبات والكوبونات وحذف المنتجات للأدمن بس
grant delete on public.products to authenticated;
grant select, update on public.orders to authenticated;
grant select, insert, update, delete on public.coupons to authenticated;
drop policy if exists orders_admin on public.orders;
create policy orders_admin on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists coupons_admin on public.coupons;
create policy coupons_admin on public.coupons for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- حساب الأدمن بيتعمل من Supabase بس
drop function if exists public.claim_admin();
drop function if exists public.has_admin();
