import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, Languages, Loader2, Mic, Square, Trash2, Volume2, VolumeX } from 'lucide-react';
import { LANGUAGES, speechTag } from '@/lib/languages';
import { useVoiceRecorder } from '@/lib/useVoiceRecorder';
import { speakText, stopSpeaking } from '@/lib/speech';
import { transcribeFile, translateText } from '@/lib/assistant-api';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/lib/app-context';
import { Alert } from '@/components/ui';

interface HistItem {
  id: string;
  source: string;
  target: string;
  original: string;
  translation: string;
  at: string;
}

const HISTORY_KEY = 'll-tr-history';

function readLocal(): HistItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as HistItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function TranslatorPanel({ compact = false }: { compact?: boolean }) {
  const { profile } = useApp();
  const [source, setSource] = useState('te');
  const [target, setTarget] = useState('en');
  const [text, setText] = useState('');
  const [output, setOutput] = useState('');
  const [engine, setEngine] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [history, setHistory] = useState<HistItem[]>([]);
  const rec = useVoiceRecorder(speechTag(source));

  useEffect(() => {
    rec.changeLang(speechTag(source));
  }, [source, rec]);

  useEffect(() => {
    const live = (rec.transcript + (rec.interim ? ` ${rec.interim}` : '')).trim();
    if (live) setText(live);
  }, [rec.transcript, rec.interim]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      const local = readLocal();
      if (!profile?.user_id) {
        if (!cancel) setHistory(local);
        return;
      }
      const { data } = await supabase
        .from('sessions')
        .select('id, transcript, detected_language, ai_output, created_at')
        .eq('user_id', profile.user_id)
        .order('created_at', { ascending: false })
        .limit(40);
      const remote: HistItem[] = [];
      for (const row of data ?? []) {
        const outputJson = row.ai_output as { kind?: string; target?: string; translation?: string } | null;
        if (outputJson?.kind !== 'translation' || !outputJson.translation) continue;
        remote.push({
          id: row.id as string,
          source: (row.detected_language as string) || 'en',
          target: outputJson.target || 'en',
          original: row.transcript as string,
          translation: outputJson.translation,
          at: row.created_at as string,
        });
      }
      if (!cancel) setHistory(remote.length ? remote : local);
    })();
    return () => {
      cancel = true;
    };
  }, [profile?.user_id]);

  const sourceLang = useMemo(() => LANGUAGES.find((l) => l.code === source), [source]);

  function persist(item: HistItem) {
    const next = [item, ...readLocal()].slice(0, 30);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    setHistory((h) => [item, ...h.filter((x) => x.id !== item.id)].slice(0, 30));
    if (profile?.user_id) {
      supabase
        .from('sessions')
        .insert({
          user_id: profile.user_id,
          transcript: item.original,
          detected_language: item.source,
          ai_output: { kind: 'translation', target: item.target, translation: item.translation },
          status: 'draft',
        })
        .then(() => undefined);
    }
  }

  async function runTranslate(value = text) {
    setBusy(true);
    setError('');
    setNote('');
    try {
      const result = await translateText(value, source, target);
      setOutput(result.text);
      setEngine(result.engine === 'openai' ? 'OpenAI' : 'MyMemory');
      persist({
        id: crypto.randomUUID(),
        source,
        target,
        original: value.trim(),
        translation: result.text,
        at: new Date().toISOString(),
      });
    } catch (err) {
      setOutput('');
      setEngine('');
      setError(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setBusy(false);
    }
  }

  function play(value: string, lang: string) {
    stopSpeaking();
    const result = speakText(value, lang, () => setSpeaking(false));
    if (!result.ok) {
      setError(result.note);
      return;
    }
    setSpeaking(true);
    setNote(result.note);
  }

  async function onFile(file: File) {
    setBusy(true);
    setError('');
    try {
      const transcript = await transcribeFile(file, source);
      setText(transcript);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not transcribe that file.');
    } finally {
      setBusy(false);
    }
  }

  async function clearHistory() {
    localStorage.removeItem(HISTORY_KEY);
    if (profile?.user_id && history.length) {
      const ids = history.map((h) => h.id);
      await supabase.from('sessions').delete().in('id', ids);
    }
    setHistory([]);
  }

  const recording = rec.state === 'recording';

  return (
    <div className={compact ? '' : 'card p-6 sm:p-8'}>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <label className="block">
          <span className="label-text">I am speaking</span>
          <select className="input-field" value={source} onChange={(e) => setSource(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} · {l.label}
                {l.translate ? '' : ' (speech only)'}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn-secondary h-11"
          onClick={() => {
            setSource(target);
            setTarget(source);
            setText(output);
            setOutput(text);
          }}
          aria-label="Swap languages"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <label className="block">
          <span className="label-text">Translate into</span>
          <select className="input-field" value={target} onChange={(e) => setTarget(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} · {l.label}
                {l.translate ? '' : ' (no written translation)'}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-navy-400">
        Live speech uses the browser recogniser (best in Chrome and Edge) for {sourceLang?.label}. Automatic language detection is not reliable in this browser, so pick the speaking language. Written translation uses MyMemory, or OpenAI when that key is configured on the server. Odia and Assamese are listed for speech only.
      </p>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between">
          <label className="label-text" htmlFor="source-text">Speech or text</label>
          {recording ? <span className="text-xs font-semibold text-red-600">Listening…</span> : null}
        </div>
        <textarea
          id="source-text"
          dir="auto"
          rows={compact ? 3 : 4}
          className="input-field leading-relaxed"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            rec.setTranscriptManual(e.target.value);
          }}
          placeholder="Speak or type here. You can edit the transcription before translating."
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className={recording ? 'btn-secondary' : 'btn-primary'}
          onClick={() => (recording ? rec.stop() : rec.start())}
        >
          {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {recording ? 'Stop' : 'Speak'}
        </button>
        <button type="button" className="btn-primary" disabled={busy || !text.trim()} onClick={() => runTranslate()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
          Translate
        </button>
        <label className="btn-secondary cursor-pointer">
          Upload audio
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFile(file);
              e.target.value = '';
            }}
          />
        </label>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            rec.reset();
            setText('');
            setOutput('');
            setError('');
            setNote('');
            stopSpeaking();
            setSpeaking(false);
          }}
        >
          Clear
        </button>
      </div>
      {rec.error ? <div className="mt-3"><Alert kind="error" message={rec.error} /></div> : null}
      {error ? <div className="mt-3"><Alert kind="error" message={error} /></div> : null}

      <div className="mt-5 rounded-2xl bg-navy-50 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-navy-900">Translation</p>
          {engine ? <span className="badge bg-white text-navy-500">{engine}</span> : null}
        </div>
        <p className="mt-2 min-h-12 whitespace-pre-wrap text-sm leading-relaxed text-navy-800" dir="auto">
          {output || 'The translation will appear here.'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-secondary"
            disabled={!output}
            onClick={() => (speaking ? (stopSpeaking(), setSpeaking(false)) : play(output, speechTag(target)))}
          >
            {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {speaking ? 'Stop audio' : 'Play'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={!output}
            onClick={() => navigator.clipboard.writeText(output)}
          >
            <Copy className="h-4 w-4" /> Copy
          </button>
        </div>
        {note ? <p className="mt-2 text-xs text-navy-400">{note}</p> : null}
      </div>

      {history.length ? (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900">Recent translations</h3>
            <button type="button" className="btn-ghost" onClick={clearHistory}>
              <Trash2 className="h-4 w-4" /> Clear history
            </button>
          </div>
          <ul className="mt-2 space-y-2">
            {history.slice(0, compact ? 3 : 8).map((item) => (
              <li key={item.id} className="rounded-xl border border-navy-100 px-3 py-2 text-sm">
                <p className="text-navy-400" dir="auto">{item.original}</p>
                <p className="mt-1 font-medium text-navy-800" dir="auto">{item.translation}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" className="btn-ghost px-2 py-1" onClick={() => play(item.translation, speechTag(item.target))}>
                    <Volume2 className="h-3.5 w-3.5" /> Replay
                  </button>
                  <button type="button" className="btn-ghost px-2 py-1" onClick={() => navigator.clipboard.writeText(item.translation)}>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-navy-400">Audio is not stored. Signed-in history is saved as text on your account. Otherwise it stays in this browser.</p>
        </div>
      ) : null}
    </div>
  );
}
