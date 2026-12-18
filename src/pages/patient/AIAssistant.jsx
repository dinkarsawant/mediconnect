// src/pages/patient/AIAssistant.jsx
import { useRef, useState } from 'react';
import { Bot, Send, ShieldAlert, User } from 'lucide-react';
import { getGeminiReply, getFollowUps } from '../../services/aiService';
import { Badge, Button, Card, Input } from '../../components/ui';

const INITIAL = {
  role: 'assistant',
  severity: 'info',
  title: 'MediConnect Assistant',
  text: 'Hello! I am your AI health assistant. Describe your symptoms and I will share general health information and first-aid guidance.',
};

export default function AIAssistant() {
  const [messages, setMessages] = useState([INITIAL]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setLoading(true);

    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

    const reply = await getGeminiReply(msg);

    setMessages((prev) => [...prev, { role: 'assistant', ...reply }]);
    setLoading(false);
    
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          AI Health Assistant 
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase">Powered by Gemini</span>
        </h1>
        <p className="text-sm text-slate-500">
          General information & first aid only. Not a diagnosis, not a prescription.
        </p>
      </div>

      <Card className="flex h-[65vh] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 bg-slate-50">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : ''}`}>
              {m.role === 'assistant' && (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                  <Bot size={16} />
                </span>
              )}
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
              }`}>
                {m.role === 'assistant' ? (
                  <>
                    <div className="mb-1 flex items-center gap-2">
                      <p className="font-bold text-slate-900 text-xs uppercase tracking-wide">{m.title}</p>
                      {m.severity === 'emergency' && <Badge tone="red">Alert</Badge>}
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  </>
                ) : (
                  <p>{m.text}</p>
                )}
              </div>
              {m.role === 'user' && (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-200 text-slate-600">
                  <User size={16} />
                </span>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <Bot size={16} />
              </span>
              <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm shadow-sm flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-slate-200 p-3 bg-white">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {getFollowUps().map((q) => (
              <button 
                key={q} 
                onClick={() => send(q)} 
                disabled={loading}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50 transition"
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex gap-2"
          >
            <Input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              placeholder={loading ? "AI is typing..." : "Describe your symptoms..."} 
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()}><Send size={16} /></Button>
          </form>
        </div>
      </Card>

      <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <ShieldAlert size={18} className="mt-0.5 shrink-0" />
        <p>
          For chest pain, breathing difficulty, severe bleeding, fainting or stroke signs, call
          <b> 112</b> / ambulance <b>108</b> immediately instead of using this chat.
        </p>
      </div>
    </div>
  );
}