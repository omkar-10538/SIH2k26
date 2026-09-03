import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Bot, Send, Sparkles, Loader2, WifiOff } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { useInvestigation } from '@/context/InvestigationContext';
import { getCaseData } from '@/data';
import { answerCaseQuestion, buildCaseContext, type CaseBundle } from '@/lib/assistant';
import { caseLabel } from '@/lib/meta';
import { askGroq, GroqError, type ChatTurn } from '@/lib/groq';
import { fetchEngineStatus, type EngineStatus } from '@/lib/engineStatus';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  offline?: boolean;
}

const SUGGESTED_PROMPTS = [
  'Summarize this case',
  'Who are the accused?',
  'What evidence do we have?',
  'Walk me through the timeline',
];

const SYSTEM_PREAMBLE =
  "You are the AI Assistant inside NEXUS, an investigative intelligence platform used by officers to review case files. " +
  "Answer questions using ONLY the case data given to you below — never invent names, dates, or facts that aren't present. " +
  "If the answer isn't in the provided data, say so plainly. Be concise, factual, and professional, like a briefing to an investigator.";

export default function AiAssistantPage() {
  const { cases } = useInvestigation();
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.id ?? '');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [engineStatus, setEngineStatus] = useState<EngineStatus | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchEngineStatus().then(setEngineStatus);
  }, []);

  const selectedCase = cases.find((c) => c.id === selectedCaseId) || null;

  useEffect(() => {
    setMessages([]);
  }, [selectedCaseId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const bundle: CaseBundle = useMemo(() => {
    if (!selectedCaseId) return { case: null, entities: [], relationships: [], evidence: [], events: [] };
    const data = getCaseData(selectedCaseId);
    return {
      case: data?.case ?? null,
      entities: data?.entities ?? [],
      relationships: data?.relationships ?? [],
      evidence: data?.evidence ?? [],
      events: data?.events ?? [],
    };
  }, [selectedCaseId]);

  const ask = async (question: string) => {
    if (!question.trim() || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: question }]);
    setLoading(true);

    const caseContext = buildCaseContext(bundle);

    // Groq key lives server-side (server/llm-proxy.ts) — just attempt the
    // call and read the proxy's response rather than gating on a
    // client-side "do I have a key" check that no longer exists.
    try {
      const history: ChatTurn[] = [
        { role: 'system', content: `${SYSTEM_PREAMBLE}\n\n${caseContext}` },
        ...messages.map((m) => ({ role: m.role, content: m.text }) as ChatTurn),
        { role: 'user', content: question },
      ];
      const answer = await askGroq(history);
      setMessages((m) => [...m, { role: 'assistant', text: answer }]);
    } catch (err) {
      const fallback = answerCaseQuestion(question, bundle);
      if (err instanceof GroqError && err.notConfigured) {
        // Expected, quiet state — no server key configured yet.
        setMessages((m) => [...m, { role: 'assistant', text: fallback, offline: true }]);
      } else {
        const detail = err instanceof GroqError ? err.message : 'Unexpected error contacting Groq.';
        setMessages((m) => [
          ...m,
          { role: 'assistant', text: `${detail}\n\nFalling back to offline lookup:\n${fallback}`, offline: true },
        ]);
      }
    }

    setLoading(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <PageHeader
        title="AI Assistant"
        description="Ask natural-language questions about any case. Answers are grounded in that case's own recorded entities, relationships, evidence, and timeline."
      />

      <div className="flex-1 overflow-hidden flex flex-col max-w-[900px] w-full mx-auto px-6 py-5 gap-4">
        {/* Case selector */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[12px] text-nx-muted">Case:</span>
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="flex-1 px-3 py-2 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text focus:border-nx-accent focus:outline-none transition-colors"
          >
            {cases.length === 0 && <option value="">No cases available</option>}
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {caseLabel(c)} — {c.name}
              </option>
            ))}
          </select>
          {engineStatus && !engineStatus.claude && !engineStatus.groq && (
            <span className="flex items-center gap-1 text-[12px] text-nx-warning px-2 py-1 rounded bg-nx-warning/10 border border-nx-warning/25 shrink-0">
              <WifiOff size={11} /> Offline mode
            </span>
          )}
        </div>

        {/* Chat panel */}
        <div className="flex-1 glass-panel border border-nx-border rounded-lg flex flex-col overflow-hidden min-h-0">
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-10">
                <div className="w-12 h-12 rounded-lg bg-nx-accent/10 border border-nx-accent/30 flex items-center justify-center text-nx-accent">
                  <Bot size={22} />
                </div>
                <div>
                  <p className="text-base text-nx-heading font-semibold">
                    {selectedCase ? `Ask about ${selectedCase.name}` : 'Select a case to begin'}
                  </p>
                  <p className="text-sm text-nx-muted mt-1 max-w-sm">
                    I answer using this case's own recorded entities, relationships, evidence, and timeline.
                  </p>
                </div>
                {selectedCase && (
                  <div className="flex flex-wrap justify-center gap-1.5 max-w-md">
                    {SUGGESTED_PROMPTS.map((p) => (
                      <button
                        key={p}
                        onClick={() => ask(p)}
                        className="text-[13px] px-2.5 py-1.5 rounded-full bg-nx-bgAlt/60 border border-nx-border/60 text-nx-text hover:border-nx-accent/40 hover:text-nx-accent transition-colors"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-lg text-sm whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-nx-accent text-nx-bg font-medium'
                      : 'bg-nx-bgAlt/70 border border-nx-border/60 text-nx-text'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 mb-1.5 text-nx-accent">
                      {m.offline ? <WifiOff size={11} /> : <Sparkles size={11} />}
                      <span className="text-[11px] font-bold">
                        {m.offline ? 'Offline lookup' : 'Groq'}
                      </span>
                    </div>
                  )}
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-lg bg-nx-bgAlt/70 border border-nx-border/60 text-nx-muted flex items-center gap-2 text-sm">
                  <Loader2 size={13} className="animate-spin" /> Thinking…
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-3 border-t border-nx-border shrink-0 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={selectedCase ? `Ask about ${selectedCase.name}…` : 'Select a case first…'}
              disabled={!selectedCase}
              className="flex-1 px-3 py-2.5 bg-nx-inputBg border border-nx-border rounded-md text-sm text-nx-text placeholder:text-nx-dim font-sans focus:border-nx-accent focus:outline-none transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || !selectedCase || loading}
              className="p-2.5 bg-nx-accent hover:opacity-90 disabled:opacity-40 text-nx-bg rounded-md transition-colors shrink-0"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
