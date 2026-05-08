'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  name: string;
  email: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
    } else {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-zinc-950 font-sans p-8">

      <main className="flex flex-col items-center w-full min-h-screen bg-zinc-900 rounded-3xl border border-zinc-800 p-8">

        <div className="flex w-full justify-between items-center mb-8">
          <img
            src="/logo3.jpg"
            alt="Logo"
            className="w-30 h-30 rounded-xl object-cover"
          />
          <button onClick={handleLogout}
           className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-400 border border-red-400/30 rounded-xl hover:bg-red-500/10 hover:border-red-400/60 hover:text-red-300 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
         >
           ↩ Logout
        </button>
        </div>

        <div className="flex flex-col items-center w-full max-w-md">

          <div className="w-20 h-20 rounded-full bg-emerald-900 flex items-center justify-center text-3xl font-bold text-emerald-400 mb-4">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <h1 className="text-2xl font-extrabold text-white mb-1">
            Welcome, {user.name}!
          </h1>
          <p className="text-zinc-400 text-sm mb-8">Here are your account details.</p>

          <div className="w-full bg-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Name</span>
              <span className="text-zinc-100 font-semibold">{user.name}</span>
            </div>
            <div className="h-px bg-zinc-700" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Email</span>
              <span className="text-zinc-100 font-semibold">{user.email}</span>
            </div>
          </div>

          <button
            onClick={() => router.push('/calculator')}
            className="mt-6 w-full px-8 py-4 bg-emerald-500 text-white font-semibold rounded-2xl hover:bg-emerald-600 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            Start Calculating 🌱
          </button>

          <p className="mt-6 text-zinc-400 text-xs text-center">
            Better for the planet, better for you.
          </p>

        </div>

      </main>
    </div>
  );
}