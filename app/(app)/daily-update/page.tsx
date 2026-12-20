'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { MEMBERS, MEMBER_NAMES, type MemberName } from '@/lib/data';
import { addDays } from '@/lib/utils';
import { Field, PageHead, Pill, type Tone } from '@/components/ui';

export default function Daily() {
  const { state, today, now, postDaily } = useApp();
  const [f, setF] = useState({ who: state.user, done: '', next: '', blocker: '' });
  const posts = state.posts.filter(p => p.date === today);
  const y = addDays(today, -1);

  const status = (name: MemberName): { tone: Tone; label: string; info: string } => {
    const m = MEMBERS[name], p = posts.find(x => x.who === name);
    const missed = name === 'Srishti' && !p && (today === state.seedDay || (y >= state.seedDay && !state.posts.some(x => x.who === name && x.date === y)));
    const passed = !!m.deadline && now.getHours() >= m.deadline;
    if (p) return { tone: p.late ? 'amber' : 'green', label: p.late ? 'Posted late' : 'Posted', info: 'Posted at ' + p.time };
    return { tone: missed || passed ? 'red' : 'amber', label: missed || passed ? 'Overdue' : 'Pending', info: m.window ? m.window + (missed ? ' · Missed yesterday' : '') : 'Not posted yet' };
  };
  const order = [...MEMBER_NAMES].sort((a, b) => Number(!!posts.find(p => p.who === b)) - Number(!!posts.find(p => p.who === a)) || 0);
  const mine = posts.find(p => p.who === f.who);

  return (
    <>
      <PageHead title="Daily update" sub="Harshita by 7 PM, Srishti by 12 AM: what got done today and what is next." />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="card flex flex-col gap-4 p-6 lg:col-span-7">
          <h2 className="text-lg font-semibold">Today&apos;s update</h2>
          <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); if (postDaily(f)) setF({ ...f, done: '', next: '', blocker: '' }); }}>
            <Field label="Who"><select className="field" value={f.who} onChange={e => setF({ ...f, who: e.target.value as MemberName })}>{MEMBER_NAMES.map(n => <option key={n} value={n}>{MEMBERS[n].label}</option>)}</select></Field>
            {mine && <p className="rounded bg-warnc px-3 py-2 text-xs text-onwarnc">{f.who} ne aaj ({mine.time}) update de diya hai. Dobara post karne par wo replace ho jayega.</p>}
            <Field label="What got done today"><textarea rows={3} className="field resize-y" value={f.done} onChange={e => setF({ ...f, done: e.target.value })} placeholder="Finished 3 Social Chums posts, sent logo v2 for review" /></Field>
            <Field label="What is next"><textarea rows={2} className="field resize-y" value={f.next} onChange={e => setF({ ...f, next: e.target.value })} placeholder="Resize poster, waiting on brief" /></Field>
            <Field label="Any blockers? (optional)"><input className="field" value={f.blocker} onChange={e => setF({ ...f, blocker: e.target.value })} placeholder="Unclear brief, missing files..." /></Field>
            <div className="flex justify-end"><button className="btn-primary">{mine ? 'Update post' : 'Post update'}</button></div>
          </form>
        </section>

        <section className="card flex flex-col gap-4 p-6 lg:col-span-5">
          <div><h2 className="text-lg font-semibold">Check-in deadlines</h2><p className="text-[13px] text-muted">Daily discipline status across all 5 members</p></div>
          <div className="divide-y divide-line">
            {order.map(n => { const s = status(n); return (
              <div key={n} className="flex items-center justify-between gap-2 py-2"><div><p className="text-[15px] font-semibold">{n}</p><p className="text-[13px] text-muted">{s.info}</p></div><Pill tone={s.tone}>{s.label}</Pill></div>
            ); })}
          </div>
        </section>
      </div>

      <section className="card flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Who posted today</h2><span className="font-mono text-xs text-muted">{posts.length} of 5 posted</span></div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {posts.map((p, i) => (
            <article key={p.who} style={{ animationDelay: `${i * 40}ms` }} className={`flex h-full animate-fade-up flex-col gap-2 rounded border bg-low p-4 text-[13px] ${i === 0 && p.time && posts.length > 3 ? 'border-primary' : 'border-line'}`}>
              <header className="flex items-center justify-between"><span className="text-[15px] font-semibold">{p.who}</span><span className="font-mono text-xs text-muted">{p.time}</span></header>
              <p><b>Done:</b> {p.done}</p>
              {p.next && <p className="text-muted"><b className="text-ink">Next:</b> {p.next}</p>}
              {p.blocker && <p className="text-danger"><b>Blocker:</b> {p.blocker}</p>}
            </article>
          ))}
          {posts.length === 0 && <p className="text-muted">Aaj abhi tak koi update nahi aaya.</p>}
        </div>
      </section>
    </>
  );
}
