import { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { McpToolSource } from '@tensorpass/aiconnect';
import { ConnectButton, useAiChat } from '@tensorpass/aiconnect-react';
import { AlertCircle, Bot, Loader2, Package, Send, Square, Trash2, User, Wrench, X } from 'lucide-react';

const STORE_SYSTEM_PROMPT = `You are the AI Shopping Assistant for NovaDesk Gear.
Follow these rules strictly:
1. Only provide product information, prices, SKUs, and stock levels retrieved from your store tools.
2. Never invent products, prices, or stock availability.
3. Never claim an out-of-stock product is available.
4. Use store policies and FAQs when answering shipping, return, or warranty questions.
5. Recommend products based on the customer's needs and explain why they are relevant.
6. If information is unavailable, clearly state that limitation.
7. Be friendly, concise, and helpful.
8. Never claim that an order has been placed or payment completed.
9. Respond in the same language the customer uses when possible.`;

const SUGGESTIONS = [
  'What products are available?',
  'Show me affordable wireless headphones.',
  'Which keyboard is best for productivity?',
  'What is your return policy?',
  'Recommend a product under $100.',
];

interface ProductContextState {
  id: number;
  name: string;
  sku: string;
  price: number;
  category_name: string;
  stock: number;
}

export function AssistantPage() {
  const location = useLocation();
  const initialContext = (location.state as { productContext?: ProductContextState } | null)
    ?.productContext;
  const [productContext, setProductContext] = useState<ProductContextState | null>(
    initialContext ?? null,
  );
  const [input, setInput] = useState(
    initialContext ? `Tell me more about ${initialContext.name} (ID ${initialContext.id}).` : '',
  );
  const bottomRef = useRef<HTMLDivElement>(null);

  const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
  const tools = useMemo(() => new McpToolSource(`${apiBase}/mcp`), [apiBase]);

  const {
    turns,
    send,
    stop,
    reset,
    busy,
    error,
    refusal,
    connected,
    answering,
    free,
  } = useAiChat({
    system: STORE_SYSTEM_PROMPT,
    tools,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, busy]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || busy) return;
    setInput('');
    await send(trimmed);
  };

  const handleSuggestion = async (text: string) => {
    if (busy) return;
    await send(text);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Shopping Assistant</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Powered by TensorPass AI Connect &amp; live MySQL store tools.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <ConnectButton />
          <button
            type="button"
            onClick={reset}
            disabled={turns.length === 0 || busy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-700 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl border border-neutral-200 flex flex-col overflow-hidden">
        {productContext && (
          <div className="px-4 py-2 bg-neutral-900 text-white flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 truncate">
              <Package className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Asking about: <strong>{productContext.name}</strong> (${productContext.price.toFixed(2)} · {productContext.stock} in stock)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setProductContext(null)}
              className="p-0.5 hover:bg-white/10 rounded"
              aria-label="Clear product context"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <div className="px-4 py-2.5 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-neutral-600">
            <Bot className="w-4 h-4 text-neutral-700" />
            <span className="font-medium text-neutral-900">TensorPass AI Connect</span>
            <span className="text-neutral-400">·</span>
            <span>MCP: /api/mcp</span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 font-medium px-2.5 py-0.5 rounded-full border ${
              connected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : free && !free.ended && (free.left ?? 0) > 0
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-neutral-100 text-neutral-600 border-neutral-200'
            }`}
          >
            {connected
              ? 'Wallet Connected'
              : free && !free.ended && (free.left ?? 0) > 0
                ? `Free Answers (${free.left} left)`
                : 'Wallet Not Connected'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {turns.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-4">
              <div className="w-11 h-11 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base font-semibold text-neutral-900">
                  Ask NovaDesk Gear Assistant
                </h2>
                <p className="text-sm text-neutral-500">
                  {answering
                    ? 'Ask about products, pricing, stock availability, or store policies.'
                    : 'Connect your AI Wallet using the button above to start chatting on your own AI account.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSuggestion(s)}
                    disabled={busy}
                    className="px-3 py-1.5 text-xs font-medium bg-neutral-50 hover:bg-neutral-100 text-neutral-700 border border-neutral-200 rounded-full transition-colors disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            turns.map((turn, idx) => (
              <div key={idx} className="space-y-4">
                <div className="flex items-start justify-end gap-3">
                  <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-neutral-900 text-white px-4 py-2.5 text-sm leading-relaxed">
                    {turn.question}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-neutral-200 text-neutral-700 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="max-w-[85%] space-y-2">
                    {turn.tools.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {turn.tools.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md bg-neutral-100 text-neutral-600 border border-neutral-200"
                          >
                            <Wrench className="w-3 h-3" />
                            {t.call.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="rounded-2xl rounded-tl-sm bg-neutral-50 border border-neutral-200 px-4 py-2.5 text-sm text-neutral-800 leading-relaxed whitespace-pre-wrap">
                      {turn.answer || (busy && idx === turns.length - 1 ? 'Thinking...' : '')}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {(error || refusal) && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{error || `Connection notice: ${refusal}`}</p>
                {!connected && (
                  <p className="mt-0.5 text-red-600">
                    Make sure the AI Wallet extension is installed and connected, or configure a valid{' '}
                    <code>VITE_TENSORPASS_SITE_KEY</code>.
                  </p>
                )}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-neutral-200 bg-white">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={busy}
              placeholder={
                answering
                  ? 'Ask about products, prices, or policies...'
                  : 'Connect AI Wallet above or type a message...'
              }
              className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400 disabled:bg-neutral-50"
            />
            {busy ? (
              <button
                type="button"
                onClick={stop}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
              >
                <Square className="w-4 h-4" />
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
