import type { AppState, Task } from './data';
import { addDays, monday, prevMonth } from './utils';

/** Demo data matching the Skédio design. Due dates are relative to `today`, so the demo always looks the same. */
export function seedTasks(today: string): Task[] {
  const t = (id: number, title: string, client: Task['client'], member: Task['member'], status: Task['status'], off: number, note?: string): Task =>
    ({ id, title, client, member, status, due: addDays(today, off), note });
  return [
    t(1, 'December Campaign Carousel Pack (6 slides)', 'Social Chums', 'Srishti', 'todo', 0),
    t(2, 'Export Case Study Assets & Reel Thumbnails', 'Edios', 'Aman', 'todo', 2),
    t(3, 'Weekly Sprint Scope & Client Sync Deck', 'Chisel UI', 'Pranav', 'todo', 3),
    t(4, 'Onboarding Flow Mobile Screens (v2)', 'Social Chums', 'Harshita', 'progress', -1),
    t(5, 'Driver Fare Bidding Interaction Polish', 'HAO Cabs', 'Akash', 'progress', 4),
    t(6, 'Creator Profile Responsive Breakpoints', 'Social Chums', 'Harshita', 'progress', -2),
    t(7, 'Instagram Story Ad Variations (x4)', 'Social Chums', 'Srishti', 'review', -1, 'Srishti · Akash QA'),
    t(8, 'Token Documentation & Component Preview', 'Chisel UI', 'Aman', 'review', 4, 'Aman · Pranav QA'),
    t(9, 'Studio Brand Identity & Logo Lockups v2', 'Edios', 'Akash', 'feedback', -1, 'Akash · Sent by Pranav'),
    t(10, 'Q4 Partner Pitch Landing Page', 'Social Chums', 'Pranav', 'feedback', 0, 'Pranav · Akash'),
  ];
}

export function seedState(today: string): AppState {
  const week = monday(today), month = today.slice(0, 7), m1 = prevMonth(month), m2 = prevMonth(m1);
  const post = (who: AppState['posts'][0]['who'], time: string, done: string, next: string) => ({ who, date: today, time, done, next, blocker: '', late: false });
  return {
    user: 'Pranav', seedDay: today, tasks: seedTasks(today),
    posts: [
      post('Akash', '6:15 PM', 'Finalized Edios logo v2 lockups and reviewed HAO Cabs fare card.', "QA Harshita's Social Chums onboarding screens tonight."),
      post('Pranav', '5:40 PM', 'Synced with Social Chums on December deliverables and sent Edios deck.', 'Follow up on Chisel UI sprint sign-off tomorrow morning.'),
      post('Aman', '6:45 PM', 'Packaged Chisel UI token docs and prepped Edios export folder.', 'Start Edios reel thumbnail exports on Monday.'),
    ],
    checkins: { onTime: 21, total: 25 },
    weekly: [
      { week, who: 'Akash', client: 'Edios', shipped: 'Edios logo v2 and HAO Cabs fare bidding polish.', next: "Review Harshita's Social Chums v2 screens in evening slot.", delays: '' },
      { week, who: 'Harshita', client: 'Social Chums', shipped: 'Social Chums home feed polish; missed onboarding v2 deadline.', next: 'Lock 3–7 PM daily handoffs before 7 PM standup.', delays: '' },
      { week, who: 'Srishti', client: 'Social Chums', shipped: '4 story ad variations for Social Chums; carousel pack slipped.', next: 'Deliver December carousel pack Monday 12 AM sharp.', delays: '' },
    ],
    monthly: [
      { month: m1, who: 'Pranav', rate: 79, wins: 'Closed Social Chums Q4 retainer and shipped ZedHealth website.', rule: 'Separate 3–7 PM and 8 PM–12 AM daily check-in windows.', delays: '' },
      { month: m2, who: 'Akash', rate: 96, wins: 'Onboarded Chisel UI and shipped Tiffinly multi-role flows.', rule: 'Akash reviews all client-facing Figma links before Pranav sends.', delays: '' },
    ],
  };
}
