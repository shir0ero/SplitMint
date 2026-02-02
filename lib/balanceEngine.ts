// File: lib/balanceEngine.ts
export type ParticipantBalance = {
  participantId: string;
  spent: number;   // total paid by this person
  owe: number;     // total they owe to others
  net: number;     // net balance (positive means others owe them)
};

// Calculate net balances given expenses and participants
export function calculateBalances(
  participantIds: string[],
  expenses: { payer_id: string; splits: { participant_id: string; share_amount: number }[] }[]
): ParticipantBalance[] {
  // Initialize balances map
  const balances: Record<string, ParticipantBalance> = {};
  participantIds.forEach(id => {
    balances[id] = { participantId: id, spent: 0, owe: 0, net: 0 };
  });

  for (const exp of expenses) {
    const payerId = exp.payer_id;
    let totalShared = 0;
    for (const split of exp.splits) {
      const { participant_id, share_amount } = split;
      totalShared += share_amount;
      // Each participant (including payer if included) owes this share
      if (participant_id !== payerId) {
        balances[payerId].spent += share_amount; // payer effectively "lent" this amount
        balances[participant_id].owe += share_amount;
      }
    }
    // If payer is also in splits list, remove their share from owe
    // The net effect is each participant owes their share to payer.
  }

  // Compute net (positive = others owe them, negative = they owe others)
  for (const id of participantIds) {
    const bal = balances[id];
    bal.net = bal.spent - bal.owe;
  }

  return Object.values(balances);
}

// Compute minimal settlements: who should pay whom
export type Settlement = { from: string; to: string; amount: number };
export function settleBalances(balances: ParticipantBalance[]): Settlement[] {
  // Separate debtors and creditors
  const debtors = balances.filter(b => b.net < 0).sort((a, b) => a.net - b.net);
  const creditors = balances.filter(b => b.net > 0).sort((a, b) => b.net - a.net);

  const settlements: Settlement[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debt = -debtors[i].net;
    const credit = creditors[j].net;
    const amount = Math.min(debt, credit);
    if (amount > 0) {
      settlements.push({ from: debtors[i].participantId, to: creditors[j].participantId, amount });
      debtors[i].net += amount;
      creditors[j].net -= amount;
    }
    if (debtors[i].net === 0) i++;
    if (creditors[j].net === 0) j++;
  }
  return settlements;
}
