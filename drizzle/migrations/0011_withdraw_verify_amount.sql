ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS withdraw_verify_amount numeric;

CREATE OR REPLACE FUNCTION public.admin_set_withdraw_verify_amount(_target uuid, _amount numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE actor uuid := auth.uid();
BEGIN
  IF actor IS NULL OR NOT public.has_role(actor, 'admin') THEN RAISE EXCEPTION 'Only admins can do this'; END IF;
  IF _amount IS NOT NULL AND (_amount < 1 OR _amount > 5 OR _amount <> trunc(_amount)) THEN RAISE EXCEPTION 'Verification amount must be ₹1 to ₹5'; END IF;
  UPDATE profiles SET withdraw_verify_amount = _amount WHERE id = _target AND withdraw_blocked_at IS NOT NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawals for this user are not blocked'; END IF;
END $function$;
REVOKE EXECUTE ON FUNCTION public.admin_set_withdraw_verify_amount(uuid, numeric) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_withdraw_verify_amount(uuid, numeric) TO authenticated, service_role;