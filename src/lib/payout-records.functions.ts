import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { payoutResponse } from './payout-records';

/** This source is public historical presentation only; it never enters settlement. */
export const getPayoutRecords = createServerFn({ method: 'GET' })
  .validator(z.object({ cursor: z.string().regex(/^\d+$/).max(20).optional() }))
  .handler(async ({ data }) => {
    const url = new URL('https://come-sports-worker.meemanshoo.workers.dev/api/payout');
    if (data.cursor) { url.searchParams.set('cursor', data.cursor); url.searchParams.set('limit', '10'); }
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) { console.error('payout feed status', response.status); return null; }
      const parsed = payoutResponse.safeParse(await response.json());
      if (!parsed.success) { console.error('payout feed invalid'); return null; }
      return parsed.data.data;
    } catch (error) {
      console.error('payout feed failed', error);
      return null;
    }
  });
