import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AutoRunner } from './AutoRunner';
afterEach(cleanup);
describe('auto wager controls', () => {
  it('stops after an uncertain server failure and allows an explicit new attempt', async () => {
    const runRound = vi.fn(async () => { throw new Error('Server unavailable'); });
    render(<AutoRunner baseStake={1} available={10} runRound={runRound} />);
    fireEvent.click(screen.getByRole('button', { name: 'Start auto · 10 rounds' }));
    await waitFor(() => expect(runRound).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Start auto · 10 rounds' })).toBeEnabled());
  });
  it('does not start without enough real wallet funds', () => {
    const runRound = vi.fn();
    render(<AutoRunner baseStake={10} available={0.99} runRound={runRound} />);
    expect(screen.getByRole('button', { name: 'Start auto · 10 rounds' })).toBeDisabled();
    expect(runRound).not.toHaveBeenCalled();
  });
  it('stop settles the current round and blocks the next wager', async () => {
    let finish: ((value: { win: number; balance: number }) => void) | undefined;
    const runRound = vi.fn(() => new Promise<{ win: number; balance: number }>(resolve => { finish = resolve; }));
    render(<AutoRunner baseStake={1} available={10} runRound={runRound} />);
    fireEvent.click(screen.getByRole('button', { name: 'Start auto · 10 rounds' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stop (0/10)' }));
    finish?.({ win: 2, balance: 11 });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Start auto · 10 rounds' })).toBeEnabled());
    expect(runRound).toHaveBeenCalledTimes(1);
  });
});
