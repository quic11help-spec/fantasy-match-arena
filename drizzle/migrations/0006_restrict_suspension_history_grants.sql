REVOKE ALL ON public.account_suspensions FROM anon, public;
GRANT SELECT ON public.account_suspensions TO authenticated;
GRANT ALL ON public.account_suspensions TO service_role;