DROP POLICY "read settings" ON public.app_settings;
REVOKE SELECT ON public.app_settings FROM anon;
CREATE POLICY "signed-in read settings" ON public.app_settings FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);