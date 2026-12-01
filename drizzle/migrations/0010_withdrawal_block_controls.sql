ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS withdraw_blocked_at timestamptz,
  ADD COLUMN IF NOT EXISTS withdraw_block_reason text,
  ADD COLUMN IF NOT EXISTS withdraw_reverify jsonb,
  ADD COLUMN IF NOT EXISTS withdraw_reverify_at timestamptz;

ALTER TABLE public.account_suspensions DROP CONSTRAINT IF EXISTS account_suspensions_action_check;
ALTER TABLE public.account_suspensions ADD CONSTRAINT account_suspensions_action_check
  CHECK (action IN ('suspended', 'reactivated', 'withdraw_blocked', 'withdraw_unblocked', 'withdraw_reverified'));

CREATE OR REPLACE FUNCTION public.admin_set_withdraw_block(_target uuid, _block boolean, _reason text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE actor uuid := auth.uid(); p public.profiles; clean text := btrim(coalesce(_reason, ''));
BEGIN
  IF actor IS NULL OR NOT public.has_role(actor, 'admin') THEN RAISE EXCEPTION 'Only admins can do this'; END IF;
  IF _target IS NULL OR _target = actor THEN RAISE EXCEPTION 'You cannot block your own withdrawals'; END IF;
  IF _block AND length(clean) < 3 THEN RAISE EXCEPTION 'Enter a block reason'; END IF;
  IF length(clean) > 240 THEN RAISE EXCEPTION 'Reason is too long'; END IF;
  SELECT * INTO p FROM profiles WHERE id = _target FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'User not found'; END IF;
  IF (p.withdraw_blocked_at IS NOT NULL) = _block THEN RETURN coalesce(p.username, 'User'); END IF;
  IF NOT _block AND clean = '' THEN clean := 'Withdrawals unblocked by admin'; END IF;
  UPDATE profiles SET
    withdraw_blocked_at = CASE WHEN _block THEN now() ELSE NULL END,
    withdraw_block_reason = CASE WHEN _block THEN clean ELSE NULL END,
    withdraw_reverify = NULL, withdraw_reverify_at = NULL
  WHERE id = _target;
  INSERT INTO account_suspensions (user_id, actor_id, action, reason)
  VALUES (_target, actor, CASE WHEN _block THEN 'withdraw_blocked' ELSE 'withdraw_unblocked' END, clean);
  RETURN coalesce(p.username, 'User');
END $function$;
REVOKE EXECUTE ON FUNCTION public.admin_set_withdraw_block(uuid, boolean, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_withdraw_block(uuid, boolean, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.submit_withdraw_reverify(_name text, _account text, _ifsc text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE me uuid := auth.uid(); p public.profiles;
  n text := btrim(coalesce(_name, '')); a text := regexp_replace(coalesce(_account, ''), '\s', '', 'g'); i text := upper(btrim(coalesce(_ifsc, '')));
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Please log in'; END IF;
  IF length(n) < 2 OR length(n) > 60 THEN RAISE EXCEPTION 'Enter the account holder name'; END IF;
  IF a !~ '^[0-9]{6,20}$' THEN RAISE EXCEPTION 'Enter a valid account number'; END IF;
  IF i !~ '^[A-Z]{4}0[A-Z0-9]{6}$' THEN RAISE EXCEPTION 'Enter a valid IFSC code'; END IF;
  SELECT * INTO p FROM profiles WHERE id = me FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account unavailable'; END IF;
  IF p.withdraw_blocked_at IS NULL THEN RAISE EXCEPTION 'Withdrawals are not on hold'; END IF;
  UPDATE profiles SET withdraw_reverify = jsonb_build_object('name', n, 'account', a, 'ifsc', i), withdraw_reverify_at = now() WHERE id = me;
  INSERT INTO account_suspensions (user_id, actor_id, action, reason) VALUES (me, me, 'withdraw_reverified', 'User re-submitted bank details');
END $function$;
REVOKE EXECUTE ON FUNCTION public.submit_withdraw_reverify(text, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.submit_withdraw_reverify(text, text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.request_withdraw(_user uuid, _amount numeric, _details jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE p public.profiles;
BEGIN
  IF _amount <= 0 THEN RAISE EXCEPTION 'Enter a valid amount'; END IF;
  SELECT * INTO p FROM profiles WHERE id = _user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account unavailable'; END IF;
  IF p.suspended_at IS NOT NULL THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF p.withdraw_blocked_at IS NOT NULL THEN RAISE EXCEPTION 'Withdrawals are on hold for verification'; END IF;
  IF p.withdrawable < _amount OR p.balance < _amount THEN RAISE EXCEPTION 'Insufficient withdrawable balance'; END IF;
  UPDATE profiles SET balance = balance - _amount, withdrawable = withdrawable - _amount WHERE id = _user;
  INSERT INTO transactions (user_id, kind, amount, method, status, details)
    VALUES (_user, 'withdraw', _amount, 'bank', 'pending', _details);
END $function$;