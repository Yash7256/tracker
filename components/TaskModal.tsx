'use client';
import { useEffect, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { CLIENT_NAMES, MEMBERS, MEMBER_NAMES, STATUSES, type Status, type Task } from '@/lib/data';
import { useApp } from '@/lib/store';
import { Field } from './ui';

export default function TaskModal({ task, status, onClose }: { task: Task | null; status?: Status; onClose: () => void }) {
  const { state, today, saveTask, deleteTask, toast } = useApp();
  const [f, setF] = useState({
    title: task?.title ?? '', client: task?.client ?? 'Social Chums', member: task?.member ?? state.user,
    status: task?.status ?? status ?? 'todo', due: task?.due ?? today,
  });
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF(p => ({ ...p, [k]: v }));

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4 backdrop-blur-[2px]" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-label={task ? 'Edit task' : 'New task'} className="card flex w-full max-w-md animate-pop flex-col gap-4 p-6 shadow-2xl"
        onSubmit={e => {
          e.preventDefault();
          if (!f.title.trim()) return toast('Title likhna zaroori hai', 'err');
          saveTask({ ...f, title: f.title.trim(), id: task?.id }); onClose();
        }}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{task ? 'Edit task' : 'New task'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn-ghost"><X size={16} /></button>
        </div>
        <Field label="Title"><input autoFocus className="field" value={f.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Pricing page redesign" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Client"><select className="field" value={f.client} onChange={e => set('client', e.target.value as typeof f.client)}>{CLIENT_NAMES.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Member"><select className="field" value={f.member} onChange={e => set('member', e.target.value as typeof f.member)}>{MEMBER_NAMES.map(m => <option key={m} value={m}>{MEMBERS[m].label}</option>)}</select></Field>
          <Field label="Status"><select className="field" value={f.status} onChange={e => set('status', e.target.value as Status)}>{(Object.keys(STATUSES) as Status[]).map(s => <option key={s} value={s}>{STATUSES[s]}</option>)}</select></Field>
          <Field label="Due date"><input type="date" required className="field" value={f.due} onChange={e => set('due', e.target.value)} /></Field>
        </div>
        <div className="flex items-center gap-2">
          {task && <button type="button" className="btn-ghost !text-danger" onClick={() => { if (confirm('Delete this task?')) { deleteTask(task.id); onClose(); } }}><Trash2 size={14} />Delete</button>}
          <span className="flex-1" />
          <button type="button" className="btn-ghost !px-3 !py-2 !text-sm" onClick={onClose}>Cancel</button>
          <button className="btn-primary">Save</button>
        </div>
      </form>
    </div>
  );
}
