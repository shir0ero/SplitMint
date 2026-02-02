'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function NewParticipantPage() {
  const params = useParams<{ groupId?: string }>();
  const groupId = params?.groupId;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // 🚨 HARD GUARD: params not ready
  if (typeof groupId !== 'string') {
    return <p className="text-gray-500">Loading…</p>;
  }

  // Count participants
  useEffect(() => {
    async function countParticipants() {
      const { count } = await supabase
        .from('participants')
        .select('*', { count: 'exact', head: true })
        .eq('group_id', groupId);

      if (count !== null && count >= 3) {
        setError('Maximum 3 participants allowed');
      }
    }

    countParticipants();
  }, [groupId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    // 🚨 ABSOLUTE SAFETY CHECK
    if (!groupId) {
      setError('Invalid group. Please reload.');
      return;
    }

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (error === 'Maximum 3 participants allowed') return;

    console.log('INSERTING PARTICIPANT INTO GROUP:', groupId);

    const { error: insertError } = await supabase
      .from('participants')
      .insert([
        {
          group_id: groupId,
          user_id: null,
          name,
          email: email.trim(), // ✅ Required for constraint
        },
      ]);

    if (insertError) {
      setError(insertError.message);
    } else {
      // Wait a moment then do a hard redirect to ensure data is synced
      setTimeout(() => {
        window.location.href = `/groups/${groupId}/participants`;
      }, 500);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Add Participant</h2>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      <form onSubmit={handleAdd} className="space-y-4">
        <input
          className="w-full p-2 border rounded"
          type="text"
          placeholder="Participant Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          className="w-full p-2 border rounded"
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button
          type="submit"
          className="px-4 py-2 bg-green-500 text-white rounded"
        >
          Add
        </button>
      </form>
    </div>
  );
}
