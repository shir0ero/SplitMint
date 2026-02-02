// File: app/groups/[groupId]/expenses/new/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Participant = { id: string; name: string };

export default function NewExpensePage() {
  const params = useParams<{ groupId?: string }>();
  const groupId = params?.groupId;
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [payerId, setPayerId] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (typeof groupId !== 'string') {
    return <p className="text-gray-500">Loading…</p>;
  }

  useEffect(() => {
    async function fetchParticipants() {
      console.log('Fetching participants for group:', groupId);
      const { data, error } = await supabase
        .from('participants')
        .select('id, name')
        .eq('group_id', groupId);
      
      console.log('Participants data:', data);
      console.log('Participants error:', error);
      
      if (data) {
        setParticipants(data);
        if (data.length > 0) {
          setPayerId(data[0].id);
          setSelectedIds(data.map((p: any) => p.id));
        }
      }
      if (error) {
        console.error('Failed to fetch participants:', error.message);
        setError(`Failed to load participants: ${error.message}`);
      }
    }
    fetchParticipants();
  }, [groupId]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    if (!description || amountNum <= 0 || !date || !payerId || selectedIds.length === 0) {
      setError('Fill all fields correctly');
      return;
    }
    // Insert expense
    const { data, error: expError } = await supabase
      .from('expenses')
      .insert([{ 
        group_id: groupId, 
        description, 
        amount: Math.round(amountNum * 100), // Convert to cents (INTEGER)
        expense_date: date, 
        payer_participant_id: payerId,
        payer_user_id: null
      }])
      .select('id')
      .single();
    if (expError || !data) {
      setError(expError?.message || 'Error creating expense');
      return;
    }
    const expenseId = data.id;
    // Equal split: each selected participant owes amount / n
    const perPerson = +(amountNum / selectedIds.length).toFixed(2);
    // Handle rounding: last person gets remainder
    let totalAssigned = 0;
    const splits = selectedIds.map((pid, idx) => {
      let share = perPerson;
      totalAssigned += perPerson;
      // For last participant, adjust for any rounding difference
      if (idx === selectedIds.length - 1) {
        share = amountNum - totalAssigned + perPerson;
      }
      return { expense_id: expenseId, participant_id: pid, share_amount: share };
    });
    // Insert splits
    await supabase.from('expense_splits').insert(splits);
    // Redirect back to expenses list
    window.location.href = `/groups/${groupId}/expenses`;
  };

  return (
    <div className="max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">Add Expense</h2>
      {error && <p className="text-red-600">{error}</p>}
      <form onSubmit={handleAddExpense} className="space-y-4">
        <input className="w-full p-2 border rounded"
               type="text" placeholder="Description"
               value={description}
               onChange={e => setDescription(e.target.value)} required />

        <input className="w-full p-2 border rounded"
               type="number" step="0.01" placeholder="Amount"
               value={amount}
               onChange={e => setAmount(e.target.value)} required />

        <input className="w-full p-2 border rounded"
               type="date"
               value={date}
               onChange={e => setDate(e.target.value)} required />

        <label>Payer:</label>
        <select className="w-full p-2 border rounded"
                value={payerId}
                onChange={e => setPayerId(e.target.value)}>
          {participants.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <label>Split with:</label>
        <div className="flex flex-wrap">
          {participants.map(p => (
            <label key={p.id} className="mr-4">
              <input
                type="checkbox"
                checked={selectedIds.includes(p.id)}
                onChange={(e) => {
                  if (e.target.checked) setSelectedIds(prev => [...prev, p.id]);
                  else setSelectedIds(prev => prev.filter(id => id !== p.id));
                }}
              />
              {p.name}
            </label>
          ))}
        </div>

        <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded">
          Add Expense
        </button>
      </form>
    </div>
  );
}
