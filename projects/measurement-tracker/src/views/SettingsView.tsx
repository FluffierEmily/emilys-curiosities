import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { DownloadIcon, TrashIcon, UploadIcon } from '../components/icons';
import { today } from '../data/dates';
import { clearData, parseData, type Data, replaceData, updateSettings, useStore } from '../data/store';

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
      <Section title="Reminders">
        <label className="flex items-center gap-2 text-sm">
          Mark a measurement as due again after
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
        <div className="mt-4 flex gap-1">
          <button
            type="button"
            className="btn-icon"
            onClick={exportData}
            aria-label="Export backup"
            title="Export backup"
          >
            <DownloadIcon />
          </button>
          <button
            type="button"
            className="btn-icon"
            onClick={() => fileRef.current?.click()}
            aria-label="Import backup"
            title="Import backup"
          >
            <UploadIcon />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={importData}
            aria-label="Backup file"
          />
          <button
            type="button"
            className="btn-icon ml-auto text-rose-600 dark:text-rose-400"
            aria-label="Delete all data"
            title="Delete all data"
            onClick={() => {
              if (window.confirm('Delete every measurement and reset settings? This cannot be undone.')) {
                clearData();
                setMessage({ tone: 'ok', text: 'All data deleted.' });
              }
            }}
          >
            <TrashIcon />
          </button>
        </div>
        {message && (
          <p
            role="status"
            className={`mt-3 text-sm ${message.tone === 'ok' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}
          >
            {message.text}
          </p>
        )}
      </Section>

      <a href="/" className="text-sm text-slate-500 hover:underline dark:text-slate-400">
        ← All curiosities
      </a>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}
