import { z } from 'zod';

const player = z.object({ playerId: z.string(), playerName: z.string() });
const squad = z.object({ shortName: z.string() });
export const payoutResponse = z.object({
  code: z.literal(0),
  data: z.object({
    totalBonus: z.string(),
    matchBonusList: z.array(z.object({
      matchId: z.string(), endAt: z.string(), homeSquad: squad, awaySquad: squad,
      winners: z.array(z.object({
        userName: z.string(), userBonus: z.string(),
        bestTeams: z.array(z.object({ teamId: z.string(), captain: player, viceCaptain: player, members: z.array(player) })),
      })),
    })),
    pagination: z.object({ hasMore: z.boolean(), nextCursor: z.string().nullable(), count: z.number() }),
  }),
});
export type PayoutData = z.infer<typeof payoutResponse>['data'];
export type PayoutTeam = PayoutData['matchBonusList'][number]['winners'][number]['bestTeams'][number];
export const payoutMoney = (amount: string) => `₹${Math.round(Number(amount)).toLocaleString('en-IN')}`;
export const payoutTotal = (amount: string) => `₹${Math.floor(Number(amount)).toLocaleString('en-IN')}`;
export function payoutDate(seconds: string) {
  const d = new Date(Number(seconds) * 1000);
  return `${d.toLocaleDateString('en-GB', { timeZone: 'UTC' }).replaceAll('/', '-')} ${d.toLocaleTimeString('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })}`;
}