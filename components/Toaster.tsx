'use client';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useApp } from '@/lib/store';

export default function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} role="status" className="pointer-events-auto flex animate-slide-in items-center gap-2 rounded-md border border-line bg-card px-3 py-2.5 text-[13px] shadow-lg">
          {t.tone === 'ok' ? <CheckCircle2 size={16} className="text-success" /> : <AlertCircle size={16} className="text-danger" />}
          <span>{t.msg}</span>
          <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="ml-1 text-muted hover:text-ink"><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}
