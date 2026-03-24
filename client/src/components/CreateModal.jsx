import { useState } from 'react';

const LANGUAGES = ['javascript', 'python', 'bash', 'sql', 'react', 'node', 'css', 'html', 'typescript', 'other'];

export default function CreateModal({ isOpen, onClose, token, onCreated }) {
  const [form, setForm] = useState({
    title: '', language: 'javascript', code_block: '', tags: '', is_public: true // default true
    });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.code_block) {
      setError('Title and code are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const tagsArray = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const res = await fetch('http://localhost:5000/api/snippets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ ...form, tags: tagsArray })
      });
      const data = await res.json();
      if (res.ok) {
        onCreated(data);
        setForm({ title: '', language: 'javascript', code_block: '', tags: '', is_public: false });
      } else {
        setError(data.message || 'Failed to create snippet');
      }
    } catch (err) {
      setError('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#0f172a] border border-slate-800 w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-500 hover:text-white text-2xl">&times;</button>
        <h2 className="text-2xl font-black text-white mb-2">New Snippet</h2>
        <p className="text-slate-500 mb-6 text-sm">Save a piece of code to your knowledge base.</p>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Title (e.g. Debounce function)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-blue-500"
          >
            {LANGUAGES.map(l => (
              <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
            ))}
          </select>
          <textarea
            placeholder="Paste your code here..."
            value={form.code_block}
            onChange={(e) => setForm({ ...form, code_block: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-blue-300 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-500 min-h-[180px] resize-none"
          />
          <input
            type="text"
            placeholder="Tags (comma separated): react, hooks, state"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Public toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-xl">
            <div>
              <p className="text-white text-sm font-bold">Make Public</p>
              <p className="text-slate-500 text-xs mt-0.5">Anyone can find and view this snippet</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, is_public: !form.is_public })}
              className={`relative w-12 h-6 rounded-full transition-colors ${form.is_public ? 'bg-blue-600' : 'bg-slate-700'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${form.is_public ? 'translate-x-6' : 'translate-x-0.5'}`}></span>
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Snippet'}
          </button>
        </form>
      </div>
    </div>
  );
}