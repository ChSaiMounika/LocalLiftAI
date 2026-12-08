import { languageByCode } from './languages';
import { draftFromFacts, guideReply, type GuideMemory } from './guide';

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

function endpoint(): string {
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/assistant`;
}

async function postAssistant(body: unknown): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(endpoint(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok || !data) return data;
    return data;
  } catch {
    return null;
  }
}

function chunk(text: string, size = 420): string[] {
  const parts: string[] = [];
  let rest = text.trim();
  while (rest.length > size) {
    const slice = rest.slice(0, size);
    const cut = Math.max(slice.lastIndexOf(' '), slice.lastIndexOf('।'), slice.lastIndexOf('.'));
    const at = cut > 80 ? cut : size;
    parts.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

export async function translateText(
  text: string,
  source: string,
  target: string
): Promise<{ text: string; engine: 'openai' | 'mymemory' }> {
  const clean = text.trim();
  if (!clean) throw new Error('Enter or speak something to translate.');
  if (source === target) return { text: clean, engine: 'mymemory' };

  const remote = await postAssistant({ intent: 'translate', text: clean, source, target });
  if (remote && typeof remote.translation === 'string' && remote.translation.trim() && !remote.error) {
    return {
      text: remote.translation,
      engine: remote.engine === 'openai' ? 'openai' : 'mymemory',
    };
  }
  if (remote && typeof remote.error === 'string' && remote.code === 'unsupported_language') {
    throw new Error(remote.error);
  }

  const src = languageByCode(source);
  const tgt = languageByCode(target);
  if (!src?.translate || !tgt?.translate) {
    const name = !src?.translate ? src?.label ?? source : tgt?.label ?? target;
    throw new Error(
      `${name} is not offered by the current translation provider (MyMemory). Speech recognition in Chrome or Edge may still accept it. Set OPENAI_API_KEY on the assistant function for broader translation.`
    );
  }

  const pieces: string[] = [];
  for (const part of chunk(clean)) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(part)}&langpair=${source}|${target}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Translation failed (${res.status}). Check your connection and retry.`);
    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
      responseStatus?: number;
    };
    const translated = data.responseData?.translatedText?.trim() ?? '';
    if (!translated || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) {
      throw new Error(
        'The free translation quota was reached or the phrase was rejected. Try a shorter sentence, or set OPENAI_API_KEY as a Supabase secret and redeploy the assistant function.'
      );
    }
    pieces.push(translated);
  }
  return { text: pieces.join(' '), engine: 'mymemory' };
}

export async function askAssistant(input: {
  message: string;
  page: string;
  uiLang: string;
  memory: GuideMemory;
  history: ChatTurn[];
}): Promise<{ reply: string; engine: 'openai' | 'guide'; memory: GuideMemory; warning?: string }> {
  const remote = await postAssistant({
    intent: 'chat',
    message: input.message,
    language: input.uiLang,
    page: input.page,
    history: input.history.slice(-8),
  });
  if (remote && typeof remote.reply === 'string' && remote.reply.trim()) {
    return {
      reply: remote.reply,
      engine: remote.engine === 'openai' ? 'openai' : 'guide',
      memory: input.memory,
    };
  }

  const local = guideReply(input.message, {
    page: input.page,
    uiLang: input.uiLang,
    memory: input.memory,
  });
  if (local.lang === 'en' || local.lang === 'te' || local.lang === 'hi') {
    return { reply: local.reply, engine: 'guide', memory: local.memory };
  }
  try {
    const translated = await translateText(local.reply, 'en', local.lang);
    return { reply: translated.text, engine: 'guide', memory: local.memory };
  } catch (err) {
    return {
      reply: local.reply,
      engine: 'guide',
      memory: local.memory,
      warning:
        err instanceof Error
          ? `${err.message} Showing the English guide answer.`
          : 'Translation failed. Showing the English guide answer.',
    };
  }
}

export async function composeContent(input: {
  kind: 'intro' | 'promo' | 'whatsapp' | 'social' | 'product';
  facts: Parameters<typeof draftFromFacts>[1];
  language: string;
}): Promise<{ text: string; missing: string[]; engine: 'openai' | 'facts' }> {
  const local = draftFromFacts(input.kind, input.facts);
  const remote = await postAssistant({
    intent: 'compose',
    kind: input.kind,
    facts: input.facts,
    language: input.language,
  });
  if (remote && typeof remote.content === 'string' && remote.content.trim() && remote.engine === 'openai') {
    return { text: remote.content, missing: local.missing, engine: 'openai' };
  }
  let text = local.text;
  if (input.language !== 'en' && local.missing.length === 0 && text && !text.startsWith('Add at least')) {
    try {
      const translated = await translateText(text, 'en', input.language);
      text = translated.text;
    } catch {
      text = `${local.text}\n\n(Translation to ${input.language} failed. This English draft uses only your facts.)`;
    }
  }
  return { text, missing: local.missing, engine: 'facts' };
}

export async function transcribeFile(file: File, language: string): Promise<string> {
  if (file.size > 8 * 1024 * 1024) throw new Error('Choose an audio file under 8 MB.');
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  const audio_base64 = btoa(binary);
  const remote = await postAssistant({
    intent: 'transcribe',
    audio_base64,
    mime: file.type || 'audio/webm',
    language,
  });
  if (remote && typeof remote.transcript === 'string') return remote.transcript;
  if (remote && typeof remote.error === 'string') throw new Error(remote.error);
  throw new Error(
    'Audio file transcription needs the assistant function redeployed with the OPENAI_API_KEY secret. Microphone dictation in Chrome or Edge still works without that key.'
  );
}
