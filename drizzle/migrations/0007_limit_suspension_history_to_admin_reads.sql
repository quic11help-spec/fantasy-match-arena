REVOKE INSERT, UPDATE, DELETE ON public.account_suspensions FROM authenticated;
GRANT SELECT ON public.account_suspensions TO authenticated;