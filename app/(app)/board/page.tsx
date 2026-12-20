'use client';
import { useMemo, useState } from 'react';
import { Plus, Search, X, ChevronDown } from 'lucide-react';
import { useApp } from '@/lib/store';
import { BOARD_COLUMNS, CLIENT_NAMES, MEMBERS, MEMBER_NAMES, STATUSES, type Status, type Task } from '@/lib/data';
import { fmt, lateDays } from '@/lib/utils';
import { PageHead, Pill, type Tone } from '@/components/ui';
import TaskModal from '@/components/TaskModal';

const DOT: Record<Status, string> = { todo: 'bg-outline', progress: 'border border-primary bg-tint', review: 'bg-primaryh', feedback: 'bg-primary', done: 'bg-success' };

export default function Board() {
  const { state, today, filters, setFilters, moveTask } = useApp();
  const [modal, setModal] = useState<{ task: Task | null; status?: Status } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<Status | null>(null);

  const list = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return state.tasks.filter(t =>
      (filters.member === 'all' || t.member === filters.member) && (filters.client === 'all' || t.client === filters.client) &&
      (!q || (t.title + t.client + t.member).toLowerCase().includes(q)));
  }, [state.tasks, filters]);
  const done = list.filter(t => t.status === 'done');
  const filtered = filters.member !== 'all' || filters.client !== 'all' || filters.q !== '';

  const badge = (t: Task): [Tone, string] => {
    const late = lateDays(t, today);
    if (t.status === 'feedback') return ['green', t.id === 9 ? 'Sent Fri' : 'Awaiting sign-off'];
    if (late) return ['red', `${late}d late`];
    if (t.due === today) return ['amber', t.member === 'Srishti' ? 'Due 12 AM' : 'Due today'];
    if (t.status === 'todo') return ['', fmt(t.due, { weekday: 'short', day: 'numeric', month: 'short' })];
    return ['green', 'On time'];
  };

  return (
    <>
      <PageHead title="Board" sub="Every task by status. Drag cards between columns, or click a card to edit.">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
            <input value={filters.q} onChange={e => setFilters({ q: e.target.value })} placeholder="Search tasks" aria-label="Search tasks" className="field !w-44 !py-2 !pl-8" />
          </div>
          <select aria-label="Filter by member" value={filters.member} onChange={e => setFilters({ member: e.target.value })} className="field !w-auto !py-2 text-xs font-medium">
            <option value="all">All members</option>{MEMBER_NAMES.map(m => <option key={m}>{m}</option>)}
          </select>
          <select aria-label="Filter by client" value={filters.client} onChange={e => setFilters({ client: e.target.value })} className="field !w-auto !py-2 text-xs font-medium">
            <option value="all">All clients</option>{CLIENT_NAMES.map(c => <option key={c}>{c}</option>)}
          </select>
          {filtered && <button onClick={() => setFilters({ member: 'all', client: 'all', q: '' })} className="btn-ghost"><X size={14} />Clear</button>}
          <button className="btn-primary" onClick={() => setModal({ task: null })}><Plus size={18} />New task</button>
        </div>
      </PageHead>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-4">
        {BOARD_COLUMNS.map(s => {
          const items = list.filter(t => t.status === s);
          return (
            <section key={s} aria-label={STATUSES[s]}
              onDragOver={e => { e.preventDefault(); setOver(s); }}
              onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
              onDrop={e => { e.preventDefault(); if (drag != null) moveTask(drag, s); setDrag(null); setOver(null); }}
              className={`flex min-h-[180px] flex-col gap-2 rounded-md border bg-low p-4 transition-all duration-150 ${over === s && drag != null ? 'border-primary ring-2 ring-primary/30' : 'border-line'}`}>
              <header className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${DOT[s]}`} />
                  <h2 className="font-body text-[15px] font-semibold">{STATUSES[s]}</h2>
                  <Pill mono className="!bg-mid">{items.length}</Pill>
                </div>
                <button onClick={() => setModal({ task: null, status: s })} aria-label={`Add task to ${STATUSES[s]}`} className="btn-ghost !p-1"><Plus size={16} /></button>
              </header>
              {items.map(t => {
                const [tone, text] = badge(t);
                return (
                  <div key={t.id} role="button" tabIndex={0} draggable
                    onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(t.id)); setDrag(t.id); }}
                    onDragEnd={() => { setDrag(null); setOver(null); }}
                    onClick={() => setModal({ task: t })}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setModal({ task: t }); } }}
                    className={`flex animate-pop cursor-grab flex-col gap-2 rounded border border-line bg-card p-4 transition duration-150 hover:-translate-y-0.5 hover:border-primary hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:cursor-grabbing ${drag === t.id ? 'scale-95 opacity-40' : ''}`}>
                    <div className="flex items-center justify-between gap-1"><span className="text-xs font-medium text-primary">{t.client}</span><Pill tone={tone} mono>{text}</Pill></div>
                    <h3 className="text-[15px] font-semibold leading-snug">{t.title}</h3>
                    <p className="text-[13px] text-muted">{t.note || `${t.member} · ${MEMBERS[t.member].slot}`}</p>
                  </div>
                );
              })}
              {items.length === 0 && <p className="rounded border border-dashed border-line py-6 text-center text-xs text-muted">{drag != null ? 'Drop here' : 'No tasks'}</p>}
            </section>
          );
        })}
      </div>

      <details className="card group p-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold"><ChevronDown size={16} className="transition group-open:rotate-180" />Completed tasks ({done.length})</summary>
        <div className="mt-3 divide-y divide-line">
          {done.length === 0 && <p className="text-[13px] text-muted">Open a task and set its status to Completed, ya card ko edit karke done karo.</p>}
          {done.map(t => (
            <div key={t.id} className="flex items-center justify-between gap-3 py-2">
              <span>{t.title} <span className="text-muted">· {t.member} · {t.client}</span>{t.completedLate && <Pill tone="amber" className="ml-2">Late</Pill>}</span>
              <button className="btn-ghost" onClick={() => setModal({ task: t })}>Edit</button>
              <button className="btn-ghost" onClick={() => moveTask(t.id, 'review')}>Reopen</button>
            </div>
          ))}
        </div>
      </details>

      {modal && <TaskModal key={modal.task?.id ?? 'new'} task={modal.task} status={modal.status} onClose={() => setModal(null)} />}
    </>
  );
}
