'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function GroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const groupId = params.groupId;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Link href="/groups" className="text-sm text-blue-600 hover:text-blue-500">
              ← Back to Groups
            </Link>
          </div>

          <nav className="flex space-x-8 border-t border-gray-200">
            <Link
              href={`/groups/${groupId}`}
              className="px-1 py-4 border-b-2 border-blue-500 font-medium text-sm text-blue-600"
            >
              Overview
            </Link>
            <Link
              href={`/groups/${groupId}/participants`}
              className="px-1 py-4 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Participants
            </Link>
            <Link
              href={`/groups/${groupId}/expenses`}
              className="px-1 py-4 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Expenses
            </Link>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {children}
      </div>
    </div>
  );
}
