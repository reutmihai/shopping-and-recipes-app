create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.stari (
  cod_hash text primary key check (length(cod_hash) = 64),
  data jsonb,
  updated_at timestamptz not null default now()
);
alter table private.stari enable row level security;
revoke all on private.stari from public, anon, authenticated;

create function private.hash_cod(p text) returns text
language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(regexp_replace(upper(coalesce(p, '')), '[^A-Z0-9]', '', 'g'), 'UTF8')), 'hex')
$$;
revoke all on function private.hash_cod(text) from public, anon, authenticated;

create function public.citeste_stare(p_cod text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r private.stari;
begin
  select * into r from private.stari where cod_hash = private.hash_cod(p_cod);
  if not found then return jsonb_build_object('ok', false); end if;
  return jsonb_build_object('ok', true, 'data', r.data);
end $$;

-- Scrie doar daca starea trimisa e mai noua; intoarce mereu ce e salvat acum.
create function public.scrie_stare(p_cod text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare h text := private.hash_cod(p_cod); r private.stari;
begin
  if jsonb_typeof(p_data) is distinct from 'object'
     or jsonb_typeof(p_data->'t') is distinct from 'number'
     or length(p_data::text) > 200000 then
    raise exception 'date invalide';
  end if;
  update private.stari set data = p_data, updated_at = now()
   where cod_hash = h and (data is null or (data->>'t')::numeric < (p_data->>'t')::numeric);
  select * into r from private.stari where cod_hash = h;
  if not found then return jsonb_build_object('ok', false); end if;
  return jsonb_build_object('ok', true, 'data', r.data);
end $$;

revoke all on function public.citeste_stare(text), public.scrie_stare(text, jsonb) from public;
grant execute on function public.citeste_stare(text), public.scrie_stare(text, jsonb) to anon;
