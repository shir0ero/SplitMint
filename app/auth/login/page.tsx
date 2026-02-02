// File: app/auth/login/page.tsx
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    "Don't have an account? Sign up first. If you just registered, check your email to confirm before logging in."
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
    } else {
      // On success, redirect to groups/dashboard
      window.location.href = '/groups';
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      {info && <p className="text-sm text-gray-600 mb-2">{info}</p>}
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <form onSubmit={handleLogin} className="space-y-4">
        <input className="w-full p-2 border rounded" 
               type="email" placeholder="Email" 
               value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="w-full p-2 border rounded" 
               type="password" placeholder="Password" 
               value={password} onChange={e => setPassword(e.target.value)} required />
        <button type="submit" className="w-full py-2 bg-green-500 text-white rounded">
          Sign In
        </button>
      </form>
      <p className="text-sm text-gray-600 mt-4">
        New here?{' '}
        <a href="/auth/register" className="text-blue-600 hover:underline">
          Create an account
        </a>
      </p>
    </div>
  );
}
