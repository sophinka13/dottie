import type { Habit, Entries } from './types';

export const DEFAULT_HABITS: Habit[] = [
  { id: 'study', name: 'Study', emoji: '📚', color: '#a54870', unit: 'hours', levels: [
    { id: 'l1', label: 'Under 2 hours', min: 0 }, { id: 'l2', label: '2–4 hours', min: 2 },
    { id: 'l3', label: '5–7 hours', min: 5 }, { id: 'l4', label: '8+ hours', min: 8 }
  ]},
  { id: 'water', name: 'Water', emoji: '💧', color: '#317d8c', unit: 'glasses', levels: [
    { id: 'l1', label: '1–3 glasses', min: 1 }, { id: 'l2', label: '4–6 glasses', min: 4 },
    { id: 'l3', label: '7–8 glasses', min: 7 }, { id: 'l4', label: '9+ glasses', min: 9 }
  ]},
  { id: 'reading', name: 'Reading', emoji: '📖', color: '#8566a8', unit: 'pages', levels: [
    { id: 'l1', label: 'Under 10 pages', min: 1 }, { id: 'l2', label: '10–24 pages', min: 10 },
    { id: 'l3', label: '25–49 pages', min: 25 }, { id: 'l4', label: '50+ pages', min: 50 }
  ]}
];

export function removeDemoEntries(saved: Entries): Entries {
  const entries = { ...saved };
  DEFAULT_HABITS.forEach((habit, hi) => {
    if (!saved[habit.id]) return;
    entries[habit.id] = Object.fromEntries(Object.entries(saved[habit.id]).filter(([date, value]) => {
      const [, month, day] = date.split('-').map(Number);
      const n = Math.sin((day + (month - 1) * 31 + hi * 13) * 12.9898) * 43758.5453;
      const chance = n - Math.floor(n);
      const demoValue = Math.max(1, Math.round(chance * (hi === 2 ? 55 : hi === 1 ? 10 : 9) * 10) / 10);
      return !(chance > .23 && value === demoValue);
    }));
  });
  return entries;
}

export function keyFor(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
