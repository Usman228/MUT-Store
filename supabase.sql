-- MUT Crockery & Kitchenware: run this whole file in Supabase -> SQL Editor
-- (fresh project). Safe to run once.

create sequence if not exists order_seq start 1042;

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  title text not null, category text,
  price numeric not null, original_price numeric,
  images jsonb default '[]'::jsonb,
  highlights jsonb default '[]'::jsonb,
  description text, badge text,
  in_stock boolean default true,
  created_at timestamptz default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique default ('MUT-' || nextval('order_seq')),
  customer_name text, phone text, city text, address text, notes text,
  items jsonb, subtotal numeric, delivery_fee numeric, total_amount numeric,
  status text default 'Pending',
  confirmed_at timestamptz, dispatched_at timestamptz, delivered_at timestamptz,
  created_at timestamptz default now()
);

alter table products enable row level security;
alter table orders enable row level security;

create policy "public read products" on products for select using (true);
create policy "admin all products" on products for all to authenticated using (true) with check (true);
create policy "admin all orders" on orders for all to authenticated using (true) with check (true);

create or replace function place_order(p_name text, p_phone text, p_city text, p_address text, p_notes text, p_items jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare sub numeric; its jsonb; fee numeric; num text; ph text := regexp_replace(p_phone,'\D','','g');
begin
  if ph !~ '^03\d{9}$' then raise exception 'bad phone'; end if;
  select sum(pr.price*(i->>'qty')::int),
         jsonb_agg(jsonb_build_object('id',pr.id,'name',pr.title,'price',pr.price,'qty',(i->>'qty')::int,'image',pr.images->>0))
    into sub, its
    from jsonb_array_elements(p_items) i
    join products pr on pr.id=(i->>'id')::uuid and pr.in_stock;
  if sub is null then raise exception 'empty order'; end if;
  fee := case when sub>=3000 then 0 else 250 end;
  insert into orders(customer_name,phone,city,address,notes,items,subtotal,delivery_fee,total_amount)
  values (p_name,ph,p_city,p_address,p_notes,its,sub,fee,sub+fee) returning order_number into num;
  return num;
end $$;

create or replace function track_order(q text)
returns table(order_number text, customer_name text, city text, address text, items jsonb, total_amount numeric,
  status text, created_at timestamptz, confirmed_at timestamptz, dispatched_at timestamptz, delivered_at timestamptz)
language sql security definer set search_path = public as $$
  select o.order_number, split_part(o.customer_name,' ',1), o.city, left(o.address,12)||'…', o.items, o.total_amount,
         o.status, o.created_at, o.confirmed_at, o.dispatched_at, o.delivered_at
  from orders o
  where o.order_number = upper(trim(q)) or o.phone = regexp_replace(q,'\D','','g')
  order by o.created_at desc limit 5;
$$;
grant execute on function place_order, track_order to anon, authenticated;

alter publication supabase_realtime add table orders, products;

insert into storage.buckets (id,name,public) values ('product-images','product-images',true) on conflict do nothing;
create policy "admin upload" on storage.objects for insert to authenticated with check (bucket_id='product-images');
create policy "admin delete" on storage.objects for delete to authenticated using (bucket_id='product-images');
