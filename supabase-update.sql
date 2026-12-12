-- Run ONLY if you already ran an earlier supabase.sql (keeps your products & orders)
alter table products rename column name to title;
alter table products rename column badge_text to badge;
alter table products add column if not exists images jsonb default '[]'::jsonb;
alter table products add column if not exists highlights jsonb default '[]'::jsonb;
update products set images = jsonb_build_array(image_url) where image_url is not null and images = '[]'::jsonb;
alter table products drop column image_url;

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
