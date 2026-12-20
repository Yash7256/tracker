import type { Task } from './data';

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseD = (s: string) => new Date(s + 'T00:00:00');
export const addDays = (s: string, n: number) => { const d = parseD(s); d.setDate(d.getDate() + n); return iso(d); };
export const monday = (s: string) => addDays(s, -((parseD(s).getDay() + 6) % 7));
export const fmt = (s: string, o: Intl.DateTimeFormatOptions) => parseD(s).toLocaleDateString('en-GB', o);
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 100);
export const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const weekLabel = (w: string) => 'Week of ' + fmt(w, { day: 'numeric', month: 'short', year: 'numeric' });
export const monthLabel = (m: string) => fmt(m + '-01', { month: 'long', year: 'numeric' });
export const prevMonth = (m: string) => { const d = parseD(m + '-01'); d.setMonth(d.getMonth() - 1); return iso(d).slice(0, 7); };

export function lateDays(t: Task, today: string) {
  if (t.status === 'done' || t.status === 'feedback') return 0;
  return Math.max(0, Math.round((parseD(today).getTime() - parseD(t.due).getTime()) / 864e5));
}
export const timeNow = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const csvCell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // neutralise spreadsheet formulas
  return '"' + s.replace(/"/g, '""') + '"';
};
export const toCsv = (rows: unknown[][]) => '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n');
export function download(name: string, text: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
