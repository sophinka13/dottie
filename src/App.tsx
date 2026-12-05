import { useEffect, useRef, useState } from 'react';
import type { Entries, Habit, Level } from './types';
import { DEFAULT_HABITS, keyFor, removeDemoEntries } from './data';
import { Settings, usePreferences } from './Settings';
import { streaks } from './streaks';
import { Weekly } from './Weekly';

const MONTHS = ['J','F','M','A','M','J','J','A','S','O','N','D'];
const STORE = 'dottie-mvp-v1';

function Icon({ name }: { name: 'grid'|'today'|'stats'|'settings'|'sun'|'edit'|'plus'|'close' }) {
  const paths = { grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>, today: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>, stats: <><path d="M5 20V10M12 20V4M19 20v-7"/></>, settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21h-4v-.09A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3v-4h.09A1.7 1.7 0 0 0 4.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3h4v.09A1.7 1.7 0 0 0 15.4 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.1.37.31.7.6 1 .3.28.7.42 1.1.4H21v4h-.09a1.7 1.7 0 0 0-1.51.6Z"/></>, sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></>, edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></>, plus: <path d="M12 5v14M5 12h14"/>, close: <path d="M6 6l12 12M18 6 6 18"/> };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

function shade(hex: string, level: number, total: number) {
  const clean = hex.replace('#',''); const r=parseInt(clean.slice(0,2),16), g=parseInt(clean.slice(2,4),16), b=parseInt(clean.slice(4,6),16);
  const mix = .68 - (level / Math.max(1,total-1)) * .56;
  return `rgb(${Math.round(r+(255-r)*mix)} ${Math.round(g+(255-g)*mix)} ${Math.round(b+(255-b)*mix)})`;
}
function levelIndex(habit: Habit, value: number) { let found=0; habit.levels.forEach((l,i)=>{ if(value>=l.min) found=i; }); return found; }
function useLocalState() {
  const [initial] = useState<{ habits: Habit[]; entries: Entries }>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? 'null');
      if (saved) return { habits: saved.habits, entries: saved.demoCleaned ? saved.entries : removeDemoEntries(saved.entries) };
    } catch {}
    return { habits: DEFAULT_HABITS, entries: {} };
  });
  const [habits,setHabits]=useState(initial.habits); const [entries,setEntries]=useState(initial.entries);
  useEffect(()=>localStorage.setItem(STORE,JSON.stringify({habits,entries,demoCleaned:true})),[habits,entries]);
  return {habits,setHabits,entries,setEntries};
}

function YearGrid({habit,entries,year,onSelect}:{habit:Habit;entries:Record<string,number>;year:number;onSelect:(d:Date)=>void}) {
  const today=new Date();
  return <div className="grid-wrap"><div className="month-row"><span/>{MONTHS.map((m,i)=><span key={i}>{m}</span>)}</div><div className="dot-grid">
    {Array.from({length:31},(_,day)=><div className="dot-row" key={day}><span className="day-label">{String(day+1).padStart(2,'0')}</span>{MONTHS.map((_,month)=>{
      const date=new Date(year,month,day+1); const valid=date.getMonth()===month; const future=date>today; const value=entries[keyFor(date)]; const idx=value!==undefined?levelIndex(habit,value):-1;
      const isToday = valid && keyFor(date) === keyFor(today);
      const title=valid?`${date.toLocaleDateString(undefined,{month:'short',day:'numeric'})}${value!==undefined?`: ${value} ${habit.unit}`:''}`:'';
      return <button key={month} className={`dot ${!valid?'invalid':future?'future':value===undefined?'empty':'filled'}`} disabled={!valid||future} aria-current={isToday ? 'date' : undefined} title={title} aria-label={isToday ? `Today, ${title}` : title} onClick={()=>onSelect(date)} style={idx>=0?{background:habit.levels[idx].color||shade(habit.color,idx,habit.levels.length)}:{}}/>;
    })}</div>)}</div></div>;
}

function Legend({habit}:{habit:Habit}) { return <div className="legend" aria-label="Intensity legend">{[...habit.levels].reverse().map((l,i)=>{const idx=habit.levels.length-1-i;return <div className="legend-item" key={l.id}><span style={{background:l.color||shade(habit.color,idx,habit.levels.length)}}/><div><strong>{l.label}</strong><small>from {l.min} {habit.unit}</small></div></div>})}</div>; }

function LogModal({habit,date,current,onClose,onSave}:{habit:Habit;date:Date;current?:number;onClose:()=>void;onSave:(v:number)=>void}) {
  const [value,setValue]=useState(current??habit.levels[Math.min(2,habit.levels.length-1)].min); const idx=levelIndex(habit,value); const level=habit.levels[idx];
  return <div className="backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal" role="dialog" aria-modal="true"><div className="grab"/><button className="icon-btn close" onClick={onClose} aria-label="Close"><Icon name="close"/></button><h2>Log {habit.name}</h2><p>{date.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</p><div className="stepper"><button onClick={()=>setValue(v=>Math.max(0,Math.round((v-1)*10)/10))} aria-label="Decrease">−</button><input autoFocus type="number" min="0" step="0.5" value={value} onChange={e=>setValue(Number(e.target.value))}/><button onClick={()=>setValue(v=>Math.round((v+1)*10)/10)} aria-label="Increase">+</button><span>{habit.unit}</span></div><div className="level-preview"><i style={{background:level.color||shade(habit.color,idx,habit.levels.length)}}/><strong>{level.label}</strong></div><button className="primary wide" onClick={()=>onSave(value)}>Save entry</button><button className="secondary wide" onClick={onClose}>Cancel</button></section></div>;
}

function DayDetails({ habit, date, value, onClose, onEdit }: {
  habit: Habit; date: Date; value?: number; onClose: () => void; onEdit?: () => void;
}) {
  return <div className="backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="day-detail-title">
      <button className="icon-btn close" onClick={onClose} aria-label="Close"><Icon name="close"/></button>
      <h2 id="day-detail-title">{habit.name}</h2>
      <p>{date.toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
      <div className="day-value">
        <strong>{value === undefined ? 'No entry yet' : `${value.toLocaleString(undefined, { maximumSignificantDigits: 17 })} ${habit.unit}`}</strong>
        {value !== undefined && <span>{habit.levels[levelIndex(habit, value)].label}</span>}
      </div>
      {onEdit && <button className="primary wide" onClick={onEdit}>{value === undefined ? 'Log entry' : 'Edit entry'}</button>}
      <button className="secondary wide" onClick={onClose}>Done</button>
    </section>
  </div>;
}

function HabitEditor({initial,onClose,onSave}:{initial?:Habit;onClose:()=>void;onSave:(h:Habit)=>void}) {
 const [name,setName]=useState(initial?.name ?? ''); const [emoji,setEmoji]=useState(initial?.emoji ?? '✨'); const [color,setColor]=useState(initial?.color ?? '#a54870'); const [unit,setUnit]=useState(initial?.unit ?? 'minutes'); const [levels,setLevels]=useState<Level[]>(initial?.levels ?? [{id:'1',label:'A little',min:1},{id:'2',label:'Good',min:15},{id:'3',label:'Great',min:30},{id:'4',label:'Amazing',min:60}]);
 const update=(i:number,key:'label'|'min',v:string)=>setLevels(ls=>ls.map((l,n)=>n===i?{...l,[key]:key==='min'?Number(v):v}:l));
 return <div className="backdrop"><section className="modal create" role="dialog" aria-modal="true"><button className="icon-btn close" onClick={onClose}><Icon name="close"/></button><h2>{initial ? "Edit habit" : "Create a habit"}</h2><p>Choose how your dots get darker.</p><div className="form-grid"><label>Emoji<input value={emoji} maxLength={3} onChange={e=>setEmoji(e.target.value)}/></label><label>Habit name<input value={name} placeholder="Meditation" onChange={e=>setName(e.target.value)}/></label><label>Color<input type="color" value={color} onChange={e=>setColor(e.target.value)}/></label><label>Unit<input value={unit} placeholder="minutes" onChange={e=>setUnit(e.target.value)}/></label></div><div className="levels-editor"><span>Intensity levels</span>{levels.map((l,i)=><div key={l.id}><i style={{background:shade(color,i,levels.length)}}/><input value={l.label} onChange={e=>update(i,'label',e.target.value)}/><input type="number" min="0" value={l.min} onChange={e=>update(i,'min',e.target.value)}/></div>)}</div><button className="primary wide" disabled={!name.trim() || !unit.trim() || levels.some((level, index) => !level.label.trim() || level.min < 0 || (index > 0 && level.min <= levels[index - 1].min))} onClick={()=>onSave({id:initial?.id ?? (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)),name:name.trim(),emoji,color,unit,levels})}>{initial ? "Save changes" : "Create habit"}</button></section></div>;
}

function MiniGrid({ habit, values, year }: { habit: Habit; values: Record<string, number>; year: number }) {
  return <div className="mini-grid" aria-hidden="true">
    {Array.from({ length: 372 }, (_, index) => {
      const month = Math.floor(index / 31);
      const date = new Date(year, month, index % 31 + 1);
      const valid = date.getMonth() === month;
      const value = values[keyFor(date)];
      const level = value === undefined ? undefined : levelIndex(habit, value);
      const color = level === undefined ? undefined : habit.levels[level].color ?? shade(habit.color, level, habit.levels.length);
      return <span key={index} className={valid ? undefined : 'invalid'} style={{ backgroundColor: color }}/>;
    })}
  </div>;
}

type Page = 'today' | 'habits' | 'stats' | 'settings';

export default function App() {
  const { habits, setHabits, entries, setEntries } = useLocalState();
  const [page, setPage] = useState<Page>('habits');
  const [statsView, setStatsView] = useState<'yearly' | 'weekly' | 'goals'>('yearly');
  const [preferences, setPreferences] = usePreferences();
  const [selected, setSelected] = useState(habits[0]?.id ?? '');
  const [year, setYear] = useState(new Date().getFullYear());
  const [log, setLog] = useState<{ habit: Habit; date: Date; inspect?: boolean } | null>(null);
  const [editor, setEditor] = useState<'new' | Habit | null>(null);
  const swipeRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tabs = tabsRef.current;
    const active = tabs?.querySelector<HTMLButtonElement>('.active');
    if (!tabs || !active) return;
    const rail = tabs.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    if (tab.left < rail.left || tab.right > rail.right) {
      tabs.scrollLeft += tab.left - rail.left - (rail.width - tab.width) / 2;
    }
  }, [selected, page]);
  const today = new Date();
  const todayKey = keyFor(today);
  const earliestEditable = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);
  const habit = habits.find(item => item.id === selected);
  useEffect(() => {
    const surface = swipeRef.current;
    if (!surface || !habit) return;
    let start: { x: number; y: number } | null = null;
    let horizontal = false;
    const begin = (event: TouchEvent) => {
      horizontal = false;
      const touch = event.touches[0];
      start = event.touches.length === 1 && !(event.target as Element).closest('button:not(.dot)')
        ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const move = (event: TouchEvent) => {
      if (!start || event.touches.length !== 1) { start = null; return; }
      const touch = event.touches[0];
      const x = Math.abs(touch.clientX - start.x);
      const y = Math.abs(touch.clientY - start.y);
      if (!horizontal && y > 12 && y >= x) { start = null; return; }
      if (x > 12 && x > y * 1.25) horizontal = true;
      if (horizontal && event.cancelable) event.preventDefault();
    };
    const cancel = () => { start = null; };
    const end = (event: TouchEvent) => {
      const origin = start;
      cancel();
      if (!origin || !horizontal || event.touches.length) return;
      const distance = event.changedTouches[0].clientX - origin.x;
      if (Math.abs(distance) < 40) return;
      const index = habits.findIndex(item => item.id === habit.id);
      const next = habits[index + (distance < 0 ? 1 : -1)];
      if (next) setSelected(next.id);
    };
    surface.addEventListener('touchstart', begin, { passive: true });
    surface.addEventListener('touchmove', move, { passive: false });
    surface.addEventListener('touchend', end);
    surface.addEventListener('touchcancel', cancel);
    return () => {
      surface.removeEventListener('touchstart', begin);
      surface.removeEventListener('touchmove', move);
      surface.removeEventListener('touchend', end);
      surface.removeEventListener('touchcancel', cancel);
    };
  }, [habit, habits, page]);
  const yearEntries = (id: string) => Object.entries(entries[id] ?? {})
    .filter(([date]) => date.startsWith(`${year}-`));
  const openHabit = (id: string) => { setSelected(id); setPage('habits'); };

  return (
    <div className={`app-shell ${preferences.dayNumbers ? '' : 'hide-day-numbers'}`}>
      <header>
        <span className="brand">Dottie<span>.</span></span>
        <div className="year-control">
          <button aria-label="Previous year" onClick={() => setYear(year - 1)}>‹</button>
          <strong>{year}</strong>
          <button aria-label="Next year" disabled={year >= today.getFullYear()} onClick={() => setYear(year + 1)}>›</button>
        </div>
        <button className="icon-btn" aria-label="Toggle dark mode" onClick={() => setPreferences(p => ({
          ...p, theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark',
        }))}><Icon name="sun"/></button>
      </header>
      <aside><nav>
        {(['today', 'habits', 'stats', 'settings'] as const).map(item => (
          <button key={item} className={page === item ? 'active' : ''} aria-current={page === item ? 'page' : undefined}
            onClick={() => setPage(item)}>
            <Icon name={item === 'habits' ? 'grid' : item}/><span>{item[0].toUpperCase() + item.slice(1)}</span>
          </button>
        ))}
      </nav></aside>
      <main>
        {page === 'settings' && <Settings value={preferences} onChange={setPreferences}/>}
        {page === 'today' && <section className="habit-card list-page">
          <h1 className="today-title">{preferences.name.trim() ? `Hi, ${preferences.name.trim()}!` : 'Today'}</h1>
          {preferences.name.trim() && <p className="today-date">
            {today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>}
          {habits.map(item => {
            const value = entries[item.id]?.[todayKey];
            return <div className="habit-row" key={item.id}>
              <div><strong>{item.emoji} {item.name}</strong><p>{value === undefined ? 'No entry yet' : `${value} ${item.unit}`}</p></div>
              <button className="secondary" onClick={() => setLog({ habit: item, date: today })}>{value === undefined ? 'Log' : 'Edit entry'}</button>
            </div>;
          })}
        </section>}
        {page === 'stats' && <section className="habit-card list-page">
          <div className="habit-tabs stats-tabs" aria-label="Stats options">
            {(['yearly', 'weekly', 'goals'] as const).map(view => (
              <button key={view} className={statsView === view ? 'active' : ''} aria-pressed={statsView === view}
                onClick={() => setStatsView(view)}>{view[0].toUpperCase() + view.slice(1)}</button>
            ))}
          </div>
          {statsView === 'yearly' ? <>
          <h1>Stats · {year}</h1>
          {habits.map(item => {
            const values = yearEntries(item.id);
            const { current, longest } = streaks(values.map(([date]) => date), today, year);
            const average = values.length ? values.reduce((sum, [, value]) => sum + value, 0) / values.length : null;
            return <div className="habit-row" key={item.id}>
              <div><strong>{item.emoji} {item.name}</strong><p>{values.length} logged days · Average {average === null ? '—' : `${average.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${item.unit}`}</p>
                <p>{year === today.getFullYear() && <>Current streak: {current} · </>}Longest streak: {longest}</p>
              </div>
              <button className="secondary" onClick={() => openHabit(item.id)}>View grid</button>
            </div>;
          })}
          </> : <Weekly habits={habits} entries={entries} today={today} view={statsView}/>}
        </section>}
        {page === 'habits' && <>
          <div className="habit-tabs" ref={tabsRef}>
            <button className={!habit ? 'active' : ''} onClick={() => setSelected('')}>All habits</button>
            {habits.map(item => <button key={item.id} className={item.id === selected ? 'active' : ''} onClick={() => openHabit(item.id)}>{item.emoji} {item.name}</button>)}
            <button className="add" onClick={() => setEditor('new')} aria-label="Add habit"><Icon name="plus"/></button>
          </div>
          {habit ? <section className="habit-card habit-swipe" ref={swipeRef}>
            <div className="habit-heading">
              <span>{habit.emoji}</span><div><h1>{habit.name}</h1><p>{yearEntries(habit.id).length} dots in {year}</p></div>
              <button className="icon-btn habit-edit" aria-label="Edit habit" onClick={() => setEditor(habit)}><Icon name="edit"/></button>
            </div>
            <div className="content">
              <div>
                <YearGrid habit={habit} entries={entries[habit.id] ?? {}} year={year}
                  onSelect={date => setLog({ habit, date, inspect: keyFor(date) !== todayKey })}/>
              </div>
              <div className="side-panel">
                <Legend habit={habit}/>
                <button className="primary" disabled={year !== today.getFullYear()} onClick={() => setLog({ habit, date: today })}>Log today</button>
              </div>
            </div>
            <div className="action-rail">
              <button aria-label="Stats" onClick={() => setPage('stats')}><Icon name="stats"/></button>
              <button aria-label="Settings" onClick={() => setPage('settings')}><Icon name="settings"/></button>
            </div>
          </section> : <section className="habit-card list-page overview">
            <h1>All habits</h1>
            {habits.map(item => <div className="overview-item" key={item.id}>
              <div className="habit-row">
                <div><strong>{item.emoji} {item.name}</strong><p>{yearEntries(item.id).length} logged days in {year}</p></div>
                <button className="secondary" onClick={() => openHabit(item.id)}>View grid</button>
              </div>
              <MiniGrid habit={item} values={entries[item.id] ?? {}} year={year}/>
            </div>)}
          </section>}
        </>}
      </main>
      {log?.inspect && <DayDetails habit={log.habit} date={log.date} value={entries[log.habit.id]?.[keyFor(log.date)]}
        onClose={() => setLog(null)} onEdit={log.date >= earliestEditable ? () => setLog({ ...log, inspect: false }) : undefined}/>}
      {log && !log.inspect && <LogModal habit={log.habit} date={log.date} current={entries[log.habit.id]?.[keyFor(log.date)]} onClose={() => setLog(null)}
        onSave={value => {
          if (!Number.isFinite(value) || value < 0) return;
          const { habit: item, date } = log;
          setEntries(previous => ({ ...previous, [item.id]: { ...previous[item.id], [keyFor(date)]: value } }));
          setLog(null);
        }}/>}
      {editor && <HabitEditor initial={editor === 'new' ? undefined : editor} onClose={() => setEditor(null)}
        onSave={item => {
          setHabits(previous => editor === 'new' ? [...previous, item] : previous.map(h => h.id === item.id ? item : h));
          openHabit(item.id);
          setEditor(null);
        }}/>}
    </div>
  );
}
