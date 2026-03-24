import { useState } from 'react';

export default function AuthModal({ isOpen, onClose, setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin
      ? { username: form.username, password: form.password }
      : { username: form.username, email: form.email, password: form.password };

    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (res.ok) {
        if (isLogin) {
          // Login — set user and close modal
          localStorage.setItem('devShareToken', data.token);
          setUser(data.username);
          onClose();
        } else {
          // Register — show success message, switch to login
          setSuccessMsg(data.message);
          setForm({ username: '', email: '', password: '' });
          setTimeout(() => {
            setSuccessMsg('');
            setIsLogin(true);
          }, 2000);
        }
      } else {
        setErrorMsg(data.message);
      }
    } catch (err) {
      setErrorMsg('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#0f172a] border border-slate-800 w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors text-2xl"
        >&times;</button>

        <h2 className="text-3xl font-black text-white mb-2">
          {isLogin ? 'Welcome Back' : 'Join DevShare'}
        </h2>
        <p className="text-slate-500 mb-8 text-sm">
          {isLogin ? 'Enter your credentials to manage snippets.' : 'Start your personal knowledge base.'}
        </p>

        {/* Success message */}
        {successMsg && (
          <div className="mb-4 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm font-medium text-center">
            {successMsg}
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm font-medium text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Username"
            value={form.username}
            required
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />

          {/* Email field only on Register */}
          {!isLogin && (
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          )}

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            required
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-8">
          <div className="relative flex items-center justify-center mb-6">
            <div className="w-full border-t border-slate-800"></div>
            <span className="bg-[#0f172a] px-4 text-xs text-slate-500 uppercase font-bold tracking-widest absolute">
              Or continue with
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => window.location.href = 'http://localhost:5000/api/auth/google'}
              className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 py-3 rounded-xl hover:bg-slate-800 transition-all"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
              <span className="text-sm font-bold text-white">Google</span>
            </button>
            <button
              onClick={() => window.location.href = 'http://localhost:5000/api/auth/github'}
              className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 py-3 rounded-xl hover:bg-slate-800 transition-all"
            >
              <img src="https://www.svgrepo.com/show/512317/github-142.svg" className="w-5 h-5 invert" alt="GitHub" />
              <span className="text-sm font-bold text-white">GitHub</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          {isLogin ? "New here?" : "Already have an account?"}
          <button
            onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); setSuccessMsg(''); }}
            className="text-blue-500 font-bold ml-1"
          >
            {isLogin ? 'Create Account' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}