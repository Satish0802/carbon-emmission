'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE = 'http://localhost:8000';

type AccountType = 'user' | 'factory';
type AuthMode = 'login' | 'register';

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [accountType, setAccountType] = useState<AccountType>('user');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [form, setForm] = useState({
    name: '', email: '', location: '', password: '', confirmPassword: '',
  });

  useEffect(() => {
    // Force a complete page reset if the user lands here via browser back/forward buttons
    const handlePageshow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.location.reload();
      }
    };

    window.addEventListener('pageshow', handlePageshow);

    return () => {
      window.removeEventListener('pageshow', handlePageshow);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setMessage(null);
  };

  const handleSubmit = async () => {
    setMessage(null);
    if (!form.email || !form.password) {

      setMessage({ text: 'Email and password are required.', type: 'error' });
      return;
    }
    if (mode === 'register') {
      if (!form.name) {
        setMessage({ text: 'Name is required.', type: 'error' }); 
        return;
      }
      if (accountType === 'factory' && !form.location) {
        setMessage({ text: 'Location is required for factories.', type: 'error' });
        return;
      }
      if (form.password !== form.confirmPassword) {
        setMessage({ text: 'Passwords do not match.', type: 'error' });
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/${accountType}/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          location: form.location,
          password: form.password,
          accountType,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        setMessage({ text: mode === 'login' ? 'Logged in successfully!' : 'Account created successfully!', type: 'success' });
        setTimeout(() => router.push('/home'), 1000);
      } else {
        setMessage({ text: data.message || 'An error occurred.', type: 'error' });
      }
    } catch (error) {
      console.error('Register request failed:', error);
      setMessage({ text: 'Network error. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setMessage(null);
    setForm({ name: '', email: '', location: '', password: '', confirmPassword: '' });
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 overflow-y-auto">
      <div
        className="fixed inset-0 z-[-1]"
        style={{
          backgroundImage: 'url(/forest.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <main className="w-full max-w-[440px] my-10 p-8 sm:p-10 bg-[#121212]/70 backdrop-blur-2xl rounded-[40px] border border-white/10 shadow-2xl flex flex-col items-center">
        
        <div className="w-full mb-8 flex flex-col items-center">
          <div className="w-full aspect-square max-w-[280px] overflow-hidden rounded-xl mb-4 shadow-2xl border border-white/5">
            <img 
              src="/logo3.jpg" 
              alt="Logo" 
              className="w-full h-full object-cover" 
            />
          </div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase text-center">
            "There is no other home" — B. Rogachevski
          </p>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Carbon <span className="text-[#10b981]">Ledger</span>
          </h1>
          <p className="text-white/40 text-sm mt-2 font-medium">
            {mode === 'login' ? 'Sign in to continue' : 'Create your account to get started'}
          </p>
        </div>
        <div className="flex w-full bg-black/40 rounded-full p-1.5 mb-4 border border-white/5">
          {(['login', 'register'] as AuthMode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-widest rounded-full transition-all ${
                mode === m ? 'bg-white/10 text-white shadow-lg' : 'text-white/30 hover:text-white/60'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex w-full gap-3 mb-8">
          <button
            onClick={() => setAccountType('user')}
            className={`flex-1 py-3 rounded-2xl text-xs font-bold border transition-all ${
              accountType === 'user'
                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                : 'border-white/5 bg-white/5 text-white/30'
            }`}
          >
            👤 INDIVIDUAL
          </button>
          <button
            onClick={() => setAccountType('factory')}
            className={`flex-1 py-3 rounded-2xl text-xs font-bold border transition-all ${
              accountType === 'factory'
                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                : 'border-white/5 bg-white/5 text-white/30'
            }`}
          >
            🏭 FACTORY
          </button>
        </div>

        <div className="flex flex-col gap-5 w-full">
          {[
            { id: 'name', label: 'NAME', type: 'text', show: mode === 'register', placeholder: accountType === 'factory' ? 'Factory name' : 'Your name' },
            { id: 'email', label: 'EMAIL', type: 'email', show: true, placeholder: 'you@example.com' },
            { id: 'location', label: 'LOCATION', type: 'text', show: mode === 'register' && accountType === 'factory', placeholder: 'City, Country' },
            { id: 'password', label: 'PASSWORD', type: 'password', show: true, placeholder: '••••••••' },
            { id: 'confirmPassword', label: 'CONFIRM PASSWORD', type: 'password', show: mode === 'register', placeholder: '••••••••' },
          ].map((field) => field.show && (
            <div key={field.id} className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-white/30 tracking-widest ml-1">{field.label}</label>
              <input
                type={field.type}
                name={field.id}
                value={(form as any)[field.id]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/5 text-white placeholder-white/20 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all"
              />
            </div>
          ))}
        </div>

        {message && (
          <div className={`mt-6 w-full px-4 py-3 rounded-2xl text-xs font-bold text-center border ${
            message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
          }`}>
            {message.text}
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-8 w-full py-5 bg-[#10b981] hover:bg-[#0da371] text-white font-bold rounded-2xl shadow-[0_10px_30px_-10px_rgba(16,185,129,0.5)] transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? 'PROCESSING...' : mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
        </button>

        <button
          onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
          className="mt-8 text-white/30 text-[11px] font-bold tracking-widest hover:text-emerald-400 transition-colors"
        >
          {mode === 'login' ? "NEED AN ACCOUNT? REGISTER" : "HAVE AN ACCOUNT? SIGN IN"}
        </button>
      </main>
    </div>
  );
}