export type Level = { id: string; label: string; min: number; color?: string };
export type Habit = { id: string; name: string; emoji: string; color: string; unit: string; levels: Level[] };
export type Entries = Record<string, Record<string, number>>;
