import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { AssistantChat } from '@/components/AssistantChat';
import type { Route } from '@/App';

export function AssistantWidget({ route }: { route: Route }) {
  const [open, setOpen] = useState(false);
  if (route.name === 'assistant') return null;
  const page = route.name === 'publicProfile' ? 'publicProfile' : route.name;

  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 sm:right-6">
      {open ? (
        <div className="flex h-[min(70vh,560px)] w-[min(100vw-2rem,380px)] flex-col rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-extrabold text-navy-900">LocalLift AI Assistant</p>
              <p className="text-xs text-navy-400">Your Business Growth Guide</p>
            </div>
            <button type="button" className="rounded-lg p-1 text-navy-400 hover:bg-navy-50" onClick={() => setOpen(false)} aria-label="Close assistant">
              <X className="h-4 w-4" />
            </button>
          </div>
          <AssistantChat page={page} />
        </div>
      ) : null}
      <button type="button" className="btn-primary shadow-lift" onClick={() => setOpen((v) => !v)}>
        <MessageCircle className="h-4 w-4" />
        {open ? 'Close' : 'Ask LocalLift'}
      </button>
    </div>
  );
}
