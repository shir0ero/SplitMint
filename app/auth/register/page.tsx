// File: app/auth/register/page.tsx
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    'After signing up, check your email to confirm before logging in.'
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    // Call Supabase sign-up (email/password)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } }, // optional user metadata
    });
    if (error) {
      setError(error.message);
    } else {
      // Optionally insert additional user info into a profile table
      alert('Registration successful! Please check your email to confirm.');
      // Redirect to login or dashboard
      window.location.href = '/auth/login';
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-4">Register</h1>
      {info && <p className="text-sm text-gray-600 mb-2">{info}</p>}
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <form onSubmit={handleRegister} className="space-y-4">
        <input className="w-full p-2 border rounded" 
               type="text" placeholder="Your Name" 
               value={name} onChange={e => setName(e.target.value)} required />
        <input className="w-full p-2 border rounded" 
               type="email" placeholder="Email" 
               value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="w-full p-2 border rounded" 
               type="password" placeholder="Password (min 6 chars)" 
               value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
        <button type="submit" className="w-full py-2 bg-blue-500 text-white rounded">
          Sign Up
        </button>
      </form>
      <p className="text-sm text-gray-600 mt-4">
        Already have an account?{' '}
        <a href="/auth/login" className="text-blue-600 hover:underline">
          Sign in
        </a>
      </p>
    </div>
  );
}
