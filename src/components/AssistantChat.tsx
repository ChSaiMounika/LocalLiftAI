import { useEffect, useState } from 'react';
import { Loader2, Mic, Send, Square, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '@/lib/app-context';
import { useVoiceRecorder } from '@/lib/useVoiceRecorder';
import { askAssistant, type ChatTurn } from '@/lib/assistant-api';
import { speechTag } from '@/lib/languages';
import { speakText, stopSpeaking } from '@/lib/speech';
import type { GuideMemory } from '@/lib/guide';
import { Alert } from '@/components/ui';

const WELCOME =
  "Hello! I'm your LocalLift AI business assistant. You can speak or type in your preferred language. I'll help you create your digital business identity, translate conversations and answer your questions.";

const SUGGESTIONS = [
  'What is LocalLift AI?',
  'How can a street vendor register?',
  'How can I generate a QR code?',
  'How can I attract more customers?',
];

export function AssistantChat({ page, large = false }: { page: string; large?: boolean }) {
  const { uiLang, setUiLang } = useApp();
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [memory, setMemory] = useState<GuideMemory>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [engine, setEngine] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const rec = useVoiceRecorder(speechTag(uiLang === 'te' || uiLang === 'hi' ? uiLang : 'en'));

  useEffect(() => {
    rec.changeLang(speechTag(uiLang === 'te' || uiLang === 'hi' ? uiLang : 'en'));
  }, [uiLang, rec]);

  useEffect(() => {
    const live = (rec.transcript + (rec.interim ? ` ${rec.interim}` : '')).trim();
    if (live) setInput(live);
  }, [rec.transcript, rec.interim]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput('');
    rec.reset();
    setError('');
    setWarning('');
    const nextTurns = [...turns, { role: 'user' as const, text: message }];
    setTurns(nextTurns);
    setBusy(true);
    try {
      const result = await askAssistant({
        message,
        page,
        uiLang,
        memory,
        history: nextTurns,
      });
      setMemory(result.memory);
      setEngine(result.engine === 'openai' ? 'OpenAI' : 'Built-in guide');
      setWarning(result.warning ?? '');
      setTurns((cur) => [...cur, { role: 'assistant', text: result.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The assistant could not answer.');
    } finally {
      setBusy(false);
    }
  }

  function play(text: string) {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const lang = uiLang === 'te' || uiLang === 'hi' ? uiLang : 'en';
    const result = speakText(text, speechTag(lang), () => setSpeaking(false));
    if (!result.ok) {
      setError(result.note);
      return;
    }
    setSpeaking(true);
  }

  const recording = rec.state === 'recording';

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-navy-500">
          Reply language
          <select
            className="ml-2 rounded-lg border border-navy-200 px-2 py-1 text-xs font-bold text-navy-800"
            value={uiLang}
            onChange={(e) => setUiLang(e.target.value as 'en' | 'te' | 'hi')}
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>
        </label>
        {engine ? <span className="badge bg-teal-50 text-teal-700">{engine}</span> : null}
      </div>
      <p className="mt-1 text-[11px] leading-snug text-navy-400">
        Telugu, Hindi and English answers come from the built-in guide when no OpenAI key is configured. Other languages are translated only if MyMemory or OpenAI succeeds.
      </p>

      <div className={`mt-3 flex-1 space-y-3 overflow-y-auto pr-1 ${large ? 'min-h-[420px]' : 'max-h-80 min-h-48'}`}>
        <div className="rounded-2xl bg-teal-50 px-3 py-2 text-sm leading-relaxed text-teal-900" dir="auto">
          {WELCOME}
        </div>
        {turns.length === 0 ? (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((q) => (
              <button key={q} type="button" className="rounded-full border border-navy-200 px-3 py-1 text-xs font-semibold text-navy-600 hover:border-teal-400 hover:text-teal-700" onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        ) : null}
        {turns.map((turn, i) => (
          <div key={`${turn.role}-${i}`} className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${turn.role === 'user' ? 'bg-navy-900 text-white' : 'bg-navy-50 text-navy-800'}`} dir="auto">
              <p className="whitespace-pre-wrap">{turn.text}</p>
              {turn.role === 'assistant' ? (
                <button type="button" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-700" onClick={() => play(turn.text)}>
                  {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {speaking ? 'Stop' : 'Read aloud'}
                </button>
              ) : null}
            </div>
          </div>
        ))}
        {busy ? <p className="text-xs text-navy-400">Thinking…</p> : null}
      </div>

      {error ? <div className="mt-2"><Alert kind="error" message={error} /></div> : null}
      {warning ? <div className="mt-2"><Alert kind="info" message={warning} /></div> : null}
      {rec.error ? <div className="mt-2"><Alert kind="error" message={rec.error} /></div> : null}

      <div className="mt-3 flex items-end gap-2">
        <button type="button" className={recording ? 'btn-secondary px-3' : 'btn-secondary px-3'} onClick={() => (recording ? rec.stop() : rec.start())} aria-label={recording ? 'Stop microphone' : 'Start microphone'}>
          {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        <textarea
          rows={2}
          dir="auto"
          className="input-field"
          placeholder="Type or speak a question"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            rec.setTranscriptManual(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
        />
        <button type="button" className="btn-primary px-3" disabled={busy || !input.trim()} onClick={() => send(input)} aria-label="Send">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>
      <button
        type="button"
        className="btn-ghost mt-1 self-start px-2"
        onClick={() => {
          setTurns([]);
          setMemory({});
          setInput('');
          setEngine('');
          stopSpeaking();
          setSpeaking(false);
          rec.reset();
        }}
      >
        <Trash2 className="h-3.5 w-3.5" /> Clear chat
      </button>
    </div>
  );
}
