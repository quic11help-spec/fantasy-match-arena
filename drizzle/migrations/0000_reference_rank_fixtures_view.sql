create or replace view public.reference_rank_fixtures as
select
  c.id,
  c.match_key,
  coalesce(c.match->'a'->>'code','?') || ' vs ' || coalesce(c.match->'b'->>'code','?') as label,
  coalesce(c.match->>'day','') as day,
  c.private_owner_id,
  c.finalized_at,
  c.created_at,
  (
    select array_agg(distinct (r->>'rank')::int order by (r->>'rank')::int)
    from jsonb_array_elements(c.final_snapshot->'referenceResults') r
    where coalesce(r->>'rank','') ~ '^[123]$'
  ) as ranks
from public.match_contests c
where c.private_testing = true
  and c.finalized_at is not null
  and c.match_key is not null
  and c.match_key not like '%:%';

revoke all on public.reference_rank_fixtures from public, anon, authenticated;
grant select on public.reference_rank_fixtures to service_role;