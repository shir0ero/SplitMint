// File: components/BalanceTable.tsx
'use client';
import { useEffect, useState } from 'react';
import { calculateBalances, settleBalances, ParticipantBalance } from '@/lib/balanceEngine';
import { supabase } from '@/lib/supabaseClient';

type Settlement = { from: string; to: string; amount: number };

export default function BalanceTable({ groupId }: { groupId: string }) {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    async function computeSettlements() {
      const { data: participants } = await supabase
        .from('participants')
        .select('id,name')
        .eq('group_id', groupId);
      if (!participants) return;
      const ids = participants.map((p: any) => p.id);
      const nameMap: Record<string, string> = {};
      participants.forEach((p: any) => { nameMap[p.id] = p.name; });
      setNames(nameMap);

      const { data: expenses } = await supabase
        .from('expenses')
        .select('id,payer_id')
        .eq('group_id', groupId);
      if (!expenses) return;

      const expData = await Promise.all(
        expenses.map(async (exp: any) => {
          const { data: splits } = await supabase
            .from('expense_splits')
            .select('participant_id, share_amount')
            .eq('expense_id', exp.id);
          return { payer_id: exp.payer_id, splits };
        })
      );

      const balArr = calculateBalances(ids, expData as any);
      const settles = settleBalances(balArr);
      setSettlements(settles);
    }
    computeSettlements();
  }, [groupId]);

  return (
    <div className="mt-6">
      <h3 className="text-xl font-bold mb-2">Settlement Suggestions</h3>
      <ul>
        {settlements.map((s, idx) => (
          <li key={idx}>
            {names[s.from] || s.from} pays {names[s.to] || s.to} <strong>${s.amount.toFixed(2)}</strong>
          </li>
        ))}
        {settlements.length === 0 && <li>All settled up!</li>}
      </ul>
    </div>
  );
}
