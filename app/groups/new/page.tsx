// File: app/groups/new/page.tsx
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function NewGroupPage() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return setError('Not authenticated');
    const { data, error } = await supabase
      .from('groups')
      .insert([{ name, owner_id: user.id }])
      .select();
    if (error) {
      setError(error.message);
    } else if (data && data[0]) {
      // Redirect to the new group's page
      window.location.href = `/groups/${data[0].id}`;
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-4">Create New Group</h1>
      {error && <p className="text-red-600">{error}</p>}
      <form onSubmit={handleCreate} className="space-y-4">
        <input className="w-full p-2 border rounded"
               type="text"
               placeholder="Group Name"
               value={name}
               onChange={(e) => setName(e.target.value)}
               required />
        <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded">
          Create Group
        </button>
      </form>
    </div>
  );
}
