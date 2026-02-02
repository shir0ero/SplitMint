// File: app/groups/page.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

type Group = { id: string; name: string };

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    async function fetchGroups() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      // Get groups where owner_id = user.id
      const { data, error } = await supabase
        .from('groups')
        .select('id, name')
        .eq('owner_id', user.id);
      if (!error && data) setGroups(data);
    }
    fetchGroups();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Your Groups</h1>
      <Link href="/groups/new" className="px-4 py-2 bg-blue-500 text-white rounded inline-block">
        + New Group
      </Link>
      <div className="mt-6 space-y-4">
        {groups.map((grp) => (
          <Link key={grp.id} href={`/groups/${grp.id}`} className="block p-4 border rounded hover:bg-gray-100">
            {grp.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
