ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS suspended_at timestamptz,
  ADD COLUMN IF NOT EXISTS suspension_reason text,
  ADD COLUMN IF NOT EXISTS suspended_by uuid;

CREATE TABLE public.account_suspensions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  actor_id uuid,
  action text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT account_suspensions_action_check CHECK (action IN ('suspended', 'reactivated'))
);
GRANT SELECT ON public.account_suspensions TO authenticated;
GRANT ALL ON public.account_suspensions TO service_role;
ALTER TABLE public.account_suspensions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read account suspension history"
  ON public.account_suspensions FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX account_suspensions_user_created_idx
  ON public.account_suspensions (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.casino_debit(_uid uuid, _bet numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE p public.profiles; deposit numeric;
BEGIN
  IF _bet IS NULL OR _bet < 1 OR _bet > 1000000 OR _bet <> round(_bet, 2) THEN RAISE EXCEPTION 'Invalid bet'; END IF;
  SELECT * INTO p FROM profiles WHERE id = _uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
  IF p.suspended_at IS NOT NULL THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF p.balance < _bet THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
  deposit := p.balance - p.withdrawable;
  UPDATE profiles SET balance = balance - _bet,
    withdrawable = withdrawable - GREATEST(0, _bet - deposit) WHERE id = _uid;
END $function$;

CREATE OR REPLACE FUNCTION public.place_prediction(_market uuid, _side text, _amount numeric)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE m prediction_markets; p profiles; deposit numeric; o numeric; bid uuid; opt jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  IF _amount IS NULL OR _amount < 10 THEN RAISE EXCEPTION 'Minimum amount is ₹10'; END IF;
  IF _amount > 100000 THEN RAISE EXCEPTION 'Maximum amount is ₹1,00,000'; END IF;
  SELECT * INTO m FROM prediction_markets WHERE id = _market;
  IF NOT FOUND THEN RAISE EXCEPTION 'Prediction unavailable'; END IF;
  IF m.status <> 'open' OR m.lock_at <= now() THEN RAISE EXCEPTION 'This prediction is locked'; END IF;
  IF m.options IS NOT NULL AND jsonb_array_length(m.options) > 0 THEN
    SELECT x INTO opt FROM jsonb_array_elements(m.options) x WHERE x->>'key' = _side;
    IF opt IS NULL THEN RAISE EXCEPTION 'Pick an option'; END IF;
    o := (opt->>'odds')::numeric;
  ELSE
    IF _side NOT IN ('yes','no') THEN RAISE EXCEPTION 'Pick YES or NO'; END IF;
    o := CASE WHEN _side = 'yes' THEN m.yes_odds ELSE m.no_odds END;
  END IF;
  IF o IS NULL OR o <= 1 THEN RAISE EXCEPTION 'Prediction unavailable'; END IF;
  SELECT * INTO p FROM profiles WHERE id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
  IF p.suspended_at IS NOT NULL THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF coalesce(p.balance,0) < _amount THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
  deposit := p.balance - p.withdrawable;
  UPDATE profiles SET balance = balance - _amount,
    withdrawable = withdrawable - GREATEST(0, _amount - deposit) WHERE id = auth.uid();
  INSERT INTO prediction_bets (user_id, market_id, side, amount, odds) VALUES (auth.uid(), _market, _side, _amount, o) RETURNING id INTO bid;
  RETURN bid;
END $function$;

CREATE OR REPLACE FUNCTION public.request_withdraw(_user uuid, _amount numeric, _details jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE p public.profiles;
BEGIN
  IF _amount <= 0 THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT * INTO p FROM profiles WHERE id = _user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account unavailable'; END IF;
  IF p.suspended_at IS NOT NULL THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF p.withdrawable < _amount OR p.balance < _amount THEN RAISE EXCEPTION 'Insufficient withdrawable balance'; END IF;
  UPDATE profiles SET balance = balance - _amount, withdrawable = withdrawable - _amount WHERE id = _user;
  INSERT INTO transactions (user_id, kind, amount, method, status, details)
    VALUES (_user, 'withdraw', _amount, 'bank', 'pending', _details);
END $function$;

CREATE OR REPLACE FUNCTION public.join_paid_contest(_contest uuid, _team uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE c public.match_contests; t public.fantasy_teams; p public.profiles; rid uuid; deposit numeric; maxt int;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  SELECT * INTO c FROM match_contests WHERE id = _contest FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Contest unavailable'; END IF;
  IF c.finalized_at IS NOT NULL THEN RAISE EXCEPTION 'Contest has closed'; END IF;
  SELECT * INTO t FROM fantasy_teams WHERE id = _team AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Team not found'; END IF;
  IF t.match_key <> c.match_key THEN RAISE EXCEPTION 'This team is for a different match'; END IF;
  IF EXISTS (SELECT 1 FROM contest_entry_receipts WHERE contest_id = _contest AND team_id = _team)
     OR c.entries @> jsonb_build_array(jsonb_build_object('id', _team::text)) THEN
    RAISE EXCEPTION 'This team has already joined';
  END IF;
  IF c.total_spots > 0 AND jsonb_array_length(c.entries) >= c.total_spots THEN RAISE EXCEPTION 'Contest is full'; END IF;
  maxt := NULLIF(c.payout_config->>'maxTeams','')::int;
  IF maxt IS NOT NULL AND (SELECT count(*) FROM contest_entry_receipts WHERE contest_id = _contest AND user_id = auth.uid()) >= maxt THEN
    RAISE EXCEPTION 'You can join this contest with at most % team(s)', maxt;
  END IF;
  SELECT * INTO p FROM profiles WHERE id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account unavailable'; END IF;
  IF p.suspended_at IS NOT NULL THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF p.balance < c.entry_fee THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
  deposit := p.balance - p.withdrawable;
  UPDATE profiles SET balance = balance - c.entry_fee,
    withdrawable = withdrawable - GREATEST(0, c.entry_fee - deposit)
  WHERE id = auth.uid();
  UPDATE match_contests SET entries = entries || jsonb_build_array(t.entry) WHERE id = _contest;
  INSERT INTO contest_entry_receipts (user_id, contest_id, team_id, amount)
    VALUES (auth.uid(), _contest, _team, c.entry_fee) RETURNING id INTO rid;
  RETURN rid;
END $function$;