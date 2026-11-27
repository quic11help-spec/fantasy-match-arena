/** A send is usable only after both provider acceptance and durable verification storage. */
export async function completeOtpDelivery(
  response: { ok: boolean; status: number; text: () => Promise<string> },
  save: () => PromiseLike<{ error: unknown }>,
) {
  const body = await response.text();
  let accepted = false;
  try { accepted = response.ok && JSON.parse(body).status === 'success'; } catch { /* Reject malformed responses. */ }
  if (!accepted) return { ok: false as const, error: otpDeliveryFailure(response.status, body) };
  const result = await save();
  if (result.error) return { ok: false as const, error: 'Could not prepare verification. Please request a new code.' };
  return { ok: true as const };
}

/** Provider HTTP 402 is also used for internal failures; it does not prove an empty SMS balance. */
export function otpDeliveryFailure(status: number, body: string) {
  let message = '';
  try { const parsed: unknown = JSON.parse(body); if (parsed && typeof parsed === 'object' && 'message' in parsed && typeof parsed.message === 'string') message = parsed.message; } catch { /* Invalid provider response is a delivery failure. */ }
  if (/max_prepared_stmt_count|prepared statements/i.test(message)) return 'SMS service is temporarily unavailable. Please try again later.';
  if (status === 402 && /insufficient (balance|credit)|balance.*(empty|low)|credit.*(exhausted|empty)/i.test(message)) return 'SMS service balance is empty';
  return 'Could not send code. Try again.';
}