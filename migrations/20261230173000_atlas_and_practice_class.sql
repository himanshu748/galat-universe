-- Two additions that need no account.
-- 1. The atlas counts, for each wrong idea, how many people kept it and how
--    many changed their mind after the evidence. Totals only: no rows per
--    person, no text, no time of vote.
create table public.gu_atlas (
  law text primary key check (law in ('heavy','carry','fade')),
  kept bigint not null default 0,
  changed bigint not null default 0
);
insert into public.gu_atlas(law) values ('heavy'),('carry'),('fade');
alter table public.gu_atlas enable row level security;
revoke all on public.gu_atlas from public, anon, authenticated;
grant select,update on public.gu_atlas to service_role;
create policy no_direct_atlas on public.gu_atlas for all to anon,authenticated using (false) with check(false);

create function public.gu_atlas_read() returns jsonb
language sql stable security invoker set search_path = pg_catalog,public as $$
  select jsonb_agg(jsonb_build_object('law',law,'kept',kept,'changed',changed) order by law) from public.gu_atlas
$$;
create function public.gu_atlas_add(belief text, moved boolean) returns jsonb
language plpgsql security invoker set search_path = pg_catalog,public as $$
begin
  if moved is null or belief is null or belief not in ('heavy','carry','fade') then return null; end if;
  update public.gu_atlas set kept=kept+(not moved)::int, changed=changed+moved::int where law=belief;
  return public.gu_atlas_read();
end
$$;
revoke all on function public.gu_atlas_read(), public.gu_atlas_add(text,boolean) from public,anon,authenticated;
grant execute on function public.gu_atlas_read(), public.gu_atlas_add(text,boolean) to service_role;

-- 2. A practice class is an ordinary room with eleven simulated learners. It
--    runs the same state machine, lasts 30 minutes and is always labelled.
alter table public.gu_rooms add column practice boolean not null default false;

create or replace function public.gu_dispatch(rid text, actor text, op text, ver integer, val text, invite text)
returns jsonb language plpgsql security invoker set search_path = pg_catalog,public as $$
declare
  result jsonb;
  acted boolean;
  rehearsal boolean;
  correct text;
begin
  if op in ('create','practice') then
    -- Serialize creates across server instances, including the global room cap.
    lock table public.gu_rooms in share row exclusive mode;
    if invite is not null and
      (select count(*) from public.gu_rooms where teacher=actor and expires>now())>=3
    then return '{"error":"host_limit"}'; end if;
    if op='practice' and (select count(*) from public.gu_rooms where practice and expires>now())>=40
    then return '{"error":"busy"}'; end if;
  else
    perform public.gu_expire();
  end if;
  if op='list' then
    return jsonb_build_object('rooms',coalesce((
      select jsonb_agg(jsonb_build_object('room',invitation,'expires',expires,'lab',lab,'round',round_no)
        order by expires desc)
      from public.gu_rooms where teacher=actor and expires>now() and invitation is not null
    ),'[]'::jsonb));
  end if;
  if op='practice' then
    result:=public.gu_class(rid,actor,'create',0,'');
    if result ? 'error' then return result; end if;
    update public.gu_rooms set practice=true, expires=now()+interval '30 minutes' where id=rid;
    insert into public.gu_seats(room,seat) select rid,'practice-'||n from generate_series(1,11) n;
    return public.gu_class(rid,actor,'read',0,'') || '{"practice":true}';
  end if;

  result:=public.gu_class(rid,actor,op,ver,val);
  if op='create' and result->>'host'='true' and invite is not null then
    update public.gu_rooms set invitation=invite where id=rid and teacher=actor;
  end if;
  if result ? 'error' or result ? 'closed' then return result; end if;

  select practice, case lab when 'drop' then 'b' else 'a' end into rehearsal, correct
    from public.gu_rooms where id=rid;
  acted := op in ('open','revote');
  if rehearsal and acted then
    -- Four of eleven start with the better rule. Nine hold it after the test.
    if op='open' then
      update public.gu_seats set initial=case
        when substr(seat,10)::int in (2,5,9,11) then correct
        else translate(correct,'ab','ba') end
      where room=rid and seat like 'practice-%';
    else
      update public.gu_seats set revised=case
        when substr(seat,10)::int in (7,10) then initial else correct end
      where room=rid and seat like 'practice-%';
    end if;
    result:=public.gu_class(rid,actor,'read',0,'');
  end if;
  return result || jsonb_build_object('practice',rehearsal);
end
$$;
