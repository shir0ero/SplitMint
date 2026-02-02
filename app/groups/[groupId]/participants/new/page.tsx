// File: app/groups/[groupId]/participants/new/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function NewParticipantPage({ params }: { params: { groupId: string } }) {
  const { groupId } = params;
  const [name, setName] = useState('');
  const [color, setColor] = useState('#'+Math.floor(Math.random()*16777215).toString(16));
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Check participant count (optional)
  useEffect(() => {
    async function countParticipants() {
      const { data, error } = await supabase
        .from('participants')
        .select('id', { count: 'exact' })
        .eq('group_id', groupId);
      if (data && data.length >= 3) {
        setError('Maximum 3 participants allowed');
      }
    }
    countParticipants();
  }, [groupId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    const { error } = await supabase
      .from('participants')
      .insert([{ group_id: groupId, name, color }]);
    if (error) {
      setError(error.message);
    } else {
      router.push(`/groups/${groupId}/participants`);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Add Participant</h2>
      {error && <p className="text-red-600">{error}</p>}
      <form onSubmit={handleAdd} className="space-y-4">
        <input className="w-full p-2 border rounded" 
               type="text" placeholder="Participant Name"
               value={name} onChange={e => setName(e.target.value)} required />
        <label>
          Color:
          <input className="ml-2" type="color" value={color} onChange={e => setColor(e.target.value)} />
        </label>
        <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded">
          Add
        </button>
      </form>
    </div>
  );
}
