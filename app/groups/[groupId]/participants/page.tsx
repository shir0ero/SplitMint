// File: app/groups/[groupId]/participants/page.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

type Participant = { id: string; name: string; color: string | null; avatar_url: string | null };

export default function ParticipantsPage({ params }: { params: { groupId: string } }) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { groupId } = params;

  useEffect(() => {
    async function fetchParticipants() {
      const { data, error } = await supabase
        .from('participants')
        .select('*')
        .eq('group_id', groupId);
      if (data) setParticipants(data);
      if (error) setError(error.message);
    }
    fetchParticipants();
  }, [groupId]);

  const removeParticipant = async (id: string) => {
    if (!confirm('Remove this participant?')) return;
    // Cascade in DB will handle linked expense_splits
    const { error } = await supabase.from('participants').delete().eq('id', id);
    if (!error) setParticipants(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Participants</h2>
      <Link href={`/groups/${groupId}/participants/new`} className="px-4 py-2 bg-blue-500 text-white rounded mb-4 inline-block">
        + Add Participant
      </Link>
      {error && <p className="text-red-600">{error}</p>}
      <ul className="space-y-2">
        {participants.map((p) => (
          <li key={p.id} className="flex items-center">
            <span className="flex-1">{p.name}</span>
            <button onClick={() => removeParticipant(p.id)} className="text-red-500">
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
