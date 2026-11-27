import { describe, expect, it } from 'vitest';
import { withdrawalReceipt, withdrawalTransactionId } from './withdrawal-receipt';

const FIRST = '70bd211e-4205-4c34-9211-9f2b8d14d182';
const SECOND = '70bd211e-4205-4c34-9211-9f2b8d14d183';

describe('new and historical withdrawal receipt privacy', () => {
  it('never includes the bank account number in the receipt data', () => {
    const bank = {name:'Receipt owner',account:'123456789012',ifsc:'TEST0001234',reason:'bank'};
    const receipt = withdrawalReceipt(FIRST,bank);
    expect(receipt).toEqual({transactionId:'WD-70BD211E42054C3492119F2B8D14D182',holder:'Receipt owner',ifsc:'TEST0001234',reason:'bank'});
    expect(JSON.stringify(receipt)).not.toContain('123456789012');
    expect(bank.account).toBe('123456789012');
  });
  it('different withdrawals get different IDs while old receipts retain the same ID when reopened', () => {
    expect(withdrawalTransactionId(FIRST)).toBe('WD-70BD211E42054C3492119F2B8D14D182');
    expect(withdrawalTransactionId(SECOND)).toBe('WD-70BD211E42054C3492119F2B8D14D183');
    expect(withdrawalReceipt(FIRST,null).transactionId).toBe(withdrawalReceipt(FIRST,{account:'999999999999'}).transactionId);
  });
  it('cannot accidentally treat an account number as a transaction ID', () => {
    expect(withdrawalTransactionId('123456789012')).toBe('—');
  });
});