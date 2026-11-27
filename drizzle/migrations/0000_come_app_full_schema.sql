CREATE TYPE public.app_role AS ENUM ('admin','user');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone text NOT NULL UNIQUE,
  balance numeric NOT NULL DEFAULT 0,
  withdrawable numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  username text,
  short_id bigserial UNIQUE,
  user_code text,
  bank_details jsonb,
  bank_set_at timestamptz
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
GRANT USAGE ON SEQUENCE public.profiles_short_id_seq TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "own profile or admin" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.app_settings (
  id integer PRIMARY KEY DEFAULT 1,
  banners_on boolean NOT NULL DEFAULT true,
  live_board jsonb NOT NULL DEFAULT '{}'::jsonb,
  match_megas jsonb NOT NULL DEFAULT '{}'::jsonb,
  pay_phone text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  upi_ids text[] NOT NULL DEFAULT '{}',
  usdt_addresses jsonb NOT NULL DEFAULT '{}'::jsonb
);
GRANT SELECT ON public.app_settings TO anon, authenticated;
GRANT UPDATE ON public.app_settings TO authenticated;
GRANT ALL ON public.app_settings TO service_role;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read settings" ON public.app_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin updates settings" ON public.app_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.fantasy_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  match_key text NOT NULL,
  provider_id text NOT NULL,
  match jsonb NOT NULL,
  entry jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.fantasy_teams (user_id, match_key);
GRANT SELECT ON public.fantasy_teams TO authenticated;
GRANT ALL ON public.fantasy_teams TO service_role;
ALTER TABLE public.fantasy_teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own teams" ON public.fantasy_teams FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.login_otps (
  phone text PRIMARY KEY,
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0
);
GRANT ALL ON public.login_otps TO service_role;
ALTER TABLE public.login_otps ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.match_contests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_key text NOT NULL,
  provider_id text,
  match jsonb NOT NULL,
  title text NOT NULL DEFAULT '',
  prize text NOT NULL DEFAULT '',
  entry_fee numeric NOT NULL DEFAULT 0,
  total_spots integer NOT NULL DEFAULT 0,
  entries jsonb NOT NULL DEFAULT '[]'::jsonb,
  private_testing boolean NOT NULL DEFAULT false,
  final_snapshot jsonb,
  finalized_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  private_owner_id uuid,
  payout_config jsonb,
  settlement_pending boolean NOT NULL DEFAULT false,
  contest_slug text
);
CREATE INDEX ON public.match_contests (match_key);
CREATE INDEX ON public.match_contests (provider_id);
CREATE UNIQUE INDEX match_contests_open_slug_uniq ON public.match_contests (match_key, contest_slug) WHERE contest_slug IS NOT NULL AND private_testing = false AND finalized_at IS NULL;
GRANT SELECT, INSERT, UPDATE ON public.match_contests TO authenticated;
GRANT ALL ON public.match_contests TO service_role;
ALTER TABLE public.match_contests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read contests" ON public.match_contests FOR SELECT TO authenticated
  USING (NOT private_testing OR private_owner_id = auth.uid() OR public.has_role(auth.uid(),'admin')
         OR entries @> jsonb_build_array(jsonb_build_object('userId', auth.uid()::text)));
CREATE POLICY "admin writes contests" ON public.match_contests FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin updates contests" ON public.match_contests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at := clock_timestamp(); RETURN NEW; END $$;
CREATE TRIGGER match_contests_touch BEFORE UPDATE ON public.match_contests
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.contest_entry_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  contest_id uuid NOT NULL,
  team_id uuid NOT NULL,
  amount numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (contest_id, team_id)
);
GRANT SELECT ON public.contest_entry_receipts TO authenticated;
GRANT ALL ON public.contest_entry_receipts TO service_role;
ALTER TABLE public.contest_entry_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own receipts" ON public.contest_entry_receipts FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.match_posters (
  pair text NOT NULL,
  start_ms bigint NOT NULL,
  url text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (pair, start_ms)
);
GRANT SELECT ON public.match_posters TO authenticated;
GRANT ALL ON public.match_posters TO service_role;
ALTER TABLE public.match_posters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read posters" ON public.match_posters FOR SELECT TO authenticated USING (true);

CREATE TABLE public.match_wins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  match jsonb NOT NULL,
  amount numeric NOT NULL,
  teams integer NOT NULL DEFAULT 1,
  contests integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.match_wins TO authenticated;
GRANT ALL ON public.match_wins TO service_role;
ALTER TABLE public.match_wins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own wins" ON public.match_wins FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.provider_cache (
  key text PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.provider_cache TO service_role;
ALTER TABLE public.provider_cache ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL,
  amount numeric NOT NULL,
  method text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  details jsonb
);
CREATE INDEX ON public.transactions (user_id, created_at DESC);
GRANT SELECT ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own tx" ON public.transactions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.withdrawal_notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  amount numeric NOT NULL,
  review_by timestamptz,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.withdrawal_notices TO authenticated;
GRANT ALL ON public.withdrawal_notices TO service_role;
ALTER TABLE public.withdrawal_notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own notices" ON public.withdrawal_notices FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.gen_user_code() RETURNS text LANGUAGE sql VOLATILE AS $$
  SELECT upper(substr(md5(gen_random_uuid()::text), 1, 6))
$$;

CREATE OR REPLACE FUNCTION public.join_paid_contest(_contest uuid, _team uuid)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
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

CREATE OR REPLACE FUNCTION public.request_withdraw(_user uuid, _amount numeric, _details jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.profiles;
BEGIN
  IF _amount <= 0 THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT * INTO p FROM profiles WHERE id = _user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account unavailable'; END IF;
  IF p.withdrawable < _amount OR p.balance < _amount THEN RAISE EXCEPTION 'Insufficient withdrawable balance'; END IF;
  UPDATE profiles SET balance = balance - _amount, withdrawable = withdrawable - _amount WHERE id = _user;
  INSERT INTO transactions (user_id, kind, amount, method, status, details)
    VALUES (_user, 'withdraw', _amount, 'bank', 'pending', _details);
END $$;

CREATE OR REPLACE FUNCTION public.admin_decide_tx(_id uuid, _approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.transactions;
BEGIN
  SELECT * INTO t FROM transactions WHERE id = _id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Request not found'; END IF;
  IF t.status <> 'pending' THEN RAISE EXCEPTION 'Already decided'; END IF;
  IF t.kind = 'deposit' AND _approve THEN
    UPDATE profiles SET balance = balance + t.amount WHERE id = t.user_id;
  ELSIF t.kind = 'withdraw' AND NOT _approve THEN
    UPDATE profiles SET balance = balance + t.amount, withdrawable = withdrawable + t.amount WHERE id = t.user_id;
  END IF;
  UPDATE transactions SET status = CASE WHEN _approve THEN 'approved' ELSE 'rejected' END WHERE id = _id;
END $$;

CREATE OR REPLACE FUNCTION public.admin_add_funds(_short_id bigint, _kind text, _amount numeric)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.profiles;
BEGIN
  IF _amount <= 0 THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT * INTO p FROM profiles WHERE short_id = _short_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'User not found'; END IF;
  UPDATE profiles SET balance = balance + _amount,
    withdrawable = withdrawable + CASE WHEN _kind = 'winning' THEN _amount ELSE 0 END
  WHERE id = p.id;
  INSERT INTO transactions (user_id, kind, amount, method, status)
    VALUES (p.id, CASE WHEN _kind = 'winning' THEN 'winning' ELSE 'deposit' END, _amount, 'admin', 'approved');
  RETURN coalesce(p.username, 'User' || p.short_id);
END $$;

CREATE OR REPLACE FUNCTION public.system_credit_match_winning(_user uuid, _match jsonb, _amount numeric, _teams integer, _contests integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE prev public.match_wins; key text; delta numeric; found_prev boolean;
BEGIN
  IF _amount < 0 THEN RAISE EXCEPTION 'Invalid amount'; END IF;
  key := coalesce(_match->>'providerId', _match->>'id');
  SELECT * INTO prev FROM match_wins WHERE user_id = _user
    AND coalesce(match->>'providerId', match->>'id') = key FOR UPDATE;
  found_prev := FOUND;
  delta := _amount - coalesce(prev.amount, 0);
  IF found_prev THEN
    UPDATE match_wins SET amount = _amount, teams = _teams, contests = _contests, match = _match WHERE id = prev.id;
  ELSIF _amount > 0 THEN
    INSERT INTO match_wins (user_id, match, amount, teams, contests) VALUES (_user, _match, _amount, _teams, _contests);
  END IF;
  IF delta <> 0 THEN
    UPDATE profiles SET balance = GREATEST(0, balance + delta), withdrawable = GREATEST(0, withdrawable + delta) WHERE id = _user;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.admin_credit_calculated_match(_actor uuid, _short_id bigint, _match jsonb, _amount numeric, _teams integer, _contests integer)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.profiles;
BEGIN
  SELECT * INTO p FROM profiles WHERE short_id = _short_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'User not found'; END IF;
  PERFORM public.system_credit_match_winning(p.id, _match, _amount, _teams, _contests);
  RETURN coalesce(p.username, 'User' || p.short_id);
END $$;

CREATE OR REPLACE FUNCTION public.admin_award_match(_short_id bigint, _match jsonb, _amount numeric, _teams integer, _contests integer)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.profiles;
BEGIN
  IF _amount <= 0 THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT * INTO p FROM profiles WHERE short_id = _short_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'User not found'; END IF;
  INSERT INTO match_wins (user_id, match, amount, teams, contests) VALUES (p.id, _match, _amount, _teams, _contests);
  UPDATE profiles SET balance = balance + _amount, withdrawable = withdrawable + _amount WHERE id = p.id;
  RETURN coalesce(p.username, 'User' || p.short_id);
END $$;

CREATE OR REPLACE FUNCTION public.reconcile_frozen_match(_provider text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record; m jsonb;
BEGIN
  SELECT match INTO m FROM match_contests WHERE provider_id = _provider AND finalized_at IS NOT NULL LIMIT 1;
  IF m IS NULL THEN RETURN; END IF;
  m := m || jsonb_build_object('providerId', _provider);
  FOR r IN
    SELECT (e->>'userId')::uuid AS uid, sum((res->>'payout')::numeric) AS amt,
           count(DISTINCT e->>'id') AS teams, count(DISTINCT c.id) AS contests
    FROM match_contests c
    CROSS JOIN LATERAL jsonb_array_elements(coalesce(c.final_snapshot->'results','[]'::jsonb)) res
    JOIN LATERAL jsonb_array_elements(c.entries) e ON e->>'id' = res->>'entryId'
    WHERE c.provider_id = _provider AND c.finalized_at IS NOT NULL
      AND e->>'userId' ~ '^[0-9a-f-]{36}$'
      AND EXISTS (SELECT 1 FROM profiles WHERE id = (e->>'userId')::uuid)
    GROUP BY 1
  LOOP
    PERFORM public.system_credit_match_winning(r.uid, m, coalesce(r.amt,0), r.teams::int, r.contests::int);
  END LOOP;
  UPDATE match_contests SET settlement_pending = false WHERE provider_id = _provider AND finalized_at IS NOT NULL;
END $$;

CREATE OR REPLACE FUNCTION public.save_contest_distributions(_updates jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE u jsonb; n int;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
  FOR u IN SELECT * FROM jsonb_array_elements(_updates) LOOP
    UPDATE match_contests SET
      payout_config = u->'config',
      prize = u->>'prize',
      total_spots = (u->>'totalSpots')::int,
      final_snapshot = coalesce(final_snapshot,'{}'::jsonb) || jsonb_build_object('results', u->'results')
    WHERE id = (u->>'id')::uuid AND updated_at = (u->>'expectedUpdatedAt')::timestamptz;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n = 0 THEN RAISE EXCEPTION 'Contest changed. Refresh and try again.'; END IF;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.my_withdrawal_notices() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'transaction_id', n.transaction_id, 'title', n.title,
    'body', n.body, 'amount', n.amount, 'review_by', n.review_by, 'created_at', n.created_at, 'status', t.status)
    ORDER BY n.created_at DESC), '[]'::jsonb)
  FROM withdrawal_notices n JOIN transactions t ON t.id = n.transaction_id
  WHERE n.user_id = auth.uid()
$$;

CREATE OR REPLACE FUNCTION public.withdrawal_notice_targets(_phone text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'amount', t.amount, 'status', t.status,
      'created_at', t.created_at, 'username', coalesce(p.username, 'User' || p.short_id)) ORDER BY t.created_at DESC), '[]'::jsonb)
    FROM transactions t JOIN profiles p ON p.id = t.user_id
    WHERE p.phone = _phone AND t.kind = 'withdraw');
END $$;

CREATE OR REPLACE FUNCTION public.send_withdrawal_notice(_transaction_id uuid, _title text, _body text, _review_by timestamptz DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.transactions; nid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
  SELECT * INTO t FROM transactions WHERE id = _transaction_id AND kind = 'withdraw';
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawal not found'; END IF;
  INSERT INTO withdrawal_notices (transaction_id, user_id, title, body, amount, review_by, created_by)
    VALUES (t.id, t.user_id, left(_title,80), left(_body,500), t.amount, _review_by, auth.uid()) RETURNING id INTO nid;
  RETURN nid;
END $$;

REVOKE EXECUTE ON FUNCTION public.request_withdraw(uuid,numeric,jsonb), public.admin_decide_tx(uuid,boolean),
  public.admin_add_funds(bigint,text,numeric), public.system_credit_match_winning(uuid,jsonb,numeric,integer,integer),
  public.admin_credit_calculated_match(uuid,bigint,jsonb,numeric,integer,integer), public.admin_award_match(bigint,jsonb,numeric,integer,integer),
  public.reconcile_frozen_match(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_withdraw(uuid,numeric,jsonb), public.admin_decide_tx(uuid,boolean),
  public.admin_add_funds(bigint,text,numeric), public.system_credit_match_winning(uuid,jsonb,numeric,integer,integer),
  public.admin_credit_calculated_match(uuid,bigint,jsonb,numeric,integer,integer), public.admin_award_match(bigint,jsonb,numeric,integer,integer),
  public.reconcile_frozen_match(text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.join_paid_contest(uuid,uuid), public.save_contest_distributions(jsonb),
  public.my_withdrawal_notices(), public.withdrawal_notice_targets(text), public.send_withdrawal_notice(uuid,text,text,timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_paid_contest(uuid,uuid), public.save_contest_distributions(jsonb),
  public.my_withdrawal_notices(), public.withdrawal_notice_targets(text), public.send_withdrawal_notice(uuid,text,text,timestamptz),
  public.has_role(uuid,public.app_role) TO authenticated, service_role;

CREATE POLICY "kyc upload own" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'kyc' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "kyc read own or admin" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'kyc' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(),'admin')));

CREATE TABLE public.prediction_markets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  category text NOT NULL DEFAULT 'cricket',
  lock_at timestamptz NOT NULL,
  yes_pct numeric NOT NULL,
  yes_odds numeric NOT NULL,
  no_odds numeric NOT NULL,
  status text NOT NULL DEFAULT 'open',
  result text,
  created_at timestamptz NOT NULL DEFAULT now(),
  options jsonb,
  tour text,
  kind text NOT NULL DEFAULT 'yesno'
);
CREATE UNIQUE INDEX prediction_markets_question_lock_uniq ON public.prediction_markets (question, lock_at);
GRANT SELECT, INSERT ON public.prediction_markets TO authenticated;
GRANT ALL ON public.prediction_markets TO service_role;
ALTER TABLE public.prediction_markets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read markets" ON public.prediction_markets FOR SELECT TO authenticated USING (true);
CREATE POLICY "admins add markets" ON public.prediction_markets FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.prediction_bets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  market_id uuid NOT NULL REFERENCES public.prediction_markets(id) ON DELETE CASCADE,
  side text NOT NULL CONSTRAINT prediction_bets_side_check CHECK (side ~ '^(yes|no|o[1-9])$'),
  amount numeric NOT NULL CHECK (amount > 0),
  odds numeric NOT NULL,
  payout numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.prediction_bets TO authenticated;
GRANT ALL ON public.prediction_bets TO service_role;
ALTER TABLE public.prediction_bets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own bets" ON public.prediction_bets FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.place_prediction(_market uuid, _side text, _amount numeric)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  IF NOT FOUND OR coalesce(p.balance,0) < _amount THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
  deposit := p.balance - p.withdrawable;
  UPDATE profiles SET balance = balance - _amount,
    withdrawable = withdrawable - GREATEST(0, _amount - deposit) WHERE id = auth.uid();
  INSERT INTO prediction_bets (user_id, market_id, side, amount, odds) VALUES (auth.uid(), _market, _side, _amount, o) RETURNING id INTO bid;
  RETURN bid;
END $$;
REVOKE ALL ON FUNCTION public.place_prediction(uuid,text,numeric) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.place_prediction(uuid,text,numeric) TO authenticated;

CREATE OR REPLACE FUNCTION public.settle_prediction(_market uuid, _result text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b prediction_bets; n int := 0; win numeric; m prediction_markets;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admins only'; END IF;
  SELECT * INTO m FROM prediction_markets WHERE id=_market;
  IF NOT FOUND THEN RAISE EXCEPTION 'Prediction unavailable'; END IF;
  IF m.options IS NOT NULL AND jsonb_array_length(m.options) > 0 THEN
    IF _result <> 'void' AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(m.options) x WHERE x->>'key' = _result) THEN RAISE EXCEPTION 'Result must be one of the options or void'; END IF;
  ELSIF _result NOT IN ('yes','no','void') THEN RAISE EXCEPTION 'Result must be yes, no or void'; END IF;
  UPDATE prediction_markets SET status='settled', result=_result WHERE id=_market AND status <> 'settled';
  IF NOT FOUND THEN RAISE EXCEPTION 'Already settled'; END IF;
  FOR b IN SELECT * FROM prediction_bets WHERE market_id=_market AND status='open' FOR UPDATE LOOP
    IF _result = 'void' THEN win := b.amount;
    ELSIF b.side = _result THEN win := round(b.amount * b.odds, 2);
    ELSE win := 0; END IF;
    UPDATE prediction_bets SET status = CASE WHEN win > 0 THEN 'won' ELSE 'lost' END, payout = win WHERE id=b.id;
    IF win > 0 THEN
      UPDATE profiles SET balance = balance + win, withdrawable = withdrawable + win WHERE id=b.user_id;
      INSERT INTO transactions (user_id, kind, amount, method, status, details)
        VALUES (b.user_id, 'winning', win, 'prediction', 'approved', jsonb_build_object('bet', b.id, 'market', _market));
      n := n + 1;
    END IF;
  END LOOP;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.settle_prediction(uuid,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.settle_prediction(uuid,text) TO authenticated;

CREATE TABLE public.casino_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  game text NOT NULL,
  bet numeric NOT NULL,
  status text NOT NULL DEFAULT 'settled',
  mines int[],
  opened int[] NOT NULL DEFAULT '{}',
  result jsonb,
  multiplier numeric NOT NULL DEFAULT 0,
  payout numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz
);
CREATE INDEX ON public.casino_rounds (user_id, created_at DESC);
GRANT ALL ON public.casino_rounds TO service_role;
ALTER TABLE public.casino_rounds ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.casino_debit(_uid uuid, _bet numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE p public.profiles; deposit numeric;
BEGIN
  IF _bet IS NULL OR _bet < 1 OR _bet > 1000000 OR _bet <> round(_bet, 2) THEN RAISE EXCEPTION 'Invalid bet'; END IF;
  SELECT * INTO p FROM profiles WHERE id = _uid FOR UPDATE;
  IF NOT FOUND OR p.balance < _bet THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
  deposit := p.balance - p.withdrawable;
  UPDATE profiles SET balance = balance - _bet,
    withdrawable = withdrawable - GREATEST(0, _bet - deposit) WHERE id = _uid;
END $$;
REVOKE ALL ON FUNCTION public.casino_debit(uuid, numeric) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.casino_credit(_uid uuid, _amount numeric)
 RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE b numeric;
BEGIN
  IF _amount > 0 THEN
    UPDATE profiles SET balance = balance + _amount, withdrawable = withdrawable + _amount WHERE id = _uid;
  END IF;
  SELECT balance INTO b FROM profiles WHERE id = _uid;
  RETURN b;
END $$;
REVOKE ALL ON FUNCTION public.casino_credit(uuid, numeric) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.casino_play(_mode text, _bet numeric, _pick text DEFAULT NULL, _target int DEFAULT 50)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); mult numeric := 0; res jsonb; win numeric; bal numeric;
  syms text[] := ARRAY['💎','🔔','🍒','7️⃣','⭐','🍋']; r text[]; wheel numeric[] := ARRAY[0,1.5,0,2,0,1.2,0,3,0,1.5,0,5];
  idx int; roll numeric; d1 int; d2 int; s int; a int; b int; jk int; side text; seq jsonb; c int; i int;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  PERFORM casino_debit(uid, _bet);
  IF _mode = 'dice' THEN
    IF _target < 5 OR _target > 95 THEN RAISE EXCEPTION 'Invalid target'; END IF;
    roll := floor(random() * 10000) / 100;
    IF roll < _target THEN mult := floor(97.0 / _target * 100) / 100; END IF;
    res := jsonb_build_object('roll', roll, 'target', _target);
  ELSIF _mode = 'wheel' THEN
    idx := floor(random() * 12)::int; mult := wheel[idx + 1];
    res := jsonb_build_object('index', idx);
  ELSIF _mode = 'slots' THEN
    r := ARRAY[syms[1 + floor(random()*6)::int], syms[1 + floor(random()*6)::int], syms[1 + floor(random()*6)::int]];
    IF r[1] = r[2] AND r[2] = r[3] THEN
      mult := CASE r[1] WHEN '💎' THEN 20 WHEN '7️⃣' THEN 15 WHEN '⭐' THEN 10 WHEN '🔔' THEN 6 WHEN '🍒' THEN 4 ELSE 3 END;
    ELSIF r[1] = r[2] OR r[2] = r[3] OR r[1] = r[3] THEN mult := 1.5; END IF;
    res := jsonb_build_object('reels', to_jsonb(r));
  ELSIF _mode = 'updown' THEN
    IF _pick NOT IN ('down','seven','up') THEN RAISE EXCEPTION 'Invalid pick'; END IF;
    d1 := 1 + floor(random()*6)::int; d2 := 1 + floor(random()*6)::int; s := d1 + d2;
    IF s = 7 THEN mult := CASE WHEN _pick = 'seven' THEN 5 ELSE 0 END;
    ELSIF (CASE WHEN s > 7 THEN 'up' ELSE 'down' END) = _pick THEN mult := 2; END IF;
    res := jsonb_build_object('dice', jsonb_build_array(d1, d2));
  ELSIF _mode = 'dragontiger' THEN
    IF _pick NOT IN ('dragon','tie','tiger') THEN RAISE EXCEPTION 'Invalid pick'; END IF;
    a := floor(random()*52)::int; b := floor(random()*52)::int;
    side := CASE WHEN a % 13 = b % 13 THEN 'tie' WHEN a % 13 > b % 13 THEN 'dragon' ELSE 'tiger' END;
    mult := CASE WHEN side = _pick THEN (CASE WHEN _pick = 'tie' THEN 8 ELSE 2 END) WHEN side = 'tie' THEN 0.5 ELSE 0 END;
    res := jsonb_build_object('cards', jsonb_build_array(a, b), 'winner', side);
  ELSIF _mode = 'andarbahar' THEN
    IF _pick NOT IN ('andar','bahar') THEN RAISE EXCEPTION 'Invalid pick'; END IF;
    jk := floor(random()*52)::int; seq := jsonb_build_array(jk); side := 'andar';
    FOR i IN 1..40 LOOP
      c := floor(random()*52)::int; seq := seq || to_jsonb(c);
      EXIT WHEN c % 13 = jk % 13;
      side := CASE WHEN side = 'andar' THEN 'bahar' ELSE 'andar' END;
    END LOOP;
    IF side = _pick THEN mult := 1.9; END IF;
    res := jsonb_build_object('cards', seq, 'winner', side);
  ELSE RAISE EXCEPTION 'Unknown game'; END IF;
  win := floor(_bet * mult);
  bal := casino_credit(uid, win);
  INSERT INTO casino_rounds (user_id, game, bet, result, multiplier, payout, settled_at)
    VALUES (uid, _mode, _bet, res, mult, win, now());
  RETURN res || jsonb_build_object('multiplier', mult, 'win', win, 'balance', bal);
END $$;

CREATE OR REPLACE FUNCTION public.casino_mines_multiplier(_safe int, _mines int)
 RETURNS numeric LANGUAGE plpgsql IMMUTABLE SET search_path TO 'public' AS $$
DECLARE m numeric := 1; i int;
BEGIN
  FOR i IN 0.._safe-1 LOOP m := m * (25 - i)::numeric / (25 - _mines - i); END LOOP;
  RETURN floor(m * 0.99 * 100 + 0.000000001) / 100;
END $$;

CREATE OR REPLACE FUNCTION public.casino_mines_start(_bet numeric, _count int DEFAULT 3)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); m int[]; rid uuid; bal numeric;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  IF _count < 1 OR _count > 24 THEN RAISE EXCEPTION 'Invalid mine count'; END IF;
  UPDATE casino_rounds SET status = 'settled', settled_at = now() WHERE user_id = uid AND status = 'active';
  PERFORM casino_debit(uid, _bet);
  SELECT array_agg(t) INTO m FROM (SELECT t FROM generate_series(0,24) t ORDER BY random() LIMIT _count) x;
  INSERT INTO casino_rounds (user_id, game, bet, status, mines) VALUES (uid, 'mines', _bet, 'active', m) RETURNING id INTO rid;
  SELECT balance INTO bal FROM profiles WHERE id = uid;
  RETURN jsonb_build_object('round', rid, 'balance', bal);
END $$;

CREATE OR REPLACE FUNCTION public.casino_mines_cash(_round uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE r public.casino_rounds; mult numeric; win numeric; bal numeric;
BEGIN
  SELECT * INTO r FROM casino_rounds WHERE id = _round AND user_id = auth.uid() AND status = 'active' AND game = 'mines' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Round not active'; END IF;
  IF cardinality(r.opened) = 0 THEN RAISE EXCEPTION 'Open a tile first'; END IF;
  mult := casino_mines_multiplier(cardinality(r.opened), cardinality(r.mines)); win := floor(r.bet * mult * 100) / 100;
  UPDATE casino_rounds SET status = 'settled', multiplier = mult, payout = win, settled_at = now() WHERE id = _round;
  bal := casino_credit(auth.uid(), win);
  RETURN jsonb_build_object('win', win, 'multiplier', mult, 'balance', bal, 'mines', to_jsonb(r.mines));
END $$;

CREATE OR REPLACE FUNCTION public.casino_mines_open(_round uuid, _tile int)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE r public.casino_rounds; n int;
BEGIN
  SELECT * INTO r FROM casino_rounds WHERE id = _round AND user_id = auth.uid() AND status = 'active' AND game = 'mines' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Round not active'; END IF;
  IF _tile < 0 OR _tile > 24 OR _tile = ANY(r.opened) THEN RAISE EXCEPTION 'Invalid tile'; END IF;
  IF _tile = ANY(r.mines) THEN
    UPDATE casino_rounds SET status = 'settled', opened = opened || _tile, settled_at = now() WHERE id = _round;
    RETURN jsonb_build_object('boom', true, 'mines', to_jsonb(r.mines));
  END IF;
  UPDATE casino_rounds SET opened = opened || _tile WHERE id = _round;
  n := cardinality(r.opened) + 1;
  IF n = 25 - cardinality(r.mines) THEN
    RETURN jsonb_build_object('boom', false, 'cashed', true) || casino_mines_cash(_round);
  END IF;
  RETURN jsonb_build_object('boom', false, 'multiplier', casino_mines_multiplier(n, cardinality(r.mines)));
END $$;

REVOKE ALL ON FUNCTION public.casino_play(text, numeric, text, int), public.casino_mines_start(numeric, int), public.casino_mines_open(uuid, int), public.casino_mines_cash(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.casino_play(text, numeric, text, int), public.casino_mines_start(numeric, int), public.casino_mines_open(uuid, int), public.casino_mines_cash(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.casino_dice(_bet numeric, _target numeric, _over boolean)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); roll numeric; chance numeric; mult numeric := 0; m numeric; win numeric; bal numeric; res jsonb;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  IF _target IS NULL OR _target < 2 OR _target > 98 OR _target <> round(_target, 2) THEN RAISE EXCEPTION 'Invalid target'; END IF;
  PERFORM casino_debit(uid, _bet);
  chance := CASE WHEN _over THEN 100 - _target ELSE _target END;
  m := floor(99 / chance * 10000) / 10000;
  roll := floor(random() * 10001) / 100;
  IF (_over AND roll > _target) OR (NOT _over AND roll < _target) THEN mult := m; END IF;
  win := floor(_bet * mult * 100) / 100;
  bal := casino_credit(uid, win);
  res := jsonb_build_object('roll', roll, 'target', _target, 'over', _over);
  INSERT INTO casino_rounds (user_id, game, bet, result, multiplier, payout, settled_at) VALUES (uid, 'dice', _bet, res, mult, win, now());
  RETURN res || jsonb_build_object('multiplier', mult, 'win', win, 'balance', bal);
END $$;

CREATE OR REPLACE FUNCTION public.casino_my_rounds(_game text DEFAULT NULL)
 RETURNS TABLE (id uuid, game text, bet numeric, multiplier numeric, payout numeric, created_at timestamptz)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT id, game, bet, multiplier, payout, created_at FROM casino_rounds
  WHERE user_id = auth.uid() AND status = 'settled' AND (_game IS NULL OR game = _game)
  ORDER BY created_at DESC LIMIT 30
$$;

REVOKE ALL ON FUNCTION public.casino_dice(numeric, numeric, boolean), public.casino_my_rounds(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.casino_dice(numeric, numeric, boolean), public.casino_my_rounds(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.casino_limbo(_bet numeric, _target numeric)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); r numeric; crash numeric; mult numeric := 0; win numeric; bal numeric; res jsonb;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  IF _target IS NULL OR _target < 1.01 OR _target > 1000000 OR _target <> round(_target, 2) THEN RAISE EXCEPTION 'Invalid target'; END IF;
  PERFORM casino_debit(uid, _bet);
  r := LEAST(random(), 0.999999);
  crash := GREATEST(1, floor(0.99 / (1 - r) * 100) / 100);
  IF crash >= _target THEN mult := _target; END IF;
  win := floor(_bet * mult * 100) / 100;
  bal := casino_credit(uid, win);
  res := jsonb_build_object('result', crash, 'target', _target);
  INSERT INTO casino_rounds (user_id, game, bet, result, multiplier, payout, settled_at) VALUES (uid, 'limbo', _bet, res, mult, win, now());
  RETURN res || jsonb_build_object('multiplier', mult, 'win', win, 'balance', bal);
END $$;

CREATE OR REPLACE FUNCTION public.casino_wheel_segments(_risk text)
 RETURNS numeric[] LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE _risk
    WHEN 'low' THEN ARRAY[1.5,1.2,1.2,1.2,0,1.2,1.2,1.2,1.2,0, 1.5,1.2,1.2,1.2,0,1.2,1.2,1.2,1.2,0, 1.5,1.2,1.2,1.2,0,1.2,1.2,1.2,1.2,0]::numeric[]
    WHEN 'medium' THEN ARRAY[0,1.5,0,2,0,1.5,0,2,0,3, 0,1.5,0,2,0,1.5,0,2,0,4, 0,1.5,0,2,0,1.5,0,2,0,1.7]::numeric[]
    WHEN 'high' THEN ARRAY[0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0,0,29.7]::numeric[]
  END
$$;

CREATE OR REPLACE FUNCTION public.casino_wheel(_bet numeric, _risk text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); seg numeric[]; idx int; mult numeric; win numeric; bal numeric; res jsonb;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  seg := casino_wheel_segments(_risk);
  IF seg IS NULL THEN RAISE EXCEPTION 'Invalid difficulty'; END IF;
  PERFORM casino_debit(uid, _bet);
  idx := floor(random() * 30)::int; mult := seg[idx + 1];
  win := floor(_bet * mult * 100) / 100;
  bal := casino_credit(uid, win);
  res := jsonb_build_object('index', idx, 'risk', _risk);
  INSERT INTO casino_rounds (user_id, game, bet, result, multiplier, payout, settled_at) VALUES (uid, 'wheel', _bet, res, mult, win, now());
  RETURN res || jsonb_build_object('multiplier', mult, 'win', win, 'balance', bal);
END $$;

REVOKE ALL ON FUNCTION public.casino_limbo(numeric, numeric), public.casino_wheel(numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.casino_limbo(numeric, numeric), public.casino_wheel(numeric, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.casino_chicken_hazards(_d text)
 RETURNS int LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE _d WHEN 'easy' THEN 1 WHEN 'medium' THEN 3 WHEN 'hard' THEN 5 WHEN 'daredevil' THEN 10 END
$$;

CREATE OR REPLACE FUNCTION public.casino_chicken_multiplier(_steps int, _hz int)
 RETURNS numeric LANGUAGE plpgsql IMMUTABLE SET search_path TO 'public' AS $$
DECLARE m numeric := 1; i int;
BEGIN
  FOR i IN 0.._steps-1 LOOP m := m * (20 - i)::numeric / (20 - _hz - i); END LOOP;
  RETURN floor(m * 0.98 * 100 + 0.000000001) / 100;
END $$;

CREATE OR REPLACE FUNCTION public.casino_chicken_start(_bet numeric, _difficulty text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); hz int := casino_chicken_hazards(_difficulty); rid uuid; bal numeric;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  IF hz IS NULL THEN RAISE EXCEPTION 'Invalid difficulty'; END IF;
  UPDATE casino_rounds SET status = 'settled', settled_at = now() WHERE user_id = uid AND status = 'active';
  PERFORM casino_debit(uid, _bet);
  INSERT INTO casino_rounds (user_id, game, bet, status, mines, opened, result)
    VALUES (uid, 'chicken', _bet, 'active', ARRAY[hz], '{}', jsonb_build_object('difficulty', _difficulty))
    RETURNING id INTO rid;
  SELECT balance INTO bal FROM profiles WHERE id = uid;
  RETURN jsonb_build_object('round', rid, 'balance', bal);
END $$;

CREATE OR REPLACE FUNCTION public.casino_chicken_cash(_round uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE r public.casino_rounds; mult numeric; win numeric; bal numeric;
BEGIN
  SELECT * INTO r FROM casino_rounds WHERE id = _round AND user_id = auth.uid() AND status = 'active' AND game = 'chicken' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Round not active'; END IF;
  IF cardinality(r.opened) = 0 THEN RAISE EXCEPTION 'Take a step first'; END IF;
  mult := casino_chicken_multiplier(cardinality(r.opened), r.mines[1]); win := floor(r.bet * mult * 100) / 100;
  UPDATE casino_rounds SET status = 'settled', multiplier = mult, payout = win, settled_at = now() WHERE id = _round;
  bal := casino_credit(auth.uid(), win);
  RETURN jsonb_build_object('win', win, 'multiplier', mult, 'balance', bal);
END $$;

CREATE OR REPLACE FUNCTION public.casino_chicken_step(_round uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE r public.casino_rounds; k int; hz int;
BEGIN
  SELECT * INTO r FROM casino_rounds WHERE id = _round AND user_id = auth.uid() AND status = 'active' AND game = 'chicken' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Round not active'; END IF;
  hz := r.mines[1]; k := cardinality(r.opened);
  IF random() < hz::numeric / (20 - k) THEN
    UPDATE casino_rounds SET status = 'settled', opened = opened || k, multiplier = 0, payout = 0, settled_at = now() WHERE id = _round;
    RETURN jsonb_build_object('crash', true, 'lane', k);
  END IF;
  UPDATE casino_rounds SET opened = opened || k WHERE id = _round;
  IF k + 1 = 20 - hz THEN
    RETURN jsonb_build_object('crash', false, 'lane', k, 'cashed', true) || casino_chicken_cash(_round);
  END IF;
  RETURN jsonb_build_object('crash', false, 'lane', k, 'multiplier', casino_chicken_multiplier(k + 1, hz));
END $$;

REVOKE ALL ON FUNCTION public.casino_chicken_start(numeric, text), public.casino_chicken_step(uuid), public.casino_chicken_cash(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.casino_chicken_start(numeric, text), public.casino_chicken_step(uuid), public.casino_chicken_cash(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.casino_aviator_mult(_ms numeric)
 RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT floor(exp(0.00006 * GREATEST(_ms, 0)) * 100) / 100
$$;

CREATE OR REPLACE FUNCTION public.casino_aviator_start(_bet numeric)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); rid uuid; bal numeric; cr numeric; fly timestamptz := clock_timestamp() + interval '3 seconds';
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  UPDATE casino_rounds SET status = 'settled', multiplier = 0, payout = 0, settled_at = now() WHERE user_id = uid AND status = 'active' AND game = 'aviator';
  PERFORM casino_debit(uid, _bet);
  cr := GREATEST(1, floor((0.99 / (1 - LEAST(random(), 0.999999))) * 100) / 100);
  INSERT INTO casino_rounds (user_id, game, bet, status, mines, opened, result)
    VALUES (uid, 'aviator', _bet, 'active', '{}', '{}', jsonb_build_object('crash', cr, 'fly_at', fly))
    RETURNING id INTO rid;
  SELECT balance INTO bal FROM profiles WHERE id = uid;
  RETURN jsonb_build_object('round', rid, 'balance', bal, 'fly_in_ms', 3000);
END $$;

CREATE OR REPLACE FUNCTION public.casino_aviator_status(_round uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE r public.casino_rounds; ms numeric; cr numeric; m numeric;
BEGIN
  SELECT * INTO r FROM casino_rounds WHERE id = _round AND user_id = auth.uid() AND game = 'aviator' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Round not active'; END IF;
  cr := (r.result->>'crash')::numeric;
  ms := EXTRACT(EPOCH FROM clock_timestamp() - (r.result->>'fly_at')::timestamptz) * 1000;
  IF r.status <> 'active' THEN
    RETURN jsonb_build_object('crashed', true, 'crash', cr, 'win', r.payout, 'multiplier', r.multiplier);
  END IF;
  m := casino_aviator_mult(ms);
  IF ms > 0 AND m >= cr THEN
    UPDATE casino_rounds SET status = 'settled', multiplier = 0, payout = 0, settled_at = now() WHERE id = _round;
    RETURN jsonb_build_object('crashed', true, 'crash', cr, 'win', 0);
  END IF;
  RETURN jsonb_build_object('crashed', false, 'elapsed_ms', ms);
END $$;

CREATE OR REPLACE FUNCTION public.casino_aviator_cash(_round uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE r public.casino_rounds; ms numeric; cr numeric; m numeric; win numeric; bal numeric;
BEGIN
  SELECT * INTO r FROM casino_rounds WHERE id = _round AND user_id = auth.uid() AND status = 'active' AND game = 'aviator' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Round not active'; END IF;
  cr := (r.result->>'crash')::numeric;
  ms := EXTRACT(EPOCH FROM clock_timestamp() - (r.result->>'fly_at')::timestamptz) * 1000;
  IF ms <= 0 THEN RAISE EXCEPTION 'Plane abhi uda nahi'; END IF;
  m := casino_aviator_mult(ms);
  IF m >= cr THEN
    UPDATE casino_rounds SET status = 'settled', multiplier = 0, payout = 0, settled_at = now() WHERE id = _round;
    RETURN jsonb_build_object('crashed', true, 'crash', cr, 'win', 0);
  END IF;
  win := floor(r.bet * m * 100) / 100;
  UPDATE casino_rounds SET status = 'settled', multiplier = m, payout = win, settled_at = now() WHERE id = _round;
  bal := casino_credit(auth.uid(), win);
  RETURN jsonb_build_object('crashed', false, 'win', win, 'multiplier', m, 'balance', bal, 'crash', cr);
END $$;

REVOKE ALL ON FUNCTION public.casino_aviator_start(numeric), public.casino_aviator_status(uuid), public.casino_aviator_cash(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.casino_aviator_start(numeric), public.casino_aviator_status(uuid), public.casino_aviator_cash(uuid) TO authenticated;

CREATE TABLE public.legacy_profiles (
  old_id uuid PRIMARY KEY,
  phone text NOT NULL UNIQUE,
  balance numeric NOT NULL DEFAULT 0,
  withdrawable numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  username text,
  short_id bigint,
  user_code text,
  bank_details jsonb,
  bank_set_at timestamptz,
  claimed_by uuid,
  claimed_at timestamptz
);
GRANT ALL ON public.legacy_profiles TO service_role;
ALTER TABLE public.legacy_profiles ENABLE ROW LEVEL SECURITY;