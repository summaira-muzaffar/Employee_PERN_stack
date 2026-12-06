import React, { useState } from 'react';
import { authUrl, saveToken } from '../utils/auth';

const Auth = ({ onAuth }) => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isLogin = mode === 'login';
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${authUrl}/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      saveToken(data.token);
      onAuth(data.user);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-pink-200/60 border border-pink-100 p-8">
        <h1 className="text-3xl font-bold text-pink-600 text-center">Employee Hub</h1>
        <p className="text-center text-slate-500 mt-2">{isLogin ? 'Log in to manage your team' : 'Create your account to get started'}</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-700 mb-1.5">Email address</label>
            <input id="auth-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition" />
          </div>
          <div>
            <label htmlFor="auth-password" className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
            <input id="auth-password" type="password" required autoComplete={isLogin ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isLogin ? 'Your password' : 'At least 8 characters'} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition" />
          </div>
          {error && <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-60 text-white font-semibold shadow-md shadow-pink-300/50 transition">
            {loading ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-6">
          {isLogin ? 'No account yet? ' : 'Already have an account? '}
          <button type="button" onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); }} className="font-semibold text-pink-600 hover:text-pink-700 underline underline-offset-2">
            {isLogin ? 'Create one' : 'Log in'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
