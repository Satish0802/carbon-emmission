'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE = 'http://localhost:8000';

type AccountType = 'user' | 'factory';
type AuthMode = 'login' | 'register';

interface FormData {
  name: string;
  email: string;
  location: string;
  password: string;
  confirmPassword: string;
}

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [accountType, setAccountType] = useState<AccountType>('user');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    location: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setMessage(null);
  };

  const handleSubmit = async () => {
    setMessage(null);

    // Validation
    if (!form.email || !form.password) {
      setMessage({ text: 'Email and password are required.', type: 'error' });
      return;
    }
    if (mode === 'register') {
      if (!form.name) {
        setMessage({ text: 'Name is required.', type: 'error' });
        return;
      }
      if (form.password !== form.confirmPassword) {
        setMessage({ text: 'Passwords do not match.', type: 'error' });
        return;
      }
    }

    setLoading(true);

    const endpoint = `${API_BASE}/${accountType}/${mode}`;
    const body: Record<string, string> = {
      email: form.email,
      password: form.password,
    };
    if (mode === 'register') {
      body.name = form.name;
      if (accountType === 'factory') body.location = form.location;
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const text = await res.text();
        setMessage({ text: text || 'Something went wrong.', type: 'error' });
      } else {
        if (mode === 'login') {
          const data = await res.json();
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          router.push('/home');
        } else {
          setMessage({ text: 'Account created! Redirecting to login...', type: 'success' });
          setTimeout(() => {
            setMode('login');
            setForm({ name: '', email: '', location: '', password: '', confirmPassword: '' });
            setMessage(null);
          }, 1500);
        }
      }
    } catch {
      setMessage({ text: 'Cannot connect to server. Make sure the backend is running.', type: 'error' });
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
   <div className="relative flex items-center justify-center min-h-screen font-sans p-6">
  {/* Fixed background — never moves or resizes */}
  <div
    style={{
      position: 'fixed',
      inset: 0,
      backgroundImage: 'url(/forest.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      zIndex: -1,
    }}
  />
      <main className="flex flex-col items-center w-full max-w-md p-8 sm:p-10 bg-black/40 backdrop-blur-md rounded-3xl shadow-xl border border-white/10">
{/* Logo Group */}
<div className="mb-6 flex flex-col items-center gap-3">
  {/* The Round Image */}
  <div className="relative w-80 h-auto overflow-hidden  border-4 border-zinc-100 dark:border-zinc-800 shadow-lg">
    <img 
      src="/logo3.jpg" 
      alt="Logo" 
      className="w-full h-full object-cover " 
    />
  </div>
  
  
  <p className="text-sm font-medium tracking-wide text-zinc-500 dark:text-zinc-400 uppercase">
    "There is no other home" - B. Rogachevski
  </p> 
</div>

        {/* Title */}
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-1">
          Carbon <span className="text-emerald-500">Calculator</span>
        </h1>
        <p className="text-zinc-400 text-sm mb-8">
          {mode === 'login' ? 'Welcome back! Sign in to continue.' : 'Create your account to get started.'}
        </p>

        {/* Mode Toggle */}
        <div className="flex w-full bg-zinc-100 dark:bg-zinc-800 rounded-2xl p-1 mb-6">
          <button
            onClick={() => switchMode('login')}
            className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
              mode === 'login'
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => switchMode('register')}
            className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
              mode === 'register'
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            Register
          </button>
        </div>

        {/* Account Type Selector */}
        <div className="flex w-full gap-3 mb-6">
          <button
            onClick={() => { setAccountType('user'); setMessage(null); }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 ${
              accountType === 'user'
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:border-zinc-300'
            }`}
          >
            👤 Individual
          </button>
          <button
            onClick={() => { setAccountType('factory'); setMessage(null); }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 ${
              accountType === 'factory'
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:border-zinc-300'
            }`}
          >
            🏭 Factory
          </button>
        </div>

        {/* Form Fields */}
        <div className="flex flex-col gap-3 w-full">
          {mode === 'register' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide pl-1">
                Name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder={accountType === 'factory' ? 'Factory name' : 'Your name'}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide pl-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />
          </div>

          {mode === 'register' && accountType === 'factory' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide pl-1">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="City, Country"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide pl-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />
          </div>

          {mode === 'register' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide pl-1">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
              />
            </div>
          )}
        </div>

        {/* Feedback Message */}
        {message && (
          <div
            className={`mt-4 w-full px-4 py-3 rounded-xl text-sm font-medium ${
              message.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                : 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
            }`}
          >
            {message.type === 'success' ? '✓ ' : '✕ '}{message.text}
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-6 w-full px-8 py-4 bg-emerald-500 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-200 dark:shadow-none hover:bg-emerald-600 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {loading
            ? mode === 'login' ? 'Signing in…' : 'Creating account…'
            : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>

        {/* Footer */}
        <p className="mt-8 text-zinc-400 text-xs text-center">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            className="text-emerald-500 font-semibold hover:underline"
          >
            {mode === 'login' ? 'Register' : 'Sign in'}
          </button>
        </p>
      </main>
    </div>
  );
}