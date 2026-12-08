/** Browser text-to-speech. Voices depend on the operating system. */

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakText(text: string, lang: string, onEnd?: () => void): { ok: boolean; note: string } {
  if (!canSpeak()) {
    return { ok: false, note: 'This browser cannot play speech. Copy the text or try Chrome or Edge.' };
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const tag = lang.includes('-') ? lang : `${lang}-IN`;
  utterance.lang = tag;
  const voices = synth.getVoices();
  const prefix = tag.slice(0, 2).toLowerCase();
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (match) utterance.voice = match;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  synth.speak(utterance);
  if (!match) {
    return {
      ok: true,
      note: `No ${tag} voice is installed on this device. Playback uses the default voice, which may pronounce the text incorrectly.`,
    };
  }
  return { ok: true, note: '' };
}
