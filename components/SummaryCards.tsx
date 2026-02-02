// File: components/SummaryCards.tsx
"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Props = { groupId: string };

type Stats = {
  totalSpent: number;
  participantCount: number;
  expenseCount: number;
};

export default function SummaryCards({ groupId }: Props) {
  const [stats, setStats] = useState<Stats>({
    totalSpent: 0,
    participantCount: 0,
    expenseCount: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      const { data: participants } = await supabase
        .from('participants')
        .select('id', { count: 'exact' })
        .eq('group_id', groupId);

      const { data: expenses } = await supabase
        .from('expenses')
        .select('amount', { count: 'exact' })
        .eq('group_id', groupId);

      const totalSpent = (expenses || []).reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);

      setStats({
        totalSpent,
        participantCount: participants?.length || 0,
        expenseCount: expenses?.length || 0,
      });
    }
    fetchStats();
  }, [groupId]);

  return (
    <div className="mt-6 grid grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-gray-500">Total Spent</h3>
        <p className="text-2xl">${stats.totalSpent.toFixed(2)}</p>
      </div>
      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-gray-500">Participants</h3>
        <p className="text-2xl">{stats.participantCount}</p>
      </div>
      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-gray-500">Expenses</h3>
        <p className="text-2xl">{stats.expenseCount}</p>
      </div>
    </div>
  );
}
