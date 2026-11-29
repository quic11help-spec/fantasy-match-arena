CREATE OR REPLACE FUNCTION public.admin_set_account_suspension(_target uuid, _suspend boolean, _reason text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE actor uuid := auth.uid(); p public.profiles; clean text := btrim(coalesce(_reason, ''));
BEGIN
  IF actor IS NULL OR NOT public.has_role(actor, 'admin') THEN RAISE EXCEPTION 'Only admins can do this'; END IF;
  IF _target IS NULL OR _target = actor THEN RAISE EXCEPTION 'You cannot suspend your own account'; END IF;
  IF _suspend AND length(clean) < 3 THEN RAISE EXCEPTION 'Enter a suspension reason'; END IF;
  IF length(clean) > 240 THEN RAISE EXCEPTION 'Reason is too long'; END IF;
  IF public.has_role(_target, 'admin') THEN RAISE EXCEPTION 'Admin accounts cannot be suspended'; END IF;
  SELECT * INTO p FROM profiles WHERE id = _target FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'User not found'; END IF;
  IF (p.suspended_at IS NOT NULL) = _suspend THEN RETURN coalesce(p.username, 'User'); END IF;
  IF NOT _suspend AND clean = '' THEN clean := 'Account reactivated by admin'; END IF;
  UPDATE profiles SET
    suspended_at = CASE WHEN _suspend THEN now() ELSE NULL END,
    suspension_reason = CASE WHEN _suspend THEN clean ELSE NULL END,
    suspended_by = CASE WHEN _suspend THEN actor ELSE NULL END
  WHERE id = _target;
  INSERT INTO account_suspensions (user_id, actor_id, action, reason)
  VALUES (_target, actor, CASE WHEN _suspend THEN 'suspended' ELSE 'reactivated' END, clean);
  RETURN coalesce(p.username, 'User');
END $function$;
REVOKE ALL ON FUNCTION public.admin_set_account_suspension(uuid, boolean, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_account_suspension(uuid, boolean, text) TO authenticated, service_role;