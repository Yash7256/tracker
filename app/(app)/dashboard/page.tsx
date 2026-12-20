'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/store';
import { CLIENTS, MEMBERS, type ClientName, type MemberName } from '@/lib/data';
import { fmt, lateDays, monday, monthLabel, pct, plural } from '@/lib/utils';
import { Avatar, Kpi, PageHead, Pill, toneText, type Tone } from '@/components/ui';

type Range = 'week' | 'month' | 'all';
const open = (list: { status: string }[]) => list.filter(t => t.status !== 'done').length;

export default function Dashboard() {
  const { state, today, overdue, week, baseTasks, setFilters } = useApp();
  const router = useRouter();
  const [range, setRange] = useState<Range>('week');
  const c = state.checkins;
  const odSub = (['Akash', 'Pranav', 'Aman', 'Harshita', 'Srishti'] as MemberName[])
    .map(m => [m, overdue.filter(t => t.member === m).length] as const).filter(x => x[1]).map(([m, n]) => `${n} ${m}`).join(' · ') || 'Nothing pending';

  const R = {
    week: { sub: `Week of ${fmt(monday(today), { day: 'numeric', month: 'short' })} · 5 team members · 4 active clients`, rate: week.rate, delta: '-6%', tone: 'amber' as Tone, rateSub: `${week.onTime} of ${week.total} tasks on schedule`, done: week.done, dd: '+4', doneSub: 'Social Chums, Edios & Chisel UI', od: overdue.length, odSub, ck: pct(c.onTime, c.total), ckSub: `${c.onTime} of ${c.total} standups posted on time` },
    month: { sub: `${monthLabel(today.slice(0, 7))} · Monthly delivery record`, rate: 82, delta: '+3%', tone: 'green' as Tone, rateSub: '74 of 90 tasks on schedule', done: 74, dd: '+12', doneSub: 'Across 4 active client retainers', od: 7, odSub: '4 Harshita · 3 Srishti', ck: 88, ckSub: '88 of 100 standups posted on time' },
    all: { sub: 'Year 1 (Dec 2025 – Dec 2026) · Annual studio record', rate: 85, delta: '+9%', tone: 'green' as Tone, rateSub: '412 of 485 deliverables on schedule', done: 412, dd: 'Year 1', doneSub: 'Social Chums, Edios, Chisel UI, HAO Cabs', od: 24, odSub: 'Avg delay: 1.4 days', ck: 91, ckSub: 'Consistent since Q3 rollout' },
  }[range];

  const goBoard = (f: { member?: string; client?: string }) => { setFilters({ member: 'all', client: 'all', q: '', ...f }); router.push('/board'); };

  return (
    <>
      <PageHead title="Dashboard" sub={R.sub}>
        <div role="group" aria-label="Timeframe" className="relative inline-flex rounded border border-line bg-card p-0.5">
          {([['week', 'This week'], ['month', 'This month'], ['all', 'All time']] as const).map(([k, l]) => (
            <button key={k} onClick={() => setRange(k)} className={`rounded-sm px-4 py-1.5 text-xs font-medium transition-all duration-150 ${range === k ? 'bg-tint text-primary shadow-sm' : 'text-muted hover:text-ink'}`}>{l}</button>
          ))}
        </div>
      </PageHead>

      {overdue.length ? (
        <section aria-label="Delay alerts" className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-line bg-dangerc px-4 py-2 text-ondangerc">
          <div className="flex items-center gap-2"><Clock size={20} className="shrink-0" />
            <p className="text-[13px]"><strong>{plural(overdue.length, 'deliverable')} overdue:</strong> {overdue.map(t => `${t.member} – ${t.title} (${lateDays(t, today)}d)`).join('; ')}</p></div>
          <Link href="/board" onClick={() => setFilters({ member: 'all', client: 'all', q: '' })} className="inline-flex items-center gap-1 rounded border border-line bg-card px-2 py-1 text-xs font-medium text-ink transition hover:bg-low">Review overdue <ArrowRight size={14} /></Link>
        </section>
      ) : (
        <section className="flex items-center gap-2 rounded-md border border-line bg-successc px-4 py-2 text-[13px] text-onsuccessc"><CheckCircle2 size={20} /><p><strong>No overdue deliverables.</strong> Sab time pe hai.</p></section>
      )}

      <section aria-label="Delivery summary" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi label="On-time delivery" badge={R.delta} tone={R.tone} value={R.rate} suffix="%" sub={R.rateSub} />
        <Kpi label="Completed" badge={R.dd} tone="green" value={R.done} sub={R.doneSub} />
        <Kpi label="Overdue tasks" badge={R.od ? 'Action needed' : 'All clear'} tone={R.od ? 'red' : 'green'} value={R.od} sub={R.odSub} valueTone={R.od ? 'red' : ''} />
        <Kpi label="Daily check-ins" badge="7 PM / 12 AM" value={R.ck} suffix="%" sub={R.ckSub} />
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="card flex flex-col gap-4 p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div><h2 className="text-lg font-semibold">Team workload &amp; windows</h2><p className="text-[13px] text-muted">College &amp; job schedules matched against on-time delivery</p></div>
            <Link href="/daily-update" className="text-xs font-medium text-primary hover:underline">View standups</Link>
          </div>
          <div className="divide-y divide-line">
            {(Object.keys(MEMBERS) as MemberName[]).map(name => {
              const m = MEMBERS[name], late = overdue.filter(t => t.member === name).length;
              const tone: Tone = !late ? '' : late > 1 ? 'red' : 'amber';
              const active = Math.max(0, m.active + open(state.tasks.filter(t => t.member === name)) - open(baseTasks.filter(t => t.member === name)));
              return (
                <button key={name} onClick={() => goBoard({ member: name })} title={`See ${name}'s tasks on the board`}
                  className="group -mx-2 flex w-[calc(100%+16px)] items-center justify-between gap-4 rounded px-2 py-2 text-left transition hover:bg-low">
                  <div className="flex min-w-0 items-center gap-2">
                    <Avatar text={m.initials} tone={tone} />
                    <div className="min-w-0"><p className="text-[15px] font-semibold">{name}</p><p className="truncate text-[13px] text-muted">{m.role}</p></div>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right"><p className={`font-mono text-xs font-medium ${toneText(tone)}`}>{active} active · {m.rate}%</p><p className="text-[13px] text-muted">On-time rate</p></div>
                    <Pill tone={late ? tone : 'green'}>{late ? `${late} overdue` : 'On track'}</Pill>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card flex flex-col gap-4 p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div><h2 className="text-lg font-semibold">Client delivery health</h2><p className="text-[13px] text-muted">Active retainer &amp; lead pipelines</p></div>
            <Link href="/board" className="text-xs font-medium text-primary hover:underline">Open Board</Link>
          </div>
          <div className="flex flex-col gap-4">
            {(Object.keys(CLIENTS) as ClientName[]).map(name => {
              const [base, baseTotal] = CLIENTS[name];
              const list = state.tasks.filter(t => t.client === name);
              const tot = baseTotal + list.filter(t => t.id > 10).length;
              const late = overdue.filter(t => t.client === name).length;
              const good = Math.max(0, Math.min(tot - late, base + list.filter(t => t.status === 'done').length));
              const p = pct(good, tot), main = name === 'Social Chums';
              const tone: Tone = main ? (late ? 'red' : 'green') : late ? 'amber' : 'green';
              return (
                <button key={name} onClick={() => goBoard({ client: name })} className="group -mx-2 rounded px-2 py-1 text-left transition hover:bg-low">
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-semibold">{name}{main && <span className="ml-1 text-[13px] font-normal text-primary">(Main Lead)</span>}</span>
                    <span className={`font-mono text-xs font-medium ${toneText(tone)}`}>{good}/{tot} · {late ? `${late} late` : `${p}%`}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-mid">
                    <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${main ? 'bg-primary' : tone === 'amber' ? 'bg-warn' : 'bg-success'}`} style={{ width: `${p}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2 border-t border-line pt-4">
            <h3 className="text-xs font-medium text-muted">Historical on-time record</h3>
            <div className="grid grid-cols-3 gap-2">
              {[['Weekly', week.rate], ['Monthly', 82], ['Annual', 85]].map(([l, v]) => (
                <div key={l} className="rounded bg-low p-2"><p className="text-[13px] text-muted">{l}</p><p className="font-display text-lg font-semibold tabular-nums">{v}%</p></div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
