// File: app/groups/[groupId]/expenses/page.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Expense = {
  id: string;
  description: string;
  amount: number;
  expense_date: string;
  payer_participant_id: string;
};

export default function ExpensesPage() {
  const params = useParams<{ groupId?: string }>();
  const groupId = params?.groupId;
  const [expenses, setExpenses] = useState<Expense[]>([]);

  if (typeof groupId !== 'string') {
    return <p className="text-gray-500">Loading…</p>;
  }

  useEffect(() => {
    async function fetchExpenses() {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('group_id', groupId)
        .order('expense_date', { ascending: false });
      
      console.log('Fetching expenses for group:', groupId);
      console.log('Expenses data:', data);
      console.log('Expenses error:', error);
      
      if (data) setExpenses(data);
    }
    fetchExpenses();
  }, [groupId]);

  const deleteExpense = async (id: string) => {
    if (!confirm('Delete this expense?')) return;
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (!error) {
      setExpenses(prev => prev.filter(exp => exp.id !== id));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Expenses</h2>
      <Link href={`/groups/${groupId}/expenses/new`} className="px-4 py-2 bg-blue-500 text-white rounded mb-4 inline-block">
        + Add Expense
      </Link>
      <ul className="space-y-4">
        {expenses.map((exp) => (
          <li key={exp.id} className="border p-4 rounded">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">{exp.description}</p>
                <p className="text-sm text-gray-600">
                  {new Date(exp.expense_date).toLocaleDateString()}
                </p>
              </div>
              <div className="text-lg font-bold">${(exp.amount / 100).toFixed(2)}</div>
            </div>
            <div className="mt-2 flex justify-end space-x-2">
              <button onClick={() => deleteExpense(exp.id)} className="text-red-500">Delete</button>
              {/* Edit functionality could be added */}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
