import { useState, type FormEvent, type ReactNode } from 'react';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 w-full ${wide ? 'max-w-2xl' : 'max-w-md'} animate-fade-up overflow-hidden rounded-2xl bg-white shadow-card`}
      >
        <div className="flex items-center justify-between border-b border-navy-100 px-6 py-4">
          <h3 className="text-lg font-bold text-navy-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-navy-400 transition-colors hover:bg-navy-50 hover:text-navy-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Alert({ kind, message }: { kind: 'error' | 'success' | 'info'; message: string }) {
  if (!message) return null;
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-700',
    success: 'border-leaf-200 bg-leaf-50 text-leaf-700',
    info: 'border-teal-200 bg-teal-50 text-teal-700',
  };
  const Icon = kind === 'error' ? AlertCircle : kind === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${styles[kind]}`} role="alert">
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-teal-200 border-t-teal-600" />
      {label ? <p className="text-sm text-navy-400">{label}</p> : null}
    </div>
  );
}

export function Badge({ children, tone = 'teal' }: { children: ReactNode; tone?: 'teal' | 'amber' | 'gray' }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    gray: 'bg-navy-100 text-navy-600',
  };
  return <span className={`badge ${tones[tone]}`}>{children}</span>;
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="label-text">
        {label}
        {required ? <span className="text-teal-600"> *</span> : null}
      </label>
      <input
        className="input-field"
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(e: FormEvent<HTMLInputElement>) => onChange((e.target as HTMLInputElement).value)}
      />
    </div>
  );
}
