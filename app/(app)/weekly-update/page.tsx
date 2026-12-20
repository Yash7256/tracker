'use client';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/store';
import { CLIENT_NAMES, MEMBERS, MEMBER_NAMES, type ClientName, type MemberName } from '@/lib/data';
import { addDays, monday, weekLabel } from '@/lib/utils';
import { AnimatedNumber, Field, PageHead, Pill, type Tone } from '@/components/ui';

export default function Weekly() {
  const { state, today, overdue, week: ws, saveWeekly, toast } = useApp();
  const cur = monday(today);
  const weeks = useMemo(() => [0, -7, -14].map(n => addDays(cur, n)), [cur]);
  const [week, setWeek] = useState(cur);
  const [f, setF] = useState({ who: state.user, client: 'Social Chums' as ClientName, shipped: '', delays: '', next: '' });
  const isCur = week === cur;
  const n = (m: MemberName) => overdue.filter(t => t.member === m).length;
  const list = state.weekly.filter(x => x.week === week);

  const row = (label: string, count: number, tone: Tone) => (
    <div className="flex items-center justify-between py-2 text-[13px]"><span>{label}</span><Pill mono tone={count ? tone : 'green'}>{count} delayed</Pill></div>
  );

  return (
    <>
      <PageHead title="Weekly update" sub={`${weekLabel(week)} · Friday retro & next-week lock-in across all 5 members.`}>
        <label className="flex items-center gap-2 text-[13px] text-muted">Week
          <select className="field !w-auto !py-1.5" value={week} onChange={e => setWeek(e.target.value)}>{weeks.map(w => <option key={w} value={w}>{weekLabel(w)}</option>)}</select>
        </label>
      </PageHead>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="card flex flex-col gap-4 p-6 lg:col-span-7">
          <h2 className="text-lg font-semibold">Submit weekly summary</h2>
          <form className="flex flex-col gap-4" onSubmit={e => {
            e.preventDefault();
            if (!f.shipped.trim() || !f.next.trim()) return toast('Required fields bharo', 'err');
            saveWeekly({ ...f, week, shipped: f.shipped.trim(), delays: f.delays.trim(), next: f.next.trim() });
            setF({ ...f, shipped: '', delays: '', next: '' });
          }}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Who"><select className="field" value={f.who} onChange={e => setF({ ...f, who: e.target.value as MemberName })}>{MEMBER_NAMES.map(m => <option key={m} value={m}>{MEMBERS[m].label}</option>)}</select></Field>
              <Field label="Primary client focus"><select className="field" value={f.client} onChange={e => setF({ ...f, client: e.target.value as ClientName })}>{CLIENT_NAMES.map(c => <option key={c}>{c}</option>)}</select></Field>
            </div>
            <Field label="Key deliverables shipped this week"><textarea rows={3} className="field resize-y" value={f.shipped} onChange={e => setF({ ...f, shipped: e.target.value })} placeholder="Edios logo lockups v2, Social Chums pitch landing page, Chisel UI token docs" /></Field>
            <Field label="Delays or root causes"><input className="field" value={f.delays} onChange={e => setF({ ...f, delays: e.target.value })} placeholder="Late handoff on Social Chums onboarding screens due to exam week" /></Field>
            <Field label="Next week commitment"><input className="field" value={f.next} onChange={e => setF({ ...f, next: e.target.value })} placeholder="Clear all 3 overdue Social Chums items by Tuesday 7 PM" /></Field>
            <div className="flex justify-end"><button className="btn-primary">Save weekly update</button></div>
          </form>
        </section>

        <section className="card flex flex-col gap-4 p-6 lg:col-span-5">
          <div><h2 className="text-lg font-semibold">Week scorecard</h2>
            <p className="text-[13px] text-muted">{isCur ? `Measured Monday–Saturday across ${ws.total} assigned tasks` : 'Is week ka task data saved nahi hai.'}</p></div>
          {isCur && <>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded bg-low p-4"><p className="text-xs text-muted">Shipped on time</p><p className="font-display text-2xl font-semibold tabular-nums"><AnimatedNumber value={ws.onTime} /> / {ws.total}</p></div>
              <div className="rounded bg-low p-4"><p className="text-xs text-muted">On-time rate</p><p className="font-display text-2xl font-semibold tabular-nums text-primary"><AnimatedNumber value={ws.rate} suffix="%" /></p></div>
            </div>
            <div className="divide-y divide-line">
              {row('Harshita (3–7 PM)', n('Harshita'), 'red')}{row('Srishti (8 PM–12 AM)', n('Srishti'), 'amber')}{row('Akash, Pranav & Aman', n('Akash') + n('Pranav') + n('Aman'), 'amber')}
            </div>
          </>}
        </section>
      </div>

      <section className="card flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Team weekly retrospectives</h2><span className="font-mono text-xs text-muted">{list.length} of 5 submitted</span></div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {list.map((x, i) => { const late = isCur ? n(x.who) : 0; return (
            <article key={x.who} style={{ animationDelay: `${i * 40}ms` }} className="flex animate-fade-up flex-col gap-2 rounded border border-line bg-low p-4 text-[13px]">
              <header className="flex items-center justify-between"><span className="text-[15px] font-semibold">{x.who}</span>{isCur && <Pill tone={late > 1 ? 'red' : late ? 'amber' : 'green'}>{late ? `${late} delayed` : 'On track'}</Pill>}</header>
              <p className="text-xs font-medium text-primary">{x.client}</p>
              <p><b>Shipped:</b> {x.shipped}</p>
              {x.delays && <p><b>Delays:</b> {x.delays}</p>}
              <p className="text-muted"><b className="text-ink">Next week:</b> {x.next}</p>
            </article>
          ); })}
          {list.length === 0 && <p className="text-muted">No summaries for this week yet.</p>}
        </div>
      </section>
    </>
  );
}
