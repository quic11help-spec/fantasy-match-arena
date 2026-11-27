import { describe, expect, it } from 'vitest';
import { completeOtpDelivery, otpDeliveryFailure } from './otp-delivery';
describe('SMS provider errors', () => {
  it('never reports sent or overwrites saved codes when the provider rejects the request', async () => {
    let saves = 0;
    const result = await completeOtpDelivery({ ok: true, status: 200, text: async () => '{"status":"error","message":"max_prepared_stmt_count"}' }, async () => { saves++; return { error: null }; });
    expect(result.ok).toBe(false); expect(saves).toBe(0);
  });
  it('never reports sent when an accepted code cannot be saved', async () => {
    expect(await completeOtpDelivery({ ok: true, status: 200, text: async () => '{"status":"success"}' }, async () => ({ error: new Error('Storage unavailable') }))).toMatchObject({ ok: false });
  });
  it('reports success only after the code is saved', async () => {
    let saved = false;
    const result = await completeOtpDelivery({ ok: true, status: 200, text: async () => '{"status":"success"}' }, async () => { saved = true; return { error: null }; });
    expect(saved).toBe(true); expect(result).toEqual({ ok: true });
  });
  it('does not misreport the observed prepared-statement failure as empty credit', () => {
    expect(otpDeliveryFailure(402, JSON.stringify({ message: "Can't create more than max_prepared_stmt_count statements (current value: 16382)" }))).toBe('SMS service is temporarily unavailable. Please try again later.');
  });
  it('reports empty balance only when the provider says so', () => {
    expect(otpDeliveryFailure(402, '{"message":"Insufficient balance"}')).toBe('SMS service balance is empty');
    expect(otpDeliveryFailure(402, '{}')).toBe('Could not send code. Try again.');
  });
});