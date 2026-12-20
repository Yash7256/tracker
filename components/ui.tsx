'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type Tone = '' | 'green' | 'red' | 'amber' | 'primary';
const toneCls: Record<Tone, string> = {
  '': 'bg-mid text-muted', green: 'bg-successc text-onsuccessc', red: 'bg-dangerc text-ondangerc',
  amber: 'bg-warnc text-onwarnc', primary: 'bg-tint text-primary',
};
export const toneText = (t: Tone) => ({ '': 'text-ink', green: 'text-success', red: 'text-danger', amber: 'text-warn', primary: 'text-primary' }[t]);

export function Pill({ tone = '', mono, children, className = '' }: { tone?: Tone; mono?: boolean; children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${mono ? 'font-mono' : ''} ${toneCls[tone]} ${className}`}>{children}</span>;
}

export function PageHead({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-bold tracking-tight">{title}</h1><p className="text-[13px] text-muted">{sub}</p></div>
      {children}
    </div>
  );
}

/** Number that counts up/down smoothly whenever `value` changes. */
export function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current, t0 = performance.now(), dur = 600;
    if (start === value) return;
    let raf = requestAnimationFrame(function tick(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      const v = Math.round(start + (value - start) * e);
      setShown(v); from.current = v;
      if (p < 1) raf = requestAnimationFrame(tick); else from.current = value;
    });
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown}{suffix}</>;
}

export function Kpi({ label, badge, tone = '', value, suffix, sub, valueTone = '' }: {
  label: string; badge?: ReactNode; tone?: Tone; value: number | string; suffix?: string; sub: ReactNode; valueTone?: Tone;
}) {
  return (
    <article className="card flex h-full flex-col justify-between gap-2 p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex min-h-[22px] items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {badge != null && <Pill tone={tone} mono>{badge}</Pill>}
      </div>
      <div>
        <p className={`font-display text-4xl font-bold leading-[42px] tracking-tight tabular-nums ${toneText(valueTone)}`}>
          {typeof value === 'number' ? <AnimatedNumber value={value} suffix={suffix} /> : value}
        </p>
        <p className="text-[13px] text-muted tabular-nums">{sub}</p>
      </div>
    </article>
  );
}

export function Avatar({ text, tone = 'primary' }: { text: string; tone?: Tone }) {
  return <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${tone === 'primary' ? 'bg-tint text-primary' : toneCls[tone]}`}>{text}</span>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="label">{label}{children}</label>;
}

export function Dropdown({ button, children, align = 'right' }: { button: (open: boolean, toggle: () => void) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      {button(open, () => setOpen(o => !o))}
      {open && <div className={`absolute top-full z-30 mt-1 min-w-[240px] animate-pop rounded-md border border-line bg-card p-1.5 shadow-xl ${align === 'right' ? 'right-0' : 'left-0'}`}>{children(() => setOpen(false))}</div>}
    </div>
  );
}
export const menuItem = 'flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-[13px] transition hover:bg-low';
