'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MEMBERS, STATUSES, type AppState, type MemberName, type Status, type Task, type Post, type Weekly, type Monthly, type ClientName } from './data';
import { seedState, seedTasks } from './seed';
import { iso, lateDays, pct, timeNow } from './utils';

const KEY = 'skedio-tracker-next-v1';

export interface Toast { id: number; msg: string; tone: 'ok' | 'err' }
export interface Filters { member: string; client: string; q: string }
export interface TaskInput { id?: number; title: string; client: ClientName; member: MemberName; status: Status; due: string }

interface Ctx {
  state: AppState; ready: boolean; today: string; now: Date;
  overdue: Task[]; week: { done: number; total: number; onTime: number; rate: number };
  baseTasks: Task[];
  filters: Filters; setFilters: (f: Partial<Filters>) => void;
  toasts: Toast[]; toast: (msg: string, tone?: Toast['tone']) => void; dismissToast: (id: number) => void;
  setUser: (u: MemberName) => void;
  saveTask: (t: TaskInput) => void; deleteTask: (id: number) => void; moveTask: (id: number, s: Status) => void;
  postDaily: (d: { who: MemberName; done: string; next: string; blocker: string }) => boolean;
  saveWeekly: (w: Weekly) => void; saveMonthly: (m: Omit<Monthly, 'rate'>) => void;
  reset: () => void; importData: (json: string) => boolean;
}
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error('useApp outside provider'); return c; };

function applyStatus(t: Task, status: Status, today: string) {
  if (status === 'done' && t.status !== 'done') t.completedLate = lateDays(t, today) > 0;
  if (status !== t.status) delete t.note;
  t.status = status;
}
const valid = (d: any): d is AppState =>
  d && ['tasks', 'posts', 'weekly', 'monthly'].every(k => Array.isArray(d[k])) && d.checkins && d.user in MEMBERS;

export function AppProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState<Date | null>(null);
  const [state, setState] = useState<AppState | null>(null);
  const [filters, setF] = useState<Filters>({ member: 'all', client: 'all', q: '' });
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Load once on the client (avoids server/client hydration mismatch)
  useEffect(() => {
    const d = new Date(); setNow(d);
    let s: AppState | null = null;
    try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (valid(raw)) s = raw; } catch {}
    setState(s ?? seedState(iso(d)));
  }, []);
  useEffect(() => { if (state) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, [state]);
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(i); }, []);

  const today = now ? iso(now) : '';
  const toast = useCallback((msg: string, tone: Toast['tone'] = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t.slice(-3), { id, msg, tone }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts(t => t.filter(x => x.id !== id)), []);
  const upd = useCallback((fn: (s: AppState) => AppState) => setState(s => (s ? fn(s) : s)), []);

  const derived = useMemo(() => {
    if (!state) return null;
    const overdue = state.tasks.filter(t => lateDays(t, today) > 0);
    const doneList = state.tasks.filter(t => t.status === 'done');
    const added = state.tasks.filter(t => t.id > 10).length;
    const total = 23 + added, onTime = 18 + doneList.filter(t => !t.completedLate).length;
    return { overdue, week: { done: 18 + doneList.length, total, onTime, rate: pct(onTime, total) }, baseTasks: seedTasks(today) };
  }, [state, today]);

  if (!state || !now || !derived) return <div className="grid min-h-screen place-items-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-primary" /></div>;

  const ctx: Ctx = {
    state, ready: true, today, now, ...derived, filters,
    setFilters: f => setF(p => ({ ...p, ...f })),
    toasts, toast, dismissToast,
    setUser: user => { upd(s => ({ ...s, user })); toast('Signed in as ' + user); },
    saveTask: d => {
      upd(s => {
        if (d.id) return { ...s, tasks: s.tasks.map(t => { if (t.id !== d.id) return t; const n: Task = { ...t, title: d.title, client: d.client, member: d.member, due: d.due }; if (t.member !== d.member) delete n.note; applyStatus(n, d.status, today); return n; }) };
        const n: Task = { id: Math.max(10, ...s.tasks.map(t => t.id)) + 1, title: d.title, client: d.client, member: d.member, due: d.due, status: 'todo' };
        applyStatus(n, d.status, today);
        return { ...s, tasks: [...s.tasks, n] };
      });
      toast(d.id ? 'Task saved' : 'Task created');
    },
    deleteTask: id => { upd(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== id) })); toast('Task deleted'); },
    moveTask: (id, status) => {
      upd(s => ({ ...s, tasks: s.tasks.map(t => { if (t.id !== id || t.status === status) return t; const n = { ...t }; applyStatus(n, status, today); return n; }) }));
      toast('Moved to ' + STATUSES[status]);
    },
    postDaily: d => {
      if (!d.done.trim()) { toast('"What got done today" bharna zaroori hai', 'err'); return false; }
      upd(s => {
        const i = s.posts.findIndex(p => p.who === d.who && p.date === today);
        const dl = MEMBERS[d.who].deadline;
        const late = i >= 0 ? s.posts[i].late : !!dl && now.getHours() >= dl;
        const post: Post = { ...d, done: d.done.trim(), next: d.next.trim(), blocker: d.blocker.trim(), date: today, time: timeNow(new Date()), late };
        const posts = s.posts.filter((_, k) => k !== i);
        const checkins = i >= 0 ? s.checkins : { total: s.checkins.total + 1, onTime: s.checkins.onTime + (late ? 0 : 1) };
        return { ...s, posts: [post, ...posts], checkins };
      });
      toast(state.posts.some(p => p.who === d.who && p.date === today) ? 'Update edited' : 'Update posted');
      return true;
    },
    saveWeekly: w => { upd(s => ({ ...s, weekly: [w, ...s.weekly.filter(x => !(x.week === w.week && x.who === w.who))] })); toast('Weekly update saved'); },
    saveMonthly: m => {
      upd(s => {
        const old = s.monthly.find(x => x.month === m.month && x.who === m.who);
        const rate = old ? old.rate : m.month === today.slice(0, 7) ? 82 : null;
        return { ...s, monthly: [{ ...m, rate }, ...s.monthly.filter(x => x !== old)] };
      });
      toast('Monthly review published');
    },
    reset: () => { setState(seedState(today)); toast('Demo data restored'); },
    importData: json => {
      try { const d = JSON.parse(json); if (!valid(d)) throw 0; setState(d); toast('Backup imported'); return true; }
      catch { toast('Ye valid backup file nahi hai', 'err'); return false; }
    },
  };
  return <AppCtx.Provider value={ctx}>{children}</AppCtx.Provider>;
}
