-- Only the service role can list a verified teacher's active invitations.
-- Old sessions have no invitation here. They retain their existing expiry.
alter table public.gu_rooms add column invitation text;
create index gu_teacher_active on public.gu_rooms(teacher,expires);

-- Neither the caller nor its clock can choose a deletion cutoff or a room.
create function public.gu_expire() returns integer
language plpgsql security invoker set search_path = pg_catalog,public as $$
declare removed integer;
begin
  delete from public.gu_rooms where id in (
    select id from public.gu_rooms where expires <= statement_timestamp()
    order by expires for update skip locked
  );
  get diagnostics removed = row_count;
  return removed;
end
$$;
revoke all on function public.gu_expire() from public,anon,authenticated;
grant execute on function public.gu_expire() to service_role;

create function public.gu_dispatch(rid text, actor text, op text, ver integer, val text, invite text)
returns jsonb language plpgsql security invoker set search_path = pg_catalog,public as $$
declare result jsonb;
begin
  if op='create' then
    -- Serialize creates across server instances, including the global room cap.
    lock table public.gu_rooms in share row exclusive mode;
    if invite is not null and
      (select count(*) from public.gu_rooms where teacher=actor and expires>now())>=3
    then return '{"error":"host_limit"}'; end if;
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
  result:=public.gu_class(rid,actor,op,ver,val);
  if op='create' and result->>'host'='true' and invite is not null then
    update public.gu_rooms set invitation=invite where id=rid and teacher=actor;
  end if;
  return result;
end
$$;
revoke all on function public.gu_dispatch(text,text,text,integer,text,text) from public,anon,authenticated;
grant execute on function public.gu_dispatch(text,text,text,integer,text,text) to service_role;
