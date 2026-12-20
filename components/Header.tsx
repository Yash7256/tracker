'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Download, MessageSquare, ChevronDown, Moon, Sun, FileSpreadsheet, FileJson, Upload, RotateCcw, Check } from 'lucide-react';
import { useApp } from '@/lib/store';
import { MEMBER_NAMES, STATUSES, type MemberName } from '@/lib/data';
import { download, lateDays, toCsv } from '@/lib/utils';
import { Dropdown, menuItem } from './ui';

const NAV = [
  ['/dashboard', 'Dashboard'], ['/board', 'Board'], ['/daily-update', 'Daily update'],
  ['/weekly-update', 'Weekly update'], ['/monthly-update', 'Monthly update'],
] as const;

export default function Header() {
  const path = usePathname(), router = useRouter();
  const { state, today, overdue, setUser, setFilters, reset, importData } = useApp();
  const file = useRef<HTMLInputElement>(null);
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);
  const toggleTheme = () => {
    const next = !dark; setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('skedio-theme', next ? 'dark' : 'light'); } catch {}
  };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-card/90 backdrop-blur">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 pt-2 lg:h-14 lg:flex-nowrap lg:pt-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-bold tracking-tight">Skédio</span>
            <span className="text-line">|</span>
            <span className="text-[13px] text-muted">Tracker</span>
          </div>
          <nav aria-label="Primary" className="order-3 -mb-px flex h-11 w-full gap-4 overflow-x-auto lg:order-none lg:h-14 lg:w-auto lg:flex-1">
            {NAV.map(([href, label]) => {
              const active = path === href;
              return (
                <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center whitespace-nowrap px-1 text-sm font-medium transition-colors ${active ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                  {label}
                  <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left rounded-full bg-primary transition-transform duration-200 ${active ? 'scale-x-100' : 'scale-x-0'}`} />
                </Link>
              );
            })}
          </nav>
          <label className="ml-auto flex items-center gap-2 text-[13px] text-muted">
            <span className="hidden sm:inline">Signed in as</span>
            <select value={state.user} onChange={e => setUser(e.target.value as MemberName)} aria-label="Active team member"
              className="rounded border border-line bg-card px-2 py-1 text-xs font-medium text-ink outline-none focus:border-primary focus:ring-1 focus:ring-primary">
              {MEMBER_NAMES.map(n => <option key={n}>{n}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-1 flex items-center justify-end gap-3 border-t border-line py-2">
          <button onClick={toggleTheme} className="btn-ghost" aria-label="Toggle dark mode">{dark ? <Sun size={16} /> : <Moon size={16} />}{dark ? 'Light' : 'Dark'}</button>

          <Dropdown button={(open, toggle) => (
            <button onClick={toggle} aria-label="Delay alerts" aria-expanded={open} className="btn-ghost relative">
              <MessageSquare size={18} />
              {overdue.length > 0 && <span className="h-2 w-2 animate-pulse-ring rounded-full bg-danger" />}
              <ChevronDown size={16} />
            </button>
          )}>
            {close => overdue.length === 0
              ? <p className="px-2.5 py-2 text-[13px] text-muted">No delays 🎉</p>
              : <>
                  <p className="px-2.5 pb-1 pt-1.5 text-xs font-medium text-muted">{overdue.length} overdue</p>
                  {overdue.map(t => (
                    <button key={t.id} className={menuItem + ' flex-col !items-start !gap-0'} onClick={() => { setFilters({ member: t.member, client: 'all', q: '' }); close(); router.push('/board'); }}>
                      <span><b>{t.member}</b> · <span className="text-danger">{lateDays(t, today)}d late</span></span>
                      <span className="text-muted">{t.title}</span>
                    </button>
                  ))}
                </>}
          </Dropdown>

          <Dropdown button={(open, toggle) => (
            <button onClick={toggle} aria-expanded={open} className="btn-ghost !text-ink"><Download size={18} />Export</button>
          )}>
            {close => <>
              <button className={menuItem} onClick={() => { download(`skedio-tasks-${today}.csv`, toCsv([['Title', 'Client', 'Member', 'Status', 'Due', 'Days late'], ...state.tasks.map(t => [t.title, t.client, t.member, STATUSES[t.status], t.due, lateDays(t, today)])]), 'text/csv'); close(); }}><FileSpreadsheet size={16} />Tasks (CSV)</button>
              <button className={menuItem} onClick={() => { download(`skedio-backup-${today}.json`, JSON.stringify(state, null, 2), 'application/json'); close(); }}><FileJson size={16} />Full backup (JSON)</button>
              <button className={menuItem} onClick={() => { file.current?.click(); close(); }}><Upload size={16} />Import backup</button>
              <button className={menuItem + ' text-danger'} onClick={() => { if (confirm('Saara data delete karke demo data wapas laayein?')) reset(); close(); }}><RotateCcw size={16} />Reset demo data</button>
            </>}
          </Dropdown>
          <input ref={file} type="file" accept=".json" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) importData(await f.text()); e.target.value = ''; }} />
        </div>
      </div>
    </header>
  );
}
