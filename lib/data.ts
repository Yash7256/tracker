export const MEMBER_NAMES = ['Akash', 'Pranav', 'Aman', 'Harshita', 'Srishti'] as const;
export type MemberName = (typeof MEMBER_NAMES)[number];
export const CLIENT_NAMES = ['Social Chums', 'Edios', 'Chisel UI', 'HAO Cabs'] as const;
export type ClientName = (typeof CLIENT_NAMES)[number];
export type Status = 'todo' | 'progress' | 'review' | 'feedback' | 'done';

export const STATUSES: Record<Status, string> = {
  todo: 'To Do', progress: 'In Progress', review: 'Review', feedback: 'Client Feedback', done: 'Completed',
};
export const BOARD_COLUMNS: Status[] = ['todo', 'progress', 'review', 'feedback'];

export interface MemberInfo {
  initials: string; role: string; label: string; slot: string;
  active: number; rate: number; month: [number, number]; deadline?: number; window?: string;
}
export const MEMBERS: Record<MemberName, MemberInfo> = {
  Akash: { initials: 'AK', role: 'Main Designer & Owner · 9–5 Job (Flex Eve)', label: 'Akash (Main Designer · Eve)', slot: 'Eve', active: 5, rate: 100, month: [20, 20] },
  Pranav: { initials: 'PR', role: 'Manager · Full-day Client & QA Lead', label: 'Pranav (Manager)', slot: 'Manager', active: 4, rate: 100, month: [16, 16] },
  Aman: { initials: 'AM', role: 'Multitasking · College (Flex Hours)', label: 'Aman (Multitasking)', slot: 'Flex', active: 4, rate: 92, month: [15, 16] },
  Harshita: { initials: 'HA', role: 'UI/UX Designer · College (3 PM – 7 PM)', label: 'Harshita (UI/UX · Due 7 PM)', slot: '3–7 PM', active: 5, rate: 62, month: [12, 19], deadline: 19, window: 'Window: 3–7 PM · Due 7:00 PM' },
  Srishti: { initials: 'SR', role: 'Graphic Designer · College (8 PM – 12 AM)', label: 'Srishti (Graphics · Due 12 AM)', slot: '8 PM–12 AM', active: 5, rate: 68, month: [13, 19], deadline: 24, window: 'Window: 8 PM–12 AM' },
};
/** [on time (baseline), total (baseline)] */
export const CLIENTS: Record<ClientName, [number, number]> = {
  'Social Chums': [9, 11], Edios: [4, 4], 'Chisel UI': [4, 4], 'HAO Cabs': [3, 4],
};

export interface Task {
  id: number; title: string; client: ClientName; member: MemberName; status: Status;
  due: string; note?: string; completedLate?: boolean;
}
export interface Post { who: MemberName; date: string; time: string; done: string; next: string; blocker: string; late: boolean }
export interface Weekly { week: string; who: MemberName; client: ClientName; shipped: string; delays: string; next: string }
export interface Monthly { month: string; who: MemberName; rate: number | null; wins: string; delays: string; rule: string }
export interface AppState {
  user: MemberName; seedDay: string; tasks: Task[]; posts: Post[];
  checkins: { onTime: number; total: number }; weekly: Weekly[]; monthly: Monthly[];
}
