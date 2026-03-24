import { useEffect, useState, useCallback } from 'react';
import Prism from 'prismjs';
import AuthModal from './components/AuthModal';
import CreateModal from './components/CreateModal';
import AiChat from './components/AiChat';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-python';

const safeTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags;
  try {
    const parsed = JSON.parse(tags);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : [];
  }
};

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(null);
  const [snippets, setSnippets] = useState([]);
  const [publicSnippets, setPublicSnippets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [publicSearchResults, setPublicSearchResults] = useState(null);
  const [publicSearchTerm, setPublicSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [explanation, setExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [showPublicFeed, setShowPublicFeed] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('devShareToken');
    const savedUser = localStorage.getItem('devShareUser');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setCurrentUser(savedUser);
    }
  }, []);

  useEffect(() => {
    if (token && currentUser) fetchMySnippets();
  }, [token, currentUser]);

  useEffect(() => {
    fetchPublicSnippets();
  }, []);

  useEffect(() => {
    setTimeout(() => Prism.highlightAll(), 0);
  }, [snippets, searchResults, publicSnippets, publicSearchResults]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('error')) alert('Login Failed');
    const t = params.get('token');
    const username = params.get('username');
    if (t && username) {
      localStorage.setItem('devShareToken', t);
      localStorage.setItem('devShareUser', username);
      setToken(t);
      setCurrentUser(username);
      window.history.replaceState({}, document.title, '/');
    }
  }, []);

  const fetchMySnippets = async () => {
    try {
      const savedToken = localStorage.getItem('devShareToken');
      const res = await fetch('http://localhost:5000/api/snippets/mine', {
        headers: { Authorization: `Bearer ${savedToken}` }
      });
      const data = await res.json();
      setSnippets(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  const fetchPublicSnippets = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/snippets/public');
      const data = await res.json();
      setPublicSnippets(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
  };

  const handlePublicSearch = useCallback(async (value) => {
    setPublicSearchTerm(value);
    if (!value.trim()) { setPublicSearchResults(null); return; }
    setIsSearching(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/snippets/public/search?q=${encodeURIComponent(value)}`
      );
      const data = await res.json();
      setPublicSearchResults(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
    finally { setIsSearching(false); }
  }, []);

  const handleSearch = useCallback(async (value) => {
    setSearchTerm(value);
    if (!value.trim()) { setSearchResults(null); return; }
    setIsSearching(true);
    try {
      const savedToken = localStorage.getItem('devShareToken');
      const res = await fetch(
        `http://localhost:5000/api/snippets/search?q=${encodeURIComponent(value)}`,
        { headers: { Authorization: `Bearer ${savedToken}` } }
      );
      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
    finally { setIsSearching(false); }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('devShareToken');
    localStorage.removeItem('devShareUser');
    setToken(null);
    setCurrentUser(null);
    setSnippets([]);
    setSearchResults(null);
  };

  const handleSnippetCreated = (newSnippet) => {
    setSnippets(prev => [newSnippet, ...prev]);
    if (newSnippet.is_public) setPublicSnippets(prev => [newSnippet, ...prev]);
    setIsCreateOpen(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this snippet?')) return;
    await fetch(`http://localhost:5000/api/snippets/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${localStorage.getItem('devShareToken')}` }
    });
    setSnippets(prev => prev.filter(s => s.id !== id));
    setPublicSnippets(prev => prev.filter(s => s.id !== id));
  };

  const handleTogglePublic = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/snippets/${id}/toggle-public`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${localStorage.getItem('devShareToken')}` }
      });
      const updated = await res.json();
      setSnippets(prev => prev.map(s => s.id === id ? updated : s));
      fetchPublicSnippets();
    } catch (err) { console.error(err); }
  };

  const handleAIExplain = async () => {
    if (!aiInput) return;
    setAiLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: aiInput })
      });
      const data = await res.json();
      setExplanation(data.explanation);
    } catch (err) { console.error(err); }
    finally { setAiLoading(false); }
  };

  const displaySnippets = searchResults !== null ? searchResults : snippets;
  const displayPublic = publicSearchResults !== null ? publicSearchResults : publicSnippets;

  const SnippetCard = ({ s, isOwner = false }) => (
    <div className="group bg-[#0f172a]/40 border border-slate-800/60 rounded-2xl p-6 hover:border-blue-500/40 transition-all flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-1">{s.title}</h3>
          {s.username && !isOwner && (
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-[8px] font-bold text-white">
                {s.username.charAt(0).toUpperCase()}
              </div>
              <span className="text-slate-500 text-xs">{s.username}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 ml-2 flex-shrink-0">
          {isOwner && (
            <button
              onClick={() => handleTogglePublic(s.id)}
              className={`text-[9px] font-bold px-2 py-1 rounded-md uppercase tracking-wider transition-all ${
                s.is_public
                  ? 'text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20'
                  : 'text-slate-500 bg-slate-800 hover:bg-slate-700'
              }`}
            >
              {s.is_public ? 'Public' : 'Private'}
            </button>
          )}
          <span className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded-md uppercase tracking-wider">
            {s.language}
          </span>
        </div>
      </div>
      <div className="relative mt-2 flex-grow">
        <div className="absolute top-3 right-3 z-10 flex gap-2">
          <button
            onClick={() => { navigator.clipboard.writeText(s.code_block); alert('Copied!'); }}
            className="p-2 bg-slate-800/80 hover:bg-slate-700 rounded-lg text-slate-300 transition-all opacity-0 group-hover:opacity-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
          </button>
          {isOwner && (
            <button
              onClick={() => handleDelete(s.id)}
              className="p-2 bg-red-900/50 hover:bg-red-800 rounded-lg text-red-400 transition-all opacity-0 group-hover:opacity-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>
              </svg>
            </button>
          )}
        </div>
        <pre className="bg-[#020617] rounded-xl p-5 overflow-x-auto text-sm font-mono border border-slate-800 text-blue-300 h-48 custom-scrollbar">
          <code>{s.code_block}</code>
        </pre>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-[10px]">
        <div className="flex gap-2 flex-wrap">
          {safeTags(s.tags).slice(0, 2).map(tag => (
            <span key={tag} className="text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded">#{tag}</span>
          ))}
        </div>
        <span className="text-slate-600 font-mono italic">MemID: {s.id}</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-sans pb-32">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-blue-600/10 blur-[120px] -z-10 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-white flex items-center gap-2">
              <span className="bg-blue-600 p-2 rounded-lg text-2xl">DS</span>
              DEV<span className="text-blue-500">SHARE</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">Your personal full-stack knowledge base.</p>
          </div>
          <div className="flex gap-3 items-center">
            <div className="relative">
              <input
                type="text"
                placeholder={currentUser ? 'Search your snippets...' : 'Search public snippets...'}
                className="bg-[#0f172a] border border-slate-800 rounded-xl px-5 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-80 transition-all"
                value={currentUser ? searchTerm : publicSearchTerm}
                onChange={(e) => currentUser ? handleSearch(e.target.value) : handlePublicSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    currentUser ? handleSearch(searchTerm) : handlePublicSearch(publicSearchTerm);
                  }
                }}
              />
              {isSearching && (
                <span className="absolute right-4 top-3 text-slate-500 text-xs">searching...</span>
              )}
              {(currentUser ? searchTerm : publicSearchTerm) && (
                <button
                  onClick={() => {
                    if (currentUser) { setSearchTerm(''); setSearchResults(null); }
                    else { setPublicSearchTerm(''); setPublicSearchResults(null); }
                  }}
                  className="absolute right-3 top-3 text-slate-500 hover:text-white text-lg"
                >×</button>
              )}
            </div>
            {currentUser ? (
              <button onClick={handleLogout} className="text-xs text-slate-500 hover:text-red-400 transition-colors border border-slate-800 px-4 py-3 rounded-xl">
                Logout
              </button>
            ) : (
              <button onClick={() => setIsAuthOpen(true)} className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold px-5 py-3 rounded-xl transition-all">
                Sign In
              </button>
            )}
          </div>
        </header>

        {/* GUEST VIEW */}
        {!currentUser ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 px-4 py-2 rounded-full text-blue-400 text-xs font-bold uppercase tracking-widest mb-8">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse inline-block"></span>
              Your personal dev knowledge base
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-white leading-tight mb-6">
              Save code snippets.<br />
              <span className="text-blue-500">Find them instantly.</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mb-10 leading-relaxed">
              Stop losing code in old projects. DevShare lets you capture, tag, search and explain your snippets — with AI built in.
            </p>
            <div className="flex gap-4 mb-16">
              <button onClick={() => setIsAuthOpen(true)} className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg shadow-blue-500/20 text-sm">
                Get Started Free
              </button>
              <button onClick={() => setIsAuthOpen(true)} className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-8 py-4 rounded-2xl transition-all text-sm">
                Sign In
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mb-16">
              <div className="bg-[#0f172a]/40 border border-slate-800 p-6 rounded-2xl text-left hover:border-blue-500/40 transition-all">
                <div className="text-2xl mb-3">💾</div>
                <h3 className="text-white font-bold mb-2">Save anything</h3>
                <p className="text-slate-500 text-sm leading-relaxed">JavaScript, Python, SQL, Bash — store any snippet with tags and language.</p>
              </div>
              <div className="bg-[#0f172a]/40 border border-slate-800 p-6 rounded-2xl text-left hover:border-purple-500/40 transition-all">
                <div className="text-2xl mb-3">🔍</div>
                <h3 className="text-white font-bold mb-2">Search like Google</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Find any snippet instantly by title, tag, language or code content.</p>
              </div>
              <div className="bg-[#0f172a]/40 border border-slate-800 p-6 rounded-2xl text-left hover:border-emerald-500/40 transition-all">
                <div className="text-2xl mb-3">🧠</div>
                <h3 className="text-white font-bold mb-2">AI explanations</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Paste any code and get a plain-English explanation powered by AI.</p>
              </div>
            </div>

            {/* Only show when searching */}
            {publicSearchTerm && (
              <div className="w-full">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-white font-black text-xl">
                    {isSearching
                      ? 'Searching...'
                      : `${(publicSearchResults || []).length} results for "${publicSearchTerm}"`}
                  </h3>
                  <button
                    onClick={() => { setPublicSearchTerm(''); setPublicSearchResults(null); }}
                    className="text-xs text-slate-500 hover:text-white border border-slate-800 px-3 py-1 rounded-lg"
                  >Clear</button>
                </div>
                {!isSearching && (publicSearchResults || []).length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-4xl mb-3">🔍</p>
                    <p className="text-white font-bold mb-1">No results found</p>
                    <p className="text-slate-500 text-sm">Try different keywords or sign in to create snippets!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {(publicSearchResults || []).map(s => (
                      <SnippetCard key={s.id} s={s} isOwner={false} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

        ) : (
          // LOGGED IN VIEW
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-[#0f172a]/40 border border-slate-800 p-6 rounded-2xl">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">My Snippets</p>
                <h3 className="text-3xl font-black text-blue-500 mt-1">{snippets.length}</h3>
              </div>
              <div className="bg-[#0f172a]/40 border border-slate-800 p-6 rounded-2xl">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Sync Status</p>
                <h3 className="text-3xl font-black text-emerald-500 mt-1">Live Online</h3>
              </div>
              <div className="bg-[#0f172a]/40 border border-slate-800 p-6 rounded-2xl">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Public Feed</p>
                <h3 className="text-3xl font-black text-purple-500 mt-1">{publicSnippets.length}</h3>
              </div>
            </div>

            <div className="flex gap-3 mb-8">
              <button
                onClick={() => setShowPublicFeed(false)}
                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${!showPublicFeed ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
              >My Snippets</button>
              <button
                onClick={() => setShowPublicFeed(true)}
                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${showPublicFeed ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
              >Public Feed</button>
            </div>

            {(searchResults !== null || publicSearchResults !== null) && (
              <div className="mb-6 flex items-center gap-3">
                <p className="text-slate-400 text-sm">
                  {showPublicFeed
                    ? `${(publicSearchResults || []).length} public results for "${publicSearchTerm}"`
                    : `${(searchResults || []).length} results for "${searchTerm}"`}
                </p>
                <button
                  onClick={() => { setSearchTerm(''); setSearchResults(null); setPublicSearchTerm(''); setPublicSearchResults(null); }}
                  className="text-xs text-slate-500 hover:text-white border border-slate-800 px-3 py-1 rounded-lg"
                >Clear</button>
              </div>
            )}

            {showAiPanel && (
              <div className="mb-10 relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-[2rem] blur opacity-20"></div>
                <div className="relative bg-[#020617] border border-slate-800 rounded-[2rem] p-8">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-black text-white">AI Code Assistant</h2>
                    <button onClick={() => setShowAiPanel(false)} className="text-slate-500 hover:text-white text-2xl">&times;</button>
                  </div>
                  <textarea
                    className="w-full bg-[#0f172a]/50 border border-slate-800 rounded-2xl p-4 text-blue-300 font-mono text-sm outline-none focus:ring-1 focus:ring-blue-500 mb-4 min-h-[120px] resize-none"
                    placeholder="Paste code here to explain..."
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                  />
                  <button
                    onClick={handleAIExplain}
                    disabled={aiLoading}
                    className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                  >{aiLoading ? 'AI is thinking...' : 'Explain Code'}</button>
                  {explanation && (
                    <div className="mt-6 p-5 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
                      <p className="text-blue-400 font-bold mb-2 text-xs uppercase tracking-widest">AI Analysis:</p>
                      <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-line">{explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!showPublicFeed ? (
              displaySnippets.length === 0 ? (
                <div className="text-center py-24">
                  <p className="text-4xl mb-4">📭</p>
                  <p className="text-white font-bold text-xl mb-2">
                    {searchResults !== null ? 'No snippets found' : 'No snippets yet'}
                  </p>
                  <p className="text-slate-500 text-sm">
                    {searchResults !== null ? `Nothing matched "${searchTerm}"` : 'Click CREATE to save your first snippet!'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displaySnippets.map(s => <SnippetCard key={s.id} s={s} isOwner={true} />)}
                </div>
              )
            ) : (
              displayPublic.length === 0 ? (
                <div className="text-center py-24">
                  <p className="text-4xl mb-4">🌐</p>
                  <p className="text-white font-bold text-xl mb-2">No public snippets yet</p>
                  <p className="text-slate-500 text-sm">Create a snippet and toggle it to Public!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displayPublic.map(s => <SnippetCard key={s.id} s={s} isOwner={false} />)}
                </div>
              )
            )}
          </>
        )}
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#0f172a]/80 backdrop-blur-2xl border border-slate-700/50 px-6 py-3 rounded-full flex items-center gap-8 shadow-2xl z-50">
        <button onClick={() => currentUser ? setIsCreateOpen(true) : setIsAuthOpen(true)} className="flex flex-col items-center gap-1 group">
          <span className="text-lg group-hover:scale-110 transition-transform">➕</span>
          <span className="text-[9px] uppercase font-bold text-slate-500 group-hover:text-white transition-colors">Create</span>
        </button>
        <div className="w-[1px] h-8 bg-slate-800" />
        <button
          onClick={() => currentUser ? setShowAiChat(true) : setIsAuthOpen(true)}
          className="flex flex-col items-center gap-1 group"
        >
          <span className="text-lg group-hover:scale-110 transition-transform">🧠</span>
          <span className="text-[9px] uppercase font-bold text-slate-500 group-hover:text-white transition-colors">AI Help</span>
        </button>
        <div className="w-[1px] h-8 bg-slate-800" />
        <button onClick={() => { fetchMySnippets(); fetchPublicSnippets(); }} className="flex flex-col items-center gap-1 group">
          <span className="text-lg group-hover:scale-110 transition-transform">☁️</span>
          <span className="text-[9px] uppercase font-bold text-slate-500 group-hover:text-white transition-colors">Sync</span>
        </button>
        <div className="w-[1px] h-8 bg-slate-800" />
        <div className="flex flex-col items-center gap-1">
          <span className="text-lg">{currentUser ? '👤' : '🔑'}</span>
          <span className="text-[9px] uppercase font-bold text-blue-400">
            {currentUser ? currentUser.slice(0, 8) : 'Auth'}
          </span>
        </div>
      </div>
      <AiChat isOpen={showAiChat} onClose={() => setShowAiChat(false)} />
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        setUser={(u) => { setCurrentUser(u); setToken(localStorage.getItem('devShareToken')); }}
      />
      <CreateModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        token={token}
        onCreated={handleSnippetCreated}
      />
    </div>
  );
}

export default App;