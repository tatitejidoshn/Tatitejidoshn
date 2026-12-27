create table if not exists public.admin_users(user_id uuid primary key references auth.users on delete cascade);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon,authenticated;
create or replace function public.es_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.admin_users where user_id=auth.uid())$$;

create table if not exists public.orders(id bigint generated always as identity primary key, codigo text unique not null, user_id uuid references auth.users on delete set null,
 cliente text not null check(length(cliente) between 2 and 80), whatsapp text not null check(length(whatsapp) between 8 and 18), tejido text not null check(length(tejido) between 2 and 100),
 descripcion text not null check(length(descripcion)<=1000), notas text check(length(notas)<=500), foto text, estado text not null default 'Solicitud recibida',
 precio numeric(10,2) check(precio>=0), anticipo_confirmado boolean not null default false, comentario text, transporte text, guia text, creado timestamptz not null default now());
alter table public.orders enable row level security;
drop policy if exists ver on public.orders;
create policy ver on public.orders for select to authenticated using(user_id=auth.uid() or public.es_admin());
drop policy if exists editar on public.orders;
create policy editar on public.orders for update to authenticated using(public.es_admin()) with check(public.es_admin());
revoke all on public.orders from anon,authenticated;
grant select,update on public.orders to authenticated;

create table if not exists public.order_updates(id bigint generated always as identity primary key, order_id bigint references public.orders on delete cascade, estado text, comentario text, creado timestamptz default now());
alter table public.order_updates enable row level security;
drop policy if exists ver on public.order_updates;
create policy ver on public.order_updates for select to authenticated using(public.es_admin() or exists(select 1 from public.orders o where o.id=order_id and o.user_id=auth.uid()));
grant select on public.order_updates to authenticated;
create or replace function public.historial() returns trigger language plpgsql security definer set search_path='' as $$begin insert into public.order_updates(order_id,estado,comentario) values(new.id,new.estado,new.comentario); return new; end$$;
create or replace trigger historial after insert or update on public.orders for each row execute function public.historial();

create or replace function public.crear_pedido(p_cliente text,p_whatsapp text,p_tejido text,p_descripcion text,p_notas text,p_foto text) returns text language plpgsql security definer set search_path='' as $$
declare c text:='TT-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)); w text:=regexp_replace(p_whatsapp,'\D','','g');
begin
 if exists(select 1 from public.orders where whatsapp=w and tejido=p_tejido and creado>now()-interval '2 minutes') then raise exception 'duplicado'; end if;
 insert into public.orders(codigo,user_id,cliente,whatsapp,tejido,descripcion,notas,foto) values(c,auth.uid(),p_cliente,w,p_tejido,p_descripcion,p_notas,p_foto);
 return c;
end$$;
alter table public.orders add column if not exists pago text not null default 'Sin pago' check(pago in('Sin pago','Anticipo 50%','Pagado total'));
alter table public.orders add column if not exists envio numeric(10,2) check(envio>=0);
drop function if exists public.consultar_pedido(text,text);
create function public.consultar_pedido(p_codigo text,p_whatsapp text) returns table(codigo text,tejido text,estado text,precio numeric,anticipo_confirmado boolean,comentario text,transporte text,guia text,pago text,envio numeric)
language sql security definer set search_path='' as $$select codigo,tejido,estado,precio,anticipo_confirmado,comentario,transporte,guia,pago,envio from public.orders where codigo=p_codigo and whatsapp=regexp_replace(p_whatsapp,'\D','','g')$$;
grant execute on function public.crear_pedido,public.consultar_pedido to anon,authenticated;

create table if not exists public.gallery(id bigint generated always as identity primary key, nombre text not null, descripcion text, foto text not null, creado timestamptz default now());
alter table public.gallery enable row level security;
drop policy if exists leer on public.gallery;
create policy leer on public.gallery for select using(true);
drop policy if exists admin on public.gallery;
create policy admin on public.gallery for all to authenticated using(public.es_admin()) with check(public.es_admin());
grant select on public.gallery to anon,authenticated;
grant insert,update,delete on public.gallery to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('referencias','referencias',false,5242880,array['image/jpeg','image/png','image/webp']),
('galeria','galeria',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict do nothing;
drop policy if exists tati_subir on storage.objects;
create policy tati_subir on storage.objects for insert to anon,authenticated with check(bucket_id='referencias');
drop policy if exists tati_ver on storage.objects;
create policy tati_ver on storage.objects for select to authenticated using(bucket_id='referencias' and public.es_admin());
drop policy if exists tati_galeria on storage.objects;
create policy tati_galeria on storage.objects for insert to authenticated with check(bucket_id='galeria' and public.es_admin());

alter table public.gallery add column if not exists categoria text;
drop policy if exists tati_galeria_ver on storage.objects;
drop policy if exists tati_galeria_ver on storage.objects;
create policy tati_galeria_ver on storage.objects for select to authenticated using(bucket_id='galeria' and public.es_admin());
drop policy if exists tati_galeria_borrar on storage.objects;
drop policy if exists tati_galeria_borrar on storage.objects;
create policy tati_galeria_borrar on storage.objects for delete to authenticated using(bucket_id='galeria' and public.es_admin());
create table if not exists public.payments(id bigint generated always as identity primary key, order_id bigint not null references public.orders on delete cascade, ruta text not null unique, creado timestamptz not null default now());
alter table public.payments enable row level security;
drop policy if exists pagos_admin on public.payments;
create policy pagos_admin on public.payments for select to authenticated using(public.es_admin());
revoke all on public.payments from anon,authenticated;
grant select on public.payments to authenticated;

create or replace function public.historial_pedido(p_codigo text,p_whatsapp text) returns table(estado text,creado timestamptz) language sql security definer set search_path='' as $$
 select u.estado,u.creado from public.order_updates u join public.orders o on o.id=u.order_id where o.codigo=p_codigo and o.whatsapp=regexp_replace(p_whatsapp,'\D','','g') order by u.creado$$;

create or replace function public.registrar_comprobante(p_codigo text,p_whatsapp text,p_ruta text) returns void language plpgsql security definer set search_path='' as $$
declare o bigint;
begin
 select id into o from public.orders where codigo=p_codigo and whatsapp=regexp_replace(p_whatsapp,'\D','','g');
 if o is null or length(p_ruta)>50 or (select count(*) from public.payments where order_id=o)>=10 then raise exception 'No permitido'; end if;
 insert into public.payments(order_id,ruta) values(o,p_ruta);
end$$;
grant execute on function public.historial_pedido(text,text), public.registrar_comprobante(text,text,text) to anon,authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('comprobantes','comprobantes',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf']) on conflict do nothing;
drop policy if exists comp_subir on storage.objects;
create policy comp_subir on storage.objects for insert to anon,authenticated with check(bucket_id='comprobantes');
drop policy if exists comp_ver on storage.objects;
create policy comp_ver on storage.objects for select to authenticated using(bucket_id='comprobantes' and public.es_admin());

create table if not exists public.avances(id bigint generated always as identity primary key, order_id bigint not null references public.orders on delete cascade, ruta text not null, tipo text not null, mensaje text check(length(mensaje)<=300), creado timestamptz not null default now());
alter table public.avances enable row level security;
drop policy if exists avances_admin on public.avances;
create policy avances_admin on public.avances for all to authenticated using(public.es_admin()) with check(public.es_admin());
revoke all on public.avances from anon,authenticated;
grant select,insert,delete on public.avances to authenticated;
create or replace function public.avances_pedido(p_codigo text,p_whatsapp text) returns table(ruta text,tipo text,mensaje text,creado timestamptz) language sql security definer set search_path='' as $$
 select a.ruta,a.tipo,a.mensaje,a.creado from public.avances a join public.orders o on o.id=a.order_id where o.codigo=p_codigo and o.whatsapp=regexp_replace(p_whatsapp,'\D','','g') order by a.creado desc$$;
grant execute on function public.avances_pedido(text,text) to anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('avances','avances',true,5242880,array['image/jpeg']) on conflict do nothing;
drop policy if exists avances_subir on storage.objects;
create policy avances_subir on storage.objects for insert to authenticated with check(bucket_id='avances' and public.es_admin());

drop policy if exists borrar_admin on public.orders;
create policy borrar_admin on public.orders for delete to authenticated using(public.es_admin());
grant delete on public.orders to authenticated;
drop policy if exists archivos_admin_ver on storage.objects;
create policy archivos_admin_ver on storage.objects for select to authenticated using(bucket_id in('referencias','comprobantes','avances') and public.es_admin());
drop policy if exists archivos_admin_borrar on storage.objects;
create policy archivos_admin_borrar on storage.objects for delete to authenticated using(bucket_id in('referencias','comprobantes','avances') and public.es_admin());
