create table private.folosire_ai (
  cod_hash text not null references private.stari(cod_hash) on delete cascade,
  zi date not null default current_date,
  n integer not null default 0,
  primary key (cod_hash, zi)
);
alter table private.folosire_ai enable row level security;
revoke all on private.folosire_ai from public, anon, authenticated;

-- Verifica codul si numara cererile AI: cel mult 25 pe zi.
create function public.foloseste_ai(p_cod text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare h text := private.hash_cod(p_cod); v integer;
begin
  if not exists (select 1 from private.stari where cod_hash = h) then
    return jsonb_build_object('ok', false, 'motiv', 'cod');
  end if;
  insert into private.folosire_ai as f (cod_hash, n) values (h, 1)
    on conflict (cod_hash, zi) do update set n = f.n + 1 where f.n < 25
    returning f.n into v;
  if v is null then return jsonb_build_object('ok', false, 'motiv', 'limita'); end if;
  return jsonb_build_object('ok', true, 'ramase', 25 - v);
end $$;
revoke all on function public.foloseste_ai(text) from public;
grant execute on function public.foloseste_ai(text) to anon;
