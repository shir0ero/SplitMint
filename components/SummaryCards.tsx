// File: components/SummaryCards.tsx
'use client';
import { useEffect, useState } from 'react';
import { calculateBalances } from '@/lib/balanceEngine';
import { supabase } from '@/lib/supabaseClient';

type Props = { groupId: string };

export default function SummaryCards({ groupId }: Props) {
  const [balances, setBalances] = useState<Record<string, number>>({});

  useEffect(() => {
    async function fetchAndCompute() {
      // Fetch participants and expenses + splits from Supabase
      const { data: participants } = await supabase
        .from('participants')
        .select('id,name')
        .eq('group_id', groupId);
      if (!participants) return;
      const ids = participants.map((p: any) => p.id);

      const { data: expenses } = await supabase
        .from('expenses')
        .select('id,payer_id')
        .eq('group_id', groupId);
      if (!expenses) return;

      // For each expense, fetch splits
      const expData = await Promise.all(
        expenses.map(async (exp: any) => {
          const { data: splits } = await supabase
            .from('expense_splits')
            .select('participant_id, share_amount')
            .eq('expense_id', exp.id);
          return { payer_id: exp.payer_id, splits };
        })
      );
      // Compute balances
      const balArr = calculateBalances(ids, expData as any);
      // Find current user
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const meBal = balArr.find((b) => b.participantId === user.id);
      if (meBal) {
        setBalances({
          spent: meBal.spent,
          owe: -meBal.net > 0 ? -meBal.net : 0,
          owedToMe: meBal.net > 0 ? meBal.net : 0,
        });
      }
    }
    fetchAndCompute();
  }, [groupId]);

  return (
    <div className="mt-6 grid grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-gray-500">Total Spent</h3>
        <p className="text-2xl">${balances.spent?.toFixed(2)}</p>
      </div>
      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-gray-500">You Owe</h3>
        <p className="text-2xl text-red-600">-${balances.owe?.toFixed(2)}</p>
      </div>
      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-gray-500">Owed to You</h3>
        <p className="text-2xl text-green-600">${balances.owedToMe?.toFixed(2)}</p>
      </div>
    </div>
  );
}
