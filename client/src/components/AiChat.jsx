import { useState, useRef, useEffect } from 'react';

const QUICK_ACTIONS = [
  { label: '🧠 Explain', prompt: 'Explain this code clearly, step by step:' },
  { label: '🌐 Convert', prompt: 'Convert this code to Python. Show the converted code and explain any key differences:' },
  { label: '🐛 Find Bugs', prompt: 'Find any bugs or issues in this code and explain how to fix them:' },
  { label: '⚡ Optimize', prompt: 'Optimize this code for better performance and readability:' },
];

export default function AiChat({ isOpen, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('paste'); // 'paste' | 'chat'
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const handleQuickAction = async (action) => {
    if (!code.trim()) return;
    const userMessage = `${action.prompt}\n\n\`\`\`\n${code}\n\`\`\``;
    await sendMessage(userMessage, action.label);
    setStep('chat');
  };

  const sendMessage = async (content, displayLabel = null) => {
    const userMsg = { role: 'user', content };
    const displayMsg = { role: 'user', content: displayLabel ? `${displayLabel} request sent` : content };
    const newMessages = [...messages, userMsg];

    setMessages(prev => [...prev, displayMsg]);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userInput = input;
    setInput('');
    await sendMessage(userInput);
  };

  const handleReset = () => {
    setMessages([]);
    setCode('');
    setInput('');
    setStep('paste');
  };

  const formatMessage = (content) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const lines = part.split('\n');
        const lang = lines[0].replace('```', '') || 'code';
        const code = lines.slice(1, -1).join('\n');
        return (
          <div key={i} className="my-3">
            <div className="flex items-center justify-between bg-slate-800 px-3 py-1 rounded-t-lg">
              <span className="text-xs text-slate-400 font-mono">{lang}</span>
              <button
                onClick={() => { navigator.clipboard.writeText(code); }}
                className="text-xs text-slate-400 hover:text-white"
              >Copy</button>
            </div>
            <pre className="bg-[#020617] p-4 rounded-b-lg text-blue-300 font-mono text-sm overflow-x-auto">
              {code}
            </pre>
          </div>
        );
      }
      return <p key={i} className="text-sm leading-relaxed whitespace-pre-wrap">{part}</p>;
    });
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#0f172a] border border-slate-800 w-full max-w-2xl rounded-[2rem] shadow-2xl flex flex-col" style={{ height: '85vh' }}>

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600/20 rounded-xl flex items-center justify-center text-lg">🧠</div>
            <div>
              <h2 className="text-white font-black text-lg">AI Code Assistant</h2>
              <p className="text-slate-500 text-xs">Ask anything about your code</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {step === 'chat' && (
              <button
                onClick={handleReset}
                className="text-xs text-slate-500 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg transition-all"
              >New Chat</button>
            )}
            <button onClick={onClose} className="text-slate-500 hover:text-white text-2xl w-8 h-8 flex items-center justify-center">&times;</button>
          </div>
        </div>

        {/* Paste code step */}
        {step === 'paste' && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
            <p className="text-slate-400 text-sm">Paste your code below, then choose what you want to do with it:</p>
            <textarea
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-blue-300 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none flex-1"
              style={{ minHeight: '200px' }}
              placeholder="Paste your code here..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            {/* Quick action buttons */}
            <div className="grid grid-cols-2 gap-3">
              {QUICK_ACTIONS.map(action => (
                <button
                  key={action.label}
                  onClick={() => handleQuickAction(action)}
                  disabled={!code.trim()}
                  className="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl text-sm font-bold transition-all text-left"
                >
                  {action.label}
                </button>
              ))}
            </div>
            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-800"></div>
              <span className="text-slate-600 text-xs">or ask directly</span>
              <div className="flex-1 h-px bg-slate-800"></div>
            </div>
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Ask anything without pasting code..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { setStep('chat'); handleSend(); }}}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => { setStep('chat'); handleSend(); }}
                disabled={!input.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white px-5 py-3 rounded-xl text-sm font-bold transition-all"
              >Ask</button>
            </div>
          </div>
        )}

        {/* Chat step */}
        {step === 'chat' && (
          <>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-200'
                  }`}>
                    {msg.role === 'assistant'
                      ? formatMessage(msg.content)
                      : <p className="text-sm">{msg.content}</p>
                    }
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 rounded-2xl px-4 py-3">
                    <div className="flex gap-1 items-center">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-800 flex-shrink-0">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Ask a follow-up question..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white px-5 py-3 rounded-xl text-sm font-bold transition-all"
                >Send</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}