import { useState } from 'react';
import { keyFor } from './data';
import type { Entries, Habit } from './types';

type Goals = Record<string, number>;
const goalKey = 'dottie-weekly-goals';

function readGoals(): Goals {
  try { return JSON.parse(localStorage.getItem(goalKey) ?? '{}') ?? {}; }
  catch { return {}; }
}

function weekRange(today: Date) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return { start, end };
}

const format = (value: number) => value.toLocaleString(undefined, { maximumFractionDigits: 4 });

function GoalForm({ habit, goal, onSave }: {
  habit: Habit; goal?: number; onSave: (value?: number) => void;
}) {
  const [draft, setDraft] = useState(goal?.toString() ?? '');
  const [saved, setSaved] = useState(false);
  return <form className="weekly-goal habit-row" onSubmit={event => {
    event.preventDefault();
    const value = Number(draft);
    if (draft && (!Number.isFinite(value) || value <= 0)) return;
    onSave(draft ? value : undefined);
    setSaved(true);
  }}>
    <label>
      <strong>{habit.emoji} {habit.name}</strong>
      <span>Weekly target in {habit.unit}</span>
      <input type="number" step="any" min="0" inputMode="decimal" value={draft}
        placeholder="No goal"
        onChange={event => { setDraft(event.target.value); setSaved(false); }}/>
    </label>
    <div><button className="secondary" type="submit" disabled={draft !== '' && Number(draft) <= 0}>Save goal</button>
      <span className="goal-status" role="status">{saved ? (draft ? 'Saved' : 'Goal cleared') : ''}</span>
    </div>
  </form>;
}

export function Weekly({ habits, entries, today, view }: {
  habits: Habit[]; entries: Entries; today: Date; view: 'weekly' | 'goals';
}) {
  const [goals, setGoals] = useState(readGoals);
  const { start, end } = weekRange(today);
  const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

  if (view === 'goals') return <>
    <h1>Weekly goals</h1>
    <p>Set a target for each habit. Leave it empty to clear the goal.</p>
    {habits.map(habit => <GoalForm key={habit.id} habit={habit} goal={goals[habit.id]} onSave={value => {
      const next = { ...goals };
      if (value === undefined) delete next[habit.id];
      else next[habit.id] = value;
      localStorage.setItem(goalKey, JSON.stringify(next));
      setGoals(next);
    }}/>)}
  </>;

  return <>
    <h1>This week</h1>
    <p>{dateFormat.format(start)} – {dateFormat.format(end)}</p>
    <p className="weekly-note">Small steps still move you forward.</p>
    {habits.map(habit => {
      const values = Object.entries(entries[habit.id] ?? {}).filter(([date]) =>
        date >= keyFor(start) && date <= keyFor(today));
      const total = values.reduce((sum, [, value]) => sum + value, 0);
      const goal = goals[habit.id];
      return <div key={habit.id} className="weekly-summary habit-row">
        <strong>{habit.emoji} {habit.name}</strong>
        <p>{format(total)} {habit.unit} · {values.length} {values.length === 1 ? 'day' : 'days'} logged</p>
        {goal !== undefined && <>
          <progress aria-label={`${habit.name} weekly goal`} max={goal} value={Math.min(total, goal)}/>
          <p>Goal: {format(goal)} {habit.unit}{total >= goal ? ' · Reached!' : ''}</p>
        </>}
      </div>;
    })}
  </>;
}
