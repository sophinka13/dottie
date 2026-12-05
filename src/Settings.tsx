import { useEffect, useState } from 'react';

type Theme = 'system' | 'light' | 'dark';
const tints = ['original', 'rose', 'lavender', 'sage', 'sand'] as const;
type Tint = typeof tints[number];
type Preferences = { name: string; theme: Theme; dayNumbers: boolean; tint: Tint };
const key = 'dottie-preferences';
const defaults: Preferences = { name: '', theme: 'system', dayNumbers: true, tint: 'original' };

export function usePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(() => {
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const dark = preferences.theme === 'dark' || (preferences.theme === 'system' && system.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.documentElement.dataset.tint = preferences.tint;
      const tint = getComputedStyle(document.documentElement).getPropertyValue('--tint-background').trim();
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tint || (dark ? '#201b20' : '#f6f4f2'));
    };
    applyTheme();
    system.addEventListener('change', applyTheme);
    return () => system.removeEventListener('change', applyTheme);
  }, [preferences.theme, preferences.tint]);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(preferences));
  }, [preferences]);

  return [preferences, setPreferences] as const;
}

export function Settings({ value, onChange, onOpenGoals }: {
  value: Preferences; onChange: (value: Preferences) => void; onOpenGoals: () => void;
}) {
  return (
    <article className="settings-page habit-card">
      <h1>Settings</h1>
      <section>
        <h2>Profile</h2>
        <label className="settings-name">
          Display name
          <input value={value.name} maxLength={60} autoComplete="nickname" placeholder="Your name"
            onChange={event => onChange({ ...value, name: event.target.value })}/>
        </label>
        <p>Your profile is saved on this device.</p>
      </section>
      <section>
        <fieldset>
          <legend>Appearance</legend>
          <div className="theme-options">
            {(['system', 'light', 'dark'] as const).map(theme => (
              <label key={theme}>
                <input type="radio" name="theme" checked={value.theme === theme}
                  onChange={() => onChange({ ...value, theme })}/>
                {theme}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="tint-fieldset">
          <legend>Background tint</legend>
          <div className="theme-options">
            {tints.map(tint => (
              <label key={tint} className="tint-option" data-swatch={tint}>
                <input type="radio" name="tint" checked={value.tint === tint}
                  onChange={() => onChange({ ...value, tint })}/>
                <span aria-hidden="true"/>{tint}
              </label>
            ))}
          </div>
        </fieldset>
      </section>
      <section>
        <button className="secondary" onClick={onOpenGoals}>Weekly goals</button>
      </section>
      <section>
        <h2>Year grid</h2>
        <label className="settings-toggle">
          <span>Show day numbers</span>
          <input type="checkbox" checked={value.dayNumbers}
            onChange={event => onChange({ ...value, dayNumbers: event.target.checked })}/>
        </label>
      </section>
    </article>
  );
}
