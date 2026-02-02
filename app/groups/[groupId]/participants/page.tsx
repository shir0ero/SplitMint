// File: app/groups/[groupId]/participants/page.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type Participant = { id: string; name: string; email: string | null };

export default function ParticipantsPage() {
  const params = useParams<{ groupId?: string }>();
  const groupId = params?.groupId;
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (typeof groupId !== 'string') {
    return <p className="text-gray-500">Loading…</p>;
  }

  const fetchParticipants = async () => {
    const { data, error } = await supabase
      .from('participants')
      .select('*')
      .eq('group_id', groupId);
    
    console.log('Fetching participants for group:', groupId);
    console.log('Participants data:', data);
    console.log('Participants error:', error);
    
    if (data) {
      console.log('Setting participants to:', data);
      setParticipants(data);
    }
    if (error) {
      console.error('RLS or query error:', error.message);
      setError(`Error loading participants: ${error.message}`);
    }
  };

  useEffect(() => {
    console.log('useEffect running, groupId:', groupId);
    if (groupId) {
      fetchParticipants();
    }
  }, [groupId]);

  useEffect(() => {
    console.log('Participants state updated:', participants);
  }, [participants]);

  const removeParticipant = async (id: string) => {
    if (!confirm('Remove this participant?')) return;
    // Cascade in DB will handle linked expense_splits
    const { error } = await supabase.from('participants').delete().eq('id', id);
    if (!error) setParticipants(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Participants</h2>
      <div className="flex gap-2 mb-4">
        <Link href={`/groups/${groupId}/participants/new`} className="px-4 py-2 bg-blue-500 text-white rounded inline-block">
          + Add Participant
        </Link>
        <button onClick={fetchParticipants} className="px-4 py-2 bg-gray-500 text-white rounded">
          Refresh
        </button>
      </div>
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
