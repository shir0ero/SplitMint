// File: app/groups/[groupId]/page.tsx
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import SummaryCards from '@/components/SummaryCards';

export default function GroupPage() {
  const params = useParams<{ groupId?: string }>();
  const groupId = params?.groupId;
  const [groupName, setGroupName] = useState('');
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState('');

  if (typeof groupId !== 'string') {
    return <p className="text-gray-500">Loading…</p>;
  }

  useEffect(() => {
    async function fetchGroup() {
      const { data, error } = await supabase
        .from('groups')
        .select('name')
        .eq('id', groupId)
        .single();
      if (data) {
        setGroupName(data.name);
        setNewName(data.name);
      }
    }
    fetchGroup();
  }, [groupId]);

  const saveName = async () => {
    const { error } = await supabase
      .from('groups')
      .update({ name: newName })
      .eq('id', groupId);
    if (!error) {
      setGroupName(newName);
      setEditing(false);
    }
  };

  const deleteGroup = async () => {
    if (!confirm('Are you sure you want to delete this group?')) return;
    const { error } = await supabase.from('groups').delete().eq('id', groupId);
    if (!error) {
      window.location.href = '/groups';
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">
        {editing ? (
          <input
            className="p-2 border rounded"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        ) : (
          groupName
        )}
        {!editing && (
          <button onClick={() => setEditing(true)} className="ml-2 text-blue-500">
            Edit
          </button>
        )}
        {editing && (
          <button onClick={saveName} className="ml-2 text-green-500">
            Save
          </button>
        )}
      </h1>
      <button onClick={deleteGroup} className="mt-4 text-red-600">
        Delete Group
      </button>

      {/* Summary cards and quick stats */}
      <SummaryCards groupId={groupId} />

      {/* Navigation tabs for Participants and Expenses */}
      <nav className="mt-6 space-x-4">
        <Link href={`/groups/${groupId}/participants`} className="text-blue-500">
          Participants
        </Link>
        <Link href={`/groups/${groupId}/expenses`} className="text-blue-500">
          Expenses
        </Link>
      </nav>
    </div>
  );
}
