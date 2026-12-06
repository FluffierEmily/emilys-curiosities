import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { today } from '../data/dates';
import { clearData, parseData, type Data, replaceData, updateSettings, useStore } from '../data/store';
import { DRAFT_KEY } from './CheckInView';

export function SettingsView() {
  const { data } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const total = Object.values(data.series).reduce((sum, list) => sum + (list?.length ?? 0), 0);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `measurement-tracker-${today()}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ tone: 'ok', text: `Exported ${total} ${total === 1 ? 'measurement' : 'measurements'}.` });
  };

  const importData = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    let parsed: Data | null;
    try {
      parsed = parseData(JSON.parse(await file.text()));
    } catch {
      parsed = null;
    }
    if (!parsed) {
      setMessage({ tone: 'error', text: 'That file is not a Measurement Tracker export. Nothing was changed.' });
      return;
    }
    const count = Object.values(parsed.series).reduce((sum, list) => sum + (list?.length ?? 0), 0);
    if (!window.confirm(`Replace all ${total} current measurements with the ${count} in this file?`)) return;
    replaceData(parsed);
    setMessage({ tone: 'ok', text: `Imported ${count} ${count === 1 ? 'measurement' : 'measurements'}.` });
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <Section title="Units">
        <div role="radiogroup" aria-label="Units" className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          {(['metric', 'imperial'] as const).map((units) => (
            <button
              key={units}
              type="button"
              role="radio"
              aria-checked={data.settings.units === units}
              onClick={() => updateSettings({ units })}
              className="rounded-md px-4 py-1.5 text-sm font-medium text-slate-600 aria-checked:bg-white aria-checked:text-slate-900 aria-checked:shadow-sm dark:text-slate-300 dark:aria-checked:bg-slate-950 dark:aria-checked:text-slate-100"
            >
              {units === 'metric' ? 'Metric (cm, kg)' : 'Imperial (in, lb)'}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Switching only changes how values are shown. Stored values don’t change.
        </p>
      </Section>

      <Section title="Reminders">
        <label className="flex items-center gap-2 text-sm">
          Mark a body part as due after
          <select
            value={data.settings.dueAfterDays}
            onChange={(event) => updateSettings({ dueAfterDays: Number(event.target.value) })}
            className="input py-1"
          >
            {[7, 14, 30].map((days) => (
              <option key={days} value={days}>
                {days} days
              </option>
            ))}
            {![7, 14, 30].includes(data.settings.dueAfterDays) && (
              <option value={data.settings.dueAfterDays}>{data.settings.dueAfterDays} days</option>
            )}
          </select>
        </label>
      </Section>

      <Section title="Your data">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {total} {total === 1 ? 'measurement is' : 'measurements are'} stored only in this browser on this device.
          Nothing is sent anywhere. Clearing site data or uninstalling the browser deletes it, so export a backup now
          and then.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={exportData}>
            Export backup
          </button>
          <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={importData}
            aria-label="Backup file"
          />
        </div>
        {message && (
          <p
            role="status"
            className={`mt-3 text-sm ${message.tone === 'ok' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}
          >
            {message.text}
          </p>
        )}
        <button
          type="button"
          className="btn-quiet mt-6 -ml-2 text-rose-600 dark:text-rose-400"
          onClick={() => {
            if (window.confirm('Delete every measurement and reset settings? This cannot be undone.')) {
              clearData();
              try {
                localStorage.removeItem(DRAFT_KEY);
              } catch {
                // Nothing to clear if storage is unavailable.
              }
              setMessage({ tone: 'ok', text: 'All data deleted.' });
            }
          }}
        >
          Delete all data
        </button>
      </Section>

      <a href="/" className="text-sm text-slate-500 hover:underline dark:text-slate-400">
        ← All curiosities
      </a>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}
