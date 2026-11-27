const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Actual random app transaction identity, not a fabricated bank transfer/UTR. */
export function withdrawalTransactionId(id: string): string {
  return UUID.test(id) ? `WD-${id.replace(/-/g, '').toUpperCase()}` : '—';
}

/** Receipt-only projection: payment/editing data stays untouched; account numbers never enter the display model. */
export function withdrawalReceipt(id: string, details: unknown) {
  const data = details && typeof details === 'object' ? details as Record<string, unknown> : {};
  return {
    transactionId: withdrawalTransactionId(id),
    holder: typeof data['name'] === 'string' ? data['name'] : '—',
    ifsc: typeof data['ifsc'] === 'string' ? data['ifsc'] : '—',
    reason: typeof data['reason'] === 'string' ? data['reason'] : '',
  };
}