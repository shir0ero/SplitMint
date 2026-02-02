'use client';

import Link from 'next/link';

interface GroupCardProps {
  id: string;
  name: string;
  description?: string;
  participantCount: number;
  totalExpenses: number;
}

export default function GroupCard({
  id,
  name,
  description,
  participantCount,
  totalExpenses,
}: GroupCardProps) {
  return (
    <Link href={`/groups/${id}`}>
      <div className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer">
        <h2 className="text-lg font-semibold text-gray-900">{name}</h2>
        <p className="mt-2 text-sm text-gray-600">{description || 'No description'}</p>

        <div className="mt-4 flex justify-between text-sm">
          <div>
            <p className="text-gray-500">Participants</p>
            <p className="text-lg font-semibold text-gray-900">{participantCount}</p>
          </div>
          <div>
            <p className="text-gray-500">Total Spent</p>
            <p className="text-lg font-semibold text-gray-900">${totalExpenses.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
