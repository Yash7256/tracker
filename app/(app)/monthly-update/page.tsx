'use client';
import { useMemo, useState } from 'react';
import { useApp } from '@/lib/store';
import { MEMBERS, MEMBER_NAMES, type MemberName } from '@/lib/data';
import { monthLabel, pct, prevMonth } from '@/lib/utils';
import { Field, Kpi, PageHead, toneText, type Tone } from '@/components/ui';

export default function Monthly() {
  const { state, today, saveMonthly, toast } = useApp();
  const cur = today.slice(0, 7);
  const months = useMemo(() => [...new Set([cur, ...state.monthly.map(x => x.month)])].sort().reverse(), [cur, state.monthly]);
  const [month, setMonth] = useState(cur);
  const [f, setF] = useState({ who: state.user, wins: '', delays: '', rule: '' });
  const isCur = month === cur;
  const old = state.monthly.find(x => x.month === month);
  const dash = (l: string) => <Kpi label={l} value="—" sub="No data saved" />;
  const ranked = (Object.keys(MEMBERS) as MemberName[]).sort((a, b) => pct(...MEMBERS[b].month) - pct(...MEMBERS[a].month));
  const archive = [...state.monthly].sort((a, b) => b.month.localeCompare(a.month));

  return (
    <>
      <PageHead title="Monthly update" sub={`${monthLabel(month)} · Monthly studio performance, client retainers & discipline targets.`}>
        <label className="flex items-center gap-2 text-[13px] text-muted">Month
          <select className="field !w-auto !py-1.5" value={month} onChange={e => setMonth(e.target.value)}>{months.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
        </label>
      </PageHead>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isCur ? <>
          <Kpi label="Monthly on-time" value={82} suffix="%" sub={<span className="text-success">+3% vs {monthLabel(prevMonth(cur)).split(' ')[0]}</span>} />
          <Kpi label="Deliverables shipped" value={74} sub="Out of 90 scheduled" />
          <Kpi label="Client escalations" value={2} sub="Both on Social Chums" valueTone="red" />
          <Kpi label="Standup consistency" value={88} suffix="%" sub="88 of 100 check-ins" />
        </> : <>
          <Kpi label="Monthly on-time" value={old?.rate != null ? old.rate : '—'} suffix={old?.rate != null ? '%' : undefined} sub="From monthly archive" />
          {dash('Deliverables shipped')}{dash('Client escalations')}{dash('Standup consistency')}
        </>}
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="card flex flex-col gap-4 p-6 lg:col-span-7">
          <h2 className="text-lg font-semibold">Monthly studio review</h2>
          <form className="flex flex-col gap-4" onSubmit={e => {
            e.preventDefault();
            if (!f.wins.trim() || !f.rule.trim()) return toast('Required fields bharo', 'err');
            saveMonthly({ month, who: f.who, wins: f.wins.trim(), delays: f.delays.trim(), rule: f.rule.trim() });
            setF({ ...f, wins: '', delays: '', rule: '' });
          }}>
            <Field label="Reviewer"><select className="field" value={f.who} onChange={e => setF({ ...f, who: e.target.value as MemberName })}>{MEMBER_NAMES.map(m => <option key={m} value={m}>{MEMBERS[m].label}</option>)}</select></Field>
            <Field label="What worked this month"><textarea rows={2} className="field resize-y" value={f.wins} onChange={e => setF({ ...f, wins: e.target.value })} placeholder="Edios and Chisel UI hit 100% on-time delivery; Aman stepped up on exports." /></Field>
            <Field label="Where delays happened"><textarea rows={2} className="field resize-y" value={f.delays} onChange={e => setF({ ...f, delays: e.target.value })} placeholder="Harshita and Srishti missed 7 PM / 12 AM windows during college deadlines." /></Field>
            <Field label="Process discipline rule for next month"><input className="field" value={f.rule} onChange={e => setF({ ...f, rule: e.target.value })} placeholder="Mandatory 24h buffer before client delivery + daily 7 PM / 12 AM check-in" /></Field>
            <div className="flex justify-end"><button className="btn-primary">Publish monthly review</button></div>
          </form>
        </section>

        <section className="card flex flex-col gap-4 p-6 lg:col-span-5">
          <div><h2 className="text-lg font-semibold">Member monthly reliability</h2><p className="text-[13px] text-muted">{monthLabel(month)} on-time percentage per teammate</p></div>
          {isCur ? (
            <div className="divide-y divide-line">
              {ranked.map(name => {
                const [a, b] = MEMBERS[name].month, p = pct(a, b);
                const tone: Tone = p >= 90 ? 'green' : p >= 65 ? 'amber' : 'red';
                return (
                  <div key={name} className="py-2">
                    <div className="flex items-center justify-between"><div><p className="text-[15px] font-semibold">{name}</p><p className="text-[13px] text-muted">{a} / {b} tasks on time</p></div><span className={`font-mono text-xs font-medium ${toneText(tone)}`}>{p}%</span></div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mid"><div className={`h-full rounded-full transition-[width] duration-700 ${tone === 'green' ? 'bg-success' : tone === 'amber' ? 'bg-warn' : 'bg-danger'}`} style={{ width: `${p}%` }} /></div>
                  </div>
                );
              })}
            </div>
          ) : <p className="text-[13px] text-muted">Is month ka member-wise data saved nahi hai.</p>}
        </section>
      </div>

      <section className="card flex flex-col gap-4 p-6">
        <h2 className="text-lg font-semibold">Monthly archive</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {archive.map(x => (
            <article key={x.month + x.who} className="flex animate-fade-up flex-col gap-2 rounded border border-line bg-low p-4 text-[13px]">
              <header className="flex items-center justify-between"><span className="text-[15px] font-semibold">{monthLabel(x.month)} · {x.who}</span>{x.rate != null && <span className="font-mono text-xs font-medium text-primary">{x.rate}% on-time</span>}</header>
              <p><b>Wins:</b> {x.wins}</p>
              {x.delays && <p><b>Delays:</b> {x.delays}</p>}
              <p><b>Rule added:</b> {x.rule}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
