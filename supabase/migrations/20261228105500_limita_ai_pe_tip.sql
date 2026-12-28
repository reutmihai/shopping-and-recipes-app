drop function public.foloseste_ai(text);
alter table private.folosire_ai add column tip text not null default 'bon' check (tip in ('bon','retete'));
alter table private.folosire_ai drop constraint folosire_ai_pkey;
alter table private.folosire_ai add primary key (cod_hash, zi, tip);

-- Verifica codul si limiteaza cererile AI: 10 bonuri pe zi, 30 de seturi de retete pe luna.
create function public.foloseste_ai(p_cod text, p_tip text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  h text := private.hash_cod(p_cod);
  v integer;
  maxim integer := 30;
  de_la date := date_trunc('month', current_date)::date;
begin
  if p_tip not in ('bon','retete') then raise exception 'tip'; end if;
  if p_tip = 'bon' then maxim := 10; de_la := current_date; end if;
  perform 1 from private.stari where cod_hash = h for update;
  if not found then return jsonb_build_object('ok', false, 'motiv', 'cod'); end if;
  select coalesce(sum(n), 0) into v from private.folosire_ai where cod_hash = h and tip = p_tip and zi >= de_la;
  if v >= maxim then return jsonb_build_object('ok', false, 'motiv', 'limita'); end if;
  insert into private.folosire_ai as f (cod_hash, tip, n) values (h, p_tip, 1)
    on conflict (cod_hash, zi, tip) do update set n = f.n + 1;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.foloseste_ai(text, text) from public;
grant execute on function public.foloseste_ai(text, text) to anon;
