DROP POLICY IF EXISTS "read markets" ON public.prediction_markets;
CREATE POLICY "read markets" ON public.prediction_markets FOR SELECT TO authenticated
USING (
  status = 'open'
  OR id IN (SELECT market_id FROM public.prediction_bets WHERE user_id = (select auth.uid()))
  OR (select public.has_role((select auth.uid()), 'admin'::app_role))
);
CREATE INDEX IF NOT EXISTS prediction_bets_user_market_idx ON public.prediction_bets (user_id, market_id);