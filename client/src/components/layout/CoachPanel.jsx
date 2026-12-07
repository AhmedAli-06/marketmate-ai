import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MessageSquare, Send, X } from 'lucide-react';
import * as aiApi from '../../api/ai.js';
import { AIBadge } from '../ui/Badge.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const SUGGESTIONS = [
  'Why did my last campaign underperform?',
  'What should I post tomorrow?',
  'Which customers should I target?',
];

export default function CoachPanel() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Ask me about your products, campaigns, or customer segments. All answers use your workspace data.',
      source: null,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const toast = useToast();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open, loading]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const send = async (question) => {
    const text = question.trim();
    if (!text || loading) return;
    setMessages((current) => [...current, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);
    try {
      const data = await aiApi.coach(text);
      setMessages((current) => [...current, { role: 'assistant', content: data.answer, source: data.source }]);
    } catch (error) {
      toast.error(error.message);
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: 'Could not reach the coach just now. Please try again.', source: 'fallback' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-40 inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-line bg-ink text-small font-medium text-paper shadow-s2 transition hover:opacity-90 active:scale-[0.98] lg:bottom-5 lg:right-5 lg:h-10 lg:w-auto lg:rounded-md lg:px-3.5"
        aria-label="Open Campaign Coach"
      >
        <MessageSquare size={16} strokeWidth={1.9} className="lg:hidden" aria-hidden="true" />
        <MessageSquare size={15} strokeWidth={1.9} className="hidden lg:block" aria-hidden="true" />
        <span className="hidden lg:inline">Ask Coach</span>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[110] flex justify-end">
            <motion.button
              type="button"
              aria-label="Close coach"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Campaign Coach"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              className="relative flex h-[100dvh] w-full max-w-[420px] flex-col border-l border-line bg-surface shadow-s2"
            >
              <header className="flex items-start justify-between border-b border-line p-4 sm:p-5">
                <div>
                  <p className="font-mono text-micro font-medium uppercase tracking-wider text-ink-3">Campaign Coach</p>
                  <h2 className="mt-0.5 text-h2 font-semibold text-ink">Grounded assistant</h2>
                  <p className="mt-0.5 text-small text-ink-2">
                    Answers strictly from your business metrics and products.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close coach"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-3 transition hover:bg-surface-2 hover:text-ink"
                >
                  <X size={18} />
                </button>
              </header>

              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
                {messages.map((message, index) => (
                  <div key={index} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                    <div
                      className={`max-w-[85%] rounded-md px-3.5 py-2.5 text-body ${
                        message.role === 'user' ? 'bg-ink text-paper' : 'border border-line bg-surface-2/70 text-ink'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      {message.source && (
                        <div className="mt-2">
                          <AIBadge source={message.source} />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="rounded-md border border-line bg-surface-2/70 px-3.5 py-2.5 text-small text-ink-2">
                      Analyzing your data…
                    </div>
                  </div>
                )}
                {messages.length <= 1 && (
                  <div className="space-y-1.5 pt-2">
                    <p className="font-mono text-micro uppercase tracking-wider text-ink-3">Suggested</p>
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => send(suggestion)}
                        className="group flex w-full items-center justify-between gap-2 rounded-sm border border-line bg-surface px-3 py-2 text-left text-small text-ink-2 transition hover:border-ink-3 hover:text-ink"
                      >
                        <span>{suggestion}</span>
                        <ArrowUpRight size={14} className="shrink-0 text-ink-3 group-hover:text-ink" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  send(input);
                }}
                className="flex items-end gap-2 border-t border-line p-4"
              >
                <label htmlFor="coach-input" className="sr-only">
                  Ask the coach
                </label>
                <textarea
                  id="coach-input"
                  rows={1}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder="Ask about your campaigns…"
                  className="max-h-28 min-h-10 flex-1 resize-none rounded-sm border border-transparent bg-surface-2 px-3 py-2 text-body text-ink placeholder:text-ink-3 transition focus:border-accent/60 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent-soft"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-accent text-accent-ink transition hover:bg-accent-hover disabled:opacity-40"
                >
                  <Send size={16} />
                </button>
              </form>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
