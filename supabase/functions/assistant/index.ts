/*
 * LocalLift AI — assistant edge function.
 *
 * Secures the third-party AI key server-side; the browser never sees it.
 * POST /assistant   { transcript, preferred_language, intent: 'extract' | 'chat' }
 * Returns structured business fields extracted ONLY from what the user said.
 * If no AI key is configured, falls back to a deterministic local parser so the
 * product still works end-to-end (clearly reported via `engine` in the response).
 */
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

interface ExtractedBusiness {
  name?: string;
  category?: string;
  description_en?: string;
  description_te?: string;
  products_text?: string;
  services_text?: string;
  prices_text?: string;
  opening_hours?: string;
  city?: string;
  highlights?: string[];
  follow_up_question?: string;
  engine: 'openai' | 'local';
}

const PRIORITIZED = [
  'telugu','hindi','tamil','kannada','malayalam','bengali','marathi','gujarati',
  'punjabi','odia','urdu','assamese','english',
];

function localExtract(transcript: string, preferred: string): ExtractedBusiness {
  const text = transcript.trim();
  const lower = text.toLowerCase();
  const nameMatch = text.match(/(?:name is|named|my name is|peru\s*)["']?([\p{L}\s&.]{2,60})["']?/iu);
  const hoursMatch = text.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm)\s*(?:to|-|నుండి|से)\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  const priceMatch = text.match(/(?:₹|rs\.?|rupees)\s*\d+/gi);

  const categories: [string, RegExp][] = [
    ['Food & Tiffin', /tiffin|idli|dosa|food|stall|తిను|ఇడ్లీ|దోస|खाना|इडली/i],
    ['Tailoring', /tailor|stitch|కుట్టు|सिलाई/i],
    ['Vegetables', /vegetable|grocery|కూరగాయ|सब्ज़ी/i],
    ['Electrical & Repair', /electric|repair|wir|ఎలక్ట్రిక్|रिपेयर/i],
  ];
  let category: string | undefined;
  for (const [label, re] of categories) {
    if (re.test(lower)) {
      category = label;
      break;
    }
  }

  const description = text.length > 0 ? text.slice(0, 400) : undefined;

  return {
    name: nameMatch?.[1]?.trim(),
    category,
    description_en: preferred === 'te' ? undefined : description,
    description_te: preferred === 'te' ? description : undefined,
    prices_text: priceMatch ? priceMatch.join(', ') : undefined,
    opening_hours: hoursMatch?.[1],
    highlights: [],
    follow_up_question:
      'Thank you! Could you tell me your shop name and one product or service you offer, with its price?',
    engine: 'local',
  };
}

async function openAiExtract(transcript: string, preferred: string, apiKey: string): Promise<ExtractedBusiness | null> {
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You help street vendors and local service providers create business profiles. Extract ONLY facts explicitly stated by the user from their transcript. Never invent business details. Return strict JSON with keys: name, category, description_en (English), description_te (Telugu), products_text, services_text, prices_text, opening_hours, city, highlights (array of short strings), follow_up_question (one natural question in the user language to gather missing info). Use empty string for unknown fields. Prioritized languages: ' +
              PRIORITIZED.join(', '),
          },
          {
            role: 'user',
            content: `Preferred language: ${preferred}\nTranscript: ${transcript}`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return null;
    const parsed = JSON.parse(content) as Partial<ExtractedBusiness>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : undefined,
      category: typeof parsed.category === 'string' ? parsed.category : undefined,
      description_en: typeof parsed.description_en === 'string' ? parsed.description_en : undefined,
      description_te: typeof parsed.description_te === 'string' ? parsed.description_te : undefined,
      products_text: typeof parsed.products_text === 'string' ? parsed.products_text : undefined,
      services_text: typeof parsed.services_text === 'string' ? parsed.services_text : undefined,
      prices_text: typeof parsed.prices_text === 'string' ? parsed.prices_text : undefined,
      opening_hours: typeof parsed.opening_hours === 'string' ? parsed.opening_hours : undefined,
      city: typeof parsed.city === 'string' ? parsed.city : undefined,
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights.filter((h) => typeof h === 'string') : [],
      follow_up_question:
        typeof parsed.follow_up_question === 'string' ? parsed.follow_up_question : undefined,
      engine: 'openai',
    };
  } catch {
    return null;
  }
}

const NO_INVENT =
  'Use ONLY facts the user supplied. Never invent names, prices, addresses, awards, experience or reviews. If a fact is missing, ask for it. Respond in the requested language.';

async function openAiChat(
  message: string,
  language: string,
  page: string,
  history: { role?: string; text?: string }[],
  apiKey: string
): Promise<string | null> {
  const turns = history
    .filter((h) => (h.role === 'user' || h.role === 'assistant') && typeof h.text === 'string')
    .slice(-8)
    .map((h) => ({ role: h.role as 'user' | 'assistant', content: h.text as string }));
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content:
              'You are LocalLift AI Assistant, a business growth guide for street vendors and local service providers in India. ' +
              NO_INVENT +
              ' Explain registration, voice input, translation, catalogues, QR codes, PDFs, sharing, analytics and profile editing in simple steps. ' +
              'The user is on page: ' +
              page +
              '. Do not claim you saved or published anything. If you do not know, say so. Prioritized languages: ' +
              PRIORITIZED.join(', '),
          },
          ...turns,
          { role: 'user', content: `Reply in language code ${language}. Question: ${message}` },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content : null;
  } catch {
    return null;
  }
}

async function openAiTranslate(text: string, source: string, target: string, apiKey: string): Promise<string | null> {
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0,
        messages: [
          {
            role: 'system',
            content: `Translate from ${source} to ${target}. Return only the translation. Do not add facts.`,
          },
          { role: 'user', content: text },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content.trim() : null;
  } catch {
    return null;
  }
}

async function openAiCompose(
  kind: string,
  facts: Record<string, unknown>,
  language: string,
  apiKey: string
): Promise<string | null> {
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content:
              `Write a short ${kind} for a small local business in language ${language}. ` +
              NO_INVENT +
              ' If the name is missing, refuse and ask for it.',
          },
          { role: 'user', content: JSON.stringify(facts) },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content.trim() : null;
  } catch {
    return null;
  }
}

async function openAiTranscribe(audioBase64: string, mime: string, language: string, apiKey: string): Promise<string | null> {
  try {
    const binary = Uint8Array.from(atob(audioBase64), (c) => c.charCodeAt(0));
    const form = new FormData();
    form.append('file', new Blob([binary], { type: mime || 'audio/webm' }), 'speech.webm');
    form.append('model', 'whisper-1');
    if (language && language !== 'auto') form.append('language', language);
    const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.text === 'string' ? data.text : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  try {
    if (req.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405);
    }
    const body = (await req.json()) as Record<string, unknown>;
    const intent = typeof body.intent === 'string' ? body.intent : 'extract';
    const apiKey = Deno.env.get('OPENAI_API_KEY') ?? '';

    if (intent === 'translate') {
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      const source = typeof body.source === 'string' ? body.source : 'en';
      const target = typeof body.target === 'string' ? body.target : 'en';
      if (!text) return json({ error: 'Missing text' }, 400);
      if (!apiKey) return json({ error: 'OPENAI_API_KEY is not set', code: 'missing_key' }, 501);
      const translation = await openAiTranslate(text, source, target, apiKey);
      if (!translation) return json({ error: 'Translation request failed' }, 502);
      return json({ translation, engine: 'openai' });
    }

    if (intent === 'chat') {
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) return json({ error: 'Missing message' }, 400);
      if (!apiKey) return json({ error: 'OPENAI_API_KEY is not set', code: 'missing_key' }, 501);
      const reply = await openAiChat(
        message,
        typeof body.language === 'string' ? body.language : 'en',
        typeof body.page === 'string' ? body.page : 'home',
        Array.isArray(body.history) ? (body.history as { role?: string; text?: string }[]) : [],
        apiKey
      );
      if (!reply) return json({ error: 'Assistant request failed' }, 502);
      return json({ reply, engine: 'openai' });
    }

    if (intent === 'compose') {
      const facts = body.facts && typeof body.facts === 'object' ? (body.facts as Record<string, unknown>) : {};
      if (!apiKey) return json({ error: 'OPENAI_API_KEY is not set', code: 'missing_key' }, 501);
      const content = await openAiCompose(
        typeof body.kind === 'string' ? body.kind : 'intro',
        facts,
        typeof body.language === 'string' ? body.language : 'en',
        apiKey
      );
      if (!content) return json({ error: 'Compose request failed' }, 502);
      return json({ content, engine: 'openai' });
    }

    if (intent === 'transcribe') {
      const audio = typeof body.audio_base64 === 'string' ? body.audio_base64 : '';
      if (!audio) return json({ error: 'Missing audio' }, 400);
      if (!apiKey) {
        return json(
          {
            error: 'Audio file transcription requires OPENAI_API_KEY on the assistant function. Use microphone dictation instead.',
            code: 'missing_key',
          },
          501
        );
      }
      const transcript = await openAiTranscribe(
        audio,
        typeof body.mime === 'string' ? body.mime : 'audio/webm',
        typeof body.language === 'string' ? body.language : '',
        apiKey
      );
      if (!transcript) return json({ error: 'Transcription failed' }, 502);
      return json({ transcript, engine: 'openai' });
    }

    const transcript = typeof body.transcript === 'string' ? body.transcript : '';
    const preferred = typeof body.preferred_language === 'string' ? body.preferred_language : 'te';
    if (!transcript.trim()) return json({ error: 'Missing transcript' }, 400);
    if (apiKey) {
      const result = await openAiExtract(transcript, preferred, apiKey);
      if (result) return json(result);
    }
    return json(localExtract(transcript, preferred));
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Unexpected error' }, 500);
  }
});
