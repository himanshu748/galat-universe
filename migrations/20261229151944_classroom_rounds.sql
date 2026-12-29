-- Server-only, transient classrooms. No student login, names, or device data.
create table public.gu_rooms (
  id text primary key,
  teacher text not null,
  expires timestamptz not null default (now() + interval '90 minutes'),
  stage text not null default 'lobby',
  revision integer not null default 1,
  round_no integer not null default 1,
  lab text not null default 'cart',
  trial text not null default 'base'
);
create index gu_expiry on public.gu_rooms(expires);
create table public.gu_seats (
  room text references public.gu_rooms(id) on delete cascade,
  seat text not null,
  initial text check (initial in ('a','b')),
  revised text check (revised in ('a','b')),
  primary key(room,seat)
);
alter table public.gu_rooms enable row level security;
alter table public.gu_seats enable row level security;
revoke all on public.gu_rooms, public.gu_seats from public, anon, authenticated;
grant select,insert,update,delete on public.gu_rooms, public.gu_seats to service_role;
create policy no_direct_rooms on public.gu_rooms for all to anon,authenticated using (false) with check(false);
create policy no_direct_seats on public.gu_seats for all to anon,authenticated using (false) with check(false);

-- A single transaction serializes writes per room. Polls read a consistent
-- snapshot under a shared lock. Only the server may call this RPC.
create function public.gu_class(rid text, actor text, op text, ver integer, val text)
returns jsonb language plpgsql security invoker set search_path = pg_catalog,public as $$
declare
  r public.gu_rooms%rowtype;
  s public.gu_seats%rowtype;
  host boolean;
  n integer; a1 integer; b1 integer; a2 integer; b2 integer;
begin
  if op = 'create' then
    delete from public.gu_rooms where expires <= now();
    if (select count(*) from public.gu_rooms) >= 150 then return '{"error":"full"}'; end if;
    insert into public.gu_rooms(id,teacher) values (rid,actor);
  end if;
  if op = 'read' then
    select * into r from public.gu_rooms where id=rid for share;
  else
    select * into r from public.gu_rooms where id=rid for update;
  end if;
  if r.id is null or r.expires<=now() then return '{"error":"ended"}'; end if;
  host := actor=r.teacher;
  if not host then
    select * into s from public.gu_seats where room=rid and seat=actor;
    if s.seat is null then
      if op <> 'join' then return '{"error":"denied"}'; end if;
      if r.stage not in ('lobby','vote') then return '{"error":"locked"}'; end if;
      if (select count(*) from public.gu_seats where room=rid)>=60 then return '{"error":"full"}'; end if;
      insert into public.gu_seats(room,seat) values (rid,actor) returning * into s;
    end if;
  end if;
  if op not in ('read','create','join') then
    if op <> 'answer' and not host then return '{"error":"denied"}'; end if;
    if ver is distinct from r.revision then return '{"error":"stale"}'; end if;
    if op='answer' then
      if host or val not in ('a','b') or r.stage not in ('vote','revote') then return '{"error":"invalid"}'; end if;
      if r.stage='vote' then
        if s.initial is not null and s.initial<>val then return '{"error":"voted"}'; end if;
        update public.gu_seats set initial=val where room=rid and seat=actor returning * into s;
      else
        if s.initial is null then return '{"error":"missed"}'; end if;
        if s.revised is not null and s.revised<>val then return '{"error":"voted"}'; end if;
        update public.gu_seats set revised=val where room=rid and seat=actor returning * into s;
      end if;
    elsif op='close' then
      delete from public.gu_rooms where id=rid;
      return '{"closed":true}';
    else
      if op='lab' and r.stage in ('lobby','results') and val in ('cart','drop','glide') then
        if r.stage='results' then
          update public.gu_seats set initial=null,revised=null where room=rid;
          r.round_no:=r.round_no+1;
        end if;
        r.lab:=val; r.stage:='lobby'; r.trial:='base';
      elsif op='open' and r.stage='lobby' then r.stage:='vote';
      elsif op='reveal' and r.stage='vote' and exists(select from public.gu_seats where room=rid and initial is not null) then r.stage:='reveal';
      elsif op='test' and r.stage in ('reveal','test') and val in ('control','split') then r.stage:='test'; r.trial:=val;
      elsif op='revote' and r.stage='test' and r.trial='split' then r.stage:='revote';
      elsif op='finish' and r.stage='revote' and exists(select from public.gu_seats where room=rid and revised is not null) then r.stage:='results';
      else return '{"error":"invalid"}';
      end if;
      update public.gu_rooms set stage=r.stage, revision=r.revision+1, round_no=r.round_no, lab=r.lab, trial=r.trial
        where id=rid returning * into r;
    end if;
  end if;
  -- Results use only complete pairs, so absence never looks like a change.
  select count(*),
    count(*) filter(where initial='a' and (r.stage<>'results' or revised is not null)),
    count(*) filter(where initial='b' and (r.stage<>'results' or revised is not null)),
    count(*) filter(where revised='a'),count(*) filter(where revised='b')
    into n,a1,b1,a2,b2 from public.gu_seats where room=rid;
  return jsonb_build_object('stage',r.stage,'revision',r.revision,'lab',r.lab,'trial',r.trial,
    'round',r.round_no,'host',host,'seats',n,'expires',r.expires,'first',s.initial,'second',s.revised,
    'received',case when r.stage in ('revote','results') then a2+b2 else a1+b1 end,
    'before',case when r.stage not in ('lobby','vote') then jsonb_build_array(a1,b1) end,
    'after',case when r.stage='results' then jsonb_build_array(a2,b2) end,
    'switched',case when r.stage='results' then (select count(*) from public.gu_seats where room=rid and initial<>revised) end);
end
$$;
revoke all on function public.gu_class(text,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.gu_class(text,text,text,integer,text) to service_role;
