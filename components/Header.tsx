'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Header() {
  const router = useRouter();

  const handleLogout = () => {
    // TODO: Implement logout logic
    router.push('/auth/login');
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Top">
        <div className="w-full py-6 flex items-center justify-between border-b border-gray-200 lg:border-none">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              SplitMint
            </Link>
          </div>

          <div className="ml-10 space-x-4 flex items-center">
            <Link
              href="/groups"
              className="inline-block text-base font-medium text-gray-500 hover:text-gray-900"
            >
              Groups
            </Link>
            <Link
              href="/mintsense"
              className="inline-block text-base font-medium text-gray-500 hover:text-gray-900"
            >
              MintSense AI
            </Link>
            <button
              onClick={handleLogout}
              className="inline-block bg-blue-600 py-2 px-4 border border-transparent rounded-md text-base font-medium text-white hover:bg-blue-700"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
