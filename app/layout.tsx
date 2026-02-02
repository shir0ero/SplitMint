// File: app/layout.tsx
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import type { Session } from '@supabase/supabase-js';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      // Only redirect if not already on auth pages
      if (!session && pathname && !pathname.startsWith('/auth') && pathname !== '/') {
        window.location.href = '/auth/login';
      }
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [pathname]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>SplitMint - Expense Splitting Made Easy</title>
      </head>
      <body className="min-h-screen bg-gray-50">
        <header className="bg-white shadow">
          <nav className="max-w-4xl mx-auto p-4 flex justify-between items-center">
            <div className="flex gap-6">
              <Link href="/groups" className="font-bold">SplitMint</Link>
              {session && (
                <Link href="/mintsense" className="text-blue-500 hover:text-blue-700">MintSense AI</Link>
              )}
            </div>
            {session ? (
              <button onClick={handleLogout} className="text-red-500">Logout</button>
            ) : (
              <Link href="/auth/login" className="text-blue-500">Login</Link>
            )}
          </nav>
        </header>
        <main className="max-w-4xl mx-auto p-4">{children}</main>
      </body>
    </html>
  );
}
